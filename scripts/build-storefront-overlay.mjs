#!/usr/bin/env node
/**
 * Builds specs/overlays/storefront.overlay.json: Sedra corrections to the inherited Store API schema.
 * Evidence comes from real responses (several demo businesses, read-only catalog + cart flow that
 * never completes an order). Rules:
 *  1. Response-only entity schemas lose `required`: the API returns only the fields a request selects
 *     (?fields=). Envelopes (*Response) keep it unless a live response proves otherwise.
 *  2. A property is made nullable when a live response returned null for it, or when it is a
 *     deleted_at / metadata / *_at (except created_at, updated_at) property.
 * Run after a commerce engine upgrade:  node scripts/build-storefront-overlay.mjs
 */
import fs from "node:fs"
import { load } from "js-yaml"

const API = process.env.SEDRA_API_URL || "https://api.sedra.one"
const KEYS = (process.env.SEDRA_DEMO_KEYS || [
  "pk_7228499889dc4775b091c98dfcd9703734b05a3dbd98a913745ae95db545c40e", // Midad Store
  "pk_b809ce6342458113b29745c05d571094f1203fd09563e64dce34959bc80b58ec", // marketplace demo
  "pk_ccc8aa9718ae70bac46d4c9172f8cb3a5e8faf0dc521c30248239725d12ca241", // electronics demo
].join(",")).split(",")
const upstream = load(fs.readFileSync("specs/source/medusa-store-2.23.1.yaml", "utf8"))
const allow = JSON.parse(fs.readFileSync("specs/allowlist.json", "utf8")).storefront
const S = upstream.components.schemas
const deref = (ref) => ref.split("/").slice(1).reduce((o, k) => o[k.replace(/~1/g, "/").replace(/~0/g, "~")], upstream)

/* ---- which component schemas are reachable from responses vs request bodies ---- */
function refsIn(node, acc = new Set()) {
  if (Array.isArray(node)) node.forEach((n) => refsIn(n, acc))
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) {
    if (k === "$ref" && typeof v === "string" && v.startsWith("#/components/schemas/")) { const n = v.split("/").pop(); if (!acc.has(n)) { acc.add(n); refsIn(S[n], acc) } }
    else refsIn(v, acc)
  }
  return acc
}
const ops = allow.map(({ method, path }) => upstream.paths[path]?.[method]).filter(Boolean)
const respSchemas = refsIn(ops.map((o) => o.responses))
const reqSchemas = refsIn(ops.map((o) => [o.requestBody, o.parameters]))

/* ---- walk live JSON against schema; record nulls where null is not allowed ---- */
const missingRequired = new Set() // JSON pointers of `required` arrays a live response violated
const nullable = new Set() // JSON pointers of property schemas that must allow null
function allowsNull(s) {
  if (!s) return true
  if (s.$ref) return allowsNull(deref(s.$ref))
  if (s.nullable === true) return true
  if (Array.isArray(s.type) ? s.type.includes("null") : s.type === "null") return true
  for (const k of ["anyOf", "oneOf"]) if (s[k]?.some(allowsNull)) return true
  return !s.type && !s.properties && !s.allOf && !s.anyOf && !s.oneOf && !s.items
}
const esc = (k) => String(k).replace(/~/g, "~0").replace(/\//g, "~1")
const at = (ptr) => ptr.split("/").slice(1).reduce((o, k) => o?.[k.replace(/~1/g, "/").replace(/~0/g, "~")], upstream)
/** Walks a live value with the schema at JSON pointer `ptr`; records pointers of property schemas that need null. */
function walk(value, ptr) {
  const s = at(ptr)
  if (!s || value === undefined) return
  if (s.$ref) return walk(value, s.$ref)
  for (const k of ["allOf", "anyOf", "oneOf"]) if (s[k]) s[k].forEach((_, i) => walk(value, `${ptr}/${k}/${i}`))
  if (Array.isArray(value) && s.items) return value.forEach((v) => walk(v, `${ptr}/items`))
  if (value && typeof value === "object" && !Array.isArray(value) && Array.isArray(s.required) && s.required.some((k) => !(k in value))) missingRequired.add(`${ptr}/required`)
  if (value && typeof value === "object" && s.properties) {
    for (const prop of Object.keys(s.properties)) {
      if (!(prop in value)) continue
      const pp = `${ptr}/properties/${esc(prop)}`
      if (value[prop] === null) { if (!allowsNull(at(pp))) nullable.add(pp) }
      else walk(value[prop], pp)
    }
  }
}
async function sample(pk) {
  const h = { "x-publishable-api-key": pk, "content-type": "application/json" }
  const call = async (method, url, opPath, body) => {
    const r = await fetch(API + url, { method, headers: h, body: body ? JSON.stringify(body) : undefined })
    const j = await r.json()
    const ptr = `#/paths/${esc(opPath)}/${method.toLowerCase()}/responses/200/content/application~1json/schema`
    if (r.ok && at(ptr)) walk(j, ptr)
    return j
  }
  const t = (await (await fetch(API + "/store/sedra/tenant", { headers: h })).json()).tenant
  const regs = await call("GET", "/store/regions", "/store/regions")
  await call("GET", `/store/regions/${regs.regions[0].id}`, "/store/regions/{id}")
  const ps = await call("GET", `/store/products?limit=50&region_id=${t.region_id}`, "/store/products")
  await call("GET", `/store/products?limit=50&region_id=${t.region_id}&fields=*variants,*variants.calculated_price,*variants.options,*categories,*images,*options,*options.values,*tags,*type,*collection`, "/store/products")
  for (const p of ps.products.slice(0, 5)) await call("GET", `/store/products/${p.id}?region_id=${t.region_id}`, "/store/products/{id}")
  await call("GET", `/store/payment-providers?region_id=${t.region_id}`, "/store/payment-providers")
  const p = ps.products.find((x) => x.variants?.length)
  const cart = (await call("POST", "/store/carts", "/store/carts", { region_id: t.region_id })).cart
  await call("POST", `/store/carts/${cart.id}/line-items`, "/store/carts/{id}/line-items", { variant_id: p.variants[0].id, quantity: 1 })
  const addr = { first_name: "Docs", last_name: "Check", address_1: "Road 1", city: "Manama", country_code: "bh" }
  await call("POST", `/store/carts/${cart.id}`, "/store/carts/{id}", { email: "docs-check@example.com", shipping_address: addr, billing_address: addr })
  const so = await call("GET", `/store/shipping-options?cart_id=${cart.id}`, "/store/shipping-options")
  if (so.shipping_options?.[0]) await call("POST", `/store/carts/${cart.id}/shipping-methods`, "/store/carts/{id}/shipping-methods", { option_id: so.shipping_options[0].id })
  await call("GET", `/store/carts/${cart.id}`, "/store/carts/{id}")
  const pc = (await call("POST", "/store/payment-collections", "/store/payment-collections", { cart_id: cart.id })).payment_collection
  await call("POST", `/store/payment-collections/${pc.id}/payment-sessions`, "/store/payment-collections/{id}/payment-sessions", { provider_id: "pp_sedra_sandbox" })
}
for (const k of KEYS) await sample(k)

/* ---- rule-based nullability for response schemas ---- */
for (const n of respSchemas) for (const [prop, ps] of Object.entries(S[n]?.properties ?? {})) {
  if ((prop === "deleted_at" || prop === "metadata" || (/_at$/.test(prop) && !["created_at", "updated_at"].includes(prop))) && !allowsNull(ps)) nullable.add(`#/components/schemas/${esc(n)}/properties/${esc(prop)}`)
}

/* ---- emit overlay ---- */
const actions = []
const target = (ptr) => "$" + ptr.slice(1).split("/").filter(Boolean).map((k) => `['${k.replace(/~1/g, "/").replace(/~0/g, "~")}']`).join("")
const reqRequired = new Set([...reqSchemas].map((n) => `#/components/schemas/${esc(n)}/required`))
// Envelopes (*Response, e.g. { cart }, { products, count }) are always complete; only entity schemas are field-selectable.
for (const n of [...respSchemas].sort()) if (!reqSchemas.has(n) && !/Response$/.test(n) && S[n]?.required) missingRequired.add(`#/components/schemas/${esc(n)}/required`)
const sharedTouched = []
for (const ptr of [...missingRequired].sort()) {
  if (reqRequired.has(ptr)) sharedTouched.push(ptr)
  actions.push({ target: target(ptr), remove: true, description: "Fields are selectable with ?fields=; not every listed field is in every response." })
}
for (const ptr of [...nullable].sort()) {
  const ps = at(ptr)
  const base = target(ptr)
  if (ps.$ref) {
    actions.push({ target: `${base}['$ref']`, remove: true })
    actions.push({ target: base, update: { anyOf: [{ $ref: ps.$ref }, { type: "null" }] }, description: "Returned as null when not set." })
  } else if (ps.type) {
    actions.push({ target: base, update: { type: [...new Set([].concat(ps.type, "null"))] }, description: "Returned as null when not set." })
  } else if (ps.allOf || ps.oneOf) {
    actions.push({ target: base, update: { anyOf: [{ type: "null" }, ...(ps.allOf ? [{ allOf: ps.allOf }] : [{ oneOf: ps.oneOf }])] }, description: "Returned as null when not set." })
    actions.push({ target: `${base}['${ps.allOf ? "allOf" : "oneOf"}']`, remove: true })
  }
}
const overlay = {
  overlay: "1.0.0",
  info: { title: "Sedra corrections to the inherited Store API schema", version: new Date().toISOString().slice(0, 10) },
  "x-evidence": { api: API, businesses_sampled: KEYS.length, nullable_properties: nullable.size, required_lists_removed: actions.filter((a) => a.remove && a.target.endsWith("['required']")).length, also_used_in_requests: sharedTouched },
  actions,
}
fs.writeFileSync("specs/overlays/storefront.overlay.json", JSON.stringify(overlay, null, 2) + "\n")
console.log(`overlay: ${actions.length} actions; ${nullable.size} nullable properties; ${overlay["x-evidence"].required_lists_removed} required lists removed; shared with requests: ${sharedTouched.join(", ") || "none"}`)
