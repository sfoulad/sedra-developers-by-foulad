#!/usr/bin/env node
/**
 * Validates real API responses against the published Storefront contract (JSON Schema 2020-12 via Ajv).
 * Flow on the Midad Store demo business: read catalog, then cart -> items -> address -> shipping ->
 * payment session. It never completes an order and never creates customers (no durable production data).
 *
 *   node scripts/validate-responses.mjs [--read-only] [--json report.json]
 * Exit 1 when any response does not match its schema.
 */
import fs from "node:fs"
import Ajv2020 from "ajv/dist/2020.js"
import addFormats from "ajv-formats"

const API = process.env.SEDRA_API_URL || "https://api.sedra.one"
const PK = process.env.SEDRA_PUBLISHABLE_KEY || "pk_7228499889dc4775b091c98dfcd9703734b05a3dbd98a913745ae95db545c40e"
const spec = JSON.parse(fs.readFileSync(process.env.SPEC || "specs/public/storefront.json", "utf8"))
const ajv = new Ajv2020({ strict: false, allErrors: true, validateFormats: true })
addFormats(ajv)
ajv.addSchema({ ...spec, $id: "sf" })

const results = []
async function call(method, path, opPath, body) {
  const r = await fetch(API + path, { method, headers: { "x-publishable-api-key": PK, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
  const json = await r.json().catch(() => null)
  const op = spec.paths[opPath]?.[method.toLowerCase()]
  const code = String(r.status)
  // Responses may be shared by reference (components/responses), e.g. SedraNotFound.
  const raw = op?.responses?.[code]
  const resp = raw?.$ref?.startsWith("#/components/responses/") ? spec.components?.responses?.[raw.$ref.split("/").pop()] : raw
  const schemaRef = resp?.content?.["application/json"]?.schema
  if (!op || !schemaRef) {
    results.push({ op: `${method} ${opPath}`, status: r.status, ok: false, errors: [{ message: `no documented ${code} JSON response` }] })
    return json
  }
  const validate = raw?.$ref
    ? ajv.getSchema(`sf${raw.$ref}/content/application~1json/schema`)
    : ajv.getSchema(`sf#/paths/${opPath.replace(/~/g, "~0").replace(/\//g, "~1")}/${method.toLowerCase()}/responses/${code}/content/application~1json/schema`)
  const ok = validate(json)
  results.push({ op: `${method} ${opPath}`, status: r.status, ok, errors: ok ? [] : validate.errors.map((e) => ({ path: e.instancePath, keyword: e.keyword, message: e.message, schemaPath: e.schemaPath, value: e.instancePath ? undefined : null })) })
  return json
}

const tenant = (await call("GET", "/store/sedra/tenant", "/store/sedra/tenant")).tenant
const region = tenant.region_id
await call("GET", "/store/sedra/categories", "/store/sedra/categories")
await call("GET", "/store/sedra/site", "/store/sedra/site")
await call("GET", "/store/sedra/payment-providers", "/store/sedra/payment-providers")
const regions = await call("GET", "/store/regions", "/store/regions")
await call("GET", `/store/regions/${regions.regions[0].id}`, "/store/regions/{id}")
const list = await call("GET", `/store/products?limit=20&region_id=${region}`, "/store/products")
await call("GET", `/store/products?limit=5&region_id=${region}&fields=*variants.calculated_price,*categories,*images,*options`, "/store/products")
const p = list.products.find((x) => x.variants?.length)
// The store may have no purchasable product at the moment (a real catalogue can be empty): skip the product
// detail and cart flow then, and say so, instead of crashing.
const skipped = []
if (p) await call("GET", `/store/products/${p.id}?region_id=${region}`, "/store/products/{id}")
else if ((list.products ?? []).length) results.push({ op: "GET /store/products (variants)", status: 200, ok: false, errors: [{ message: "products returned without variants" }] })
else skipped.push("GET /store/products/{id} and the cart and payment flow: the store has no products")
await call("GET", `/store/payment-providers?region_id=${region}`, "/store/payment-providers")
if (p && process.argv.includes("--read-only")) skipped.push("cart and payment flow: read-only mode")
else if (p) {
  const cart = (await call("POST", "/store/carts", "/store/carts", { region_id: region })).cart
  await call("POST", `/store/carts/${cart.id}/line-items`, "/store/carts/{id}/line-items", { variant_id: p.variants[0].id, quantity: 1 })
  const addr = { first_name: "Docs", last_name: "Check", address_1: "Road 1", city: "Manama", country_code: "bh" }
  await call("POST", `/store/carts/${cart.id}`, "/store/carts/{id}", { email: "docs-check@example.com", shipping_address: addr, billing_address: addr })
  const so = await call("GET", `/store/shipping-options?cart_id=${cart.id}`, "/store/shipping-options")
  if (so?.shipping_options?.[0]) await call("POST", `/store/carts/${cart.id}/shipping-methods`, "/store/carts/{id}/shipping-methods", { option_id: so.shipping_options[0].id })
  await call("GET", `/store/carts/${cart.id}`, "/store/carts/{id}")
  const pc = (await call("POST", "/store/payment-collections", "/store/payment-collections", { cart_id: cart.id })).payment_collection
  await call("POST", `/store/payment-collections/${pc.id}/payment-sessions`, "/store/payment-collections/{id}/payment-sessions", { provider_id: "pp_sedra_sandbox" })
}

// Bookings (read-only; the demo business has the reservations module enabled by the booking acceptance suite).
const bsvc = await call("GET", "/store/sedra/booking/services", "/store/sedra/booking/services")
const blocs = await call("GET", "/store/sedra/booking/locations", "/store/sedra/booking/locations")
const svc0 = bsvc?.services?.find((s) => (s.location_ids ?? []).length)
if (svc0) {
  await call("GET", `/store/sedra/booking/staff?service_id=${svc0.id}&location_id=${svc0.location_ids[0]}`, "/store/sedra/booking/staff")
  await call("GET", `/store/sedra/booking/availability?service_id=${svc0.id}&location_id=${svc0.location_ids[0]}&days=3`, "/store/sedra/booking/availability")
}
void blocs

const bad = results.filter((r) => !r.ok)
const i = process.argv.indexOf("--json")
if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify({ api: API, at: new Date().toISOString(), results }, null, 2))
for (const r of results) console.log(`${r.ok ? "ok  " : "FAIL"} ${r.status} ${r.op}${r.ok ? "" : `  (${r.errors.length} errors)`}`)
for (const k of skipped) console.log(`::warning::skip ${k}`)
console.log(`\n${results.length - bad.length}/${results.length} responses match the contract${skipped.length ? `, ${skipped.length} skipped` : ""}`)
process.exit(bad.length ? 1 : 0)
