#!/usr/bin/env node
/**
 * Builds the PUBLIC OpenAPI documents in specs/public from authoritative sources:
 *  - agent.json      live backend  https://api.sedra.one/sedra/openapi  (allowlisted, human-only removed)
 *  - storefront.json Medusa 2.23.1 official Store spec (allowlisted endpoints) + Sedra store extensions
 *  - app.json        specs/source/app.yaml   (first-party app API, contract-tested)
 *  - device.json     specs/source/device.yaml (preview, contract-tested)
 * Nothing new is published automatically: operations missing from specs/allowlist.json are
 * reported in specs/sync-report.json and excluded until a reviewer adds them.
 *
 *   node scripts/sync-specs.mjs [--offline]   (offline = reuse the private specs/private/agent-live.json)
 */
import fs from "node:fs"
import { load as yamlLoad } from "js-yaml"
import { applyOverlay } from "./lib-overlay.mjs"

const OFFLINE = process.argv.includes("--offline")
const AGENT_URL = process.env.SEDRA_OPENAPI_URL || "https://api.sedra.one/sedra/openapi"
const read = (p) => (p.endsWith(".json") ? JSON.parse(fs.readFileSync(p, "utf8")) : yamlLoad(fs.readFileSync(p, "utf8")))
const write = (p, o) => fs.writeFileSync(p, JSON.stringify(sortKeys(o), null, 2) + "\n")
const allow = read("specs/allowlist.json")
const common = read("specs/source/common.yaml")
const report = { generated_at: new Date().toISOString(), held_back: {}, removed: {}, counts: {} }
// The live document lists every backend operation, published or not. It stays out of this public repository (specs/private/ is ignored);
// the names of held-back operations go to the same private folder. Only counts are written to the committed report.
const PRIVATE_DIR = "specs/private"
const LIVE_PATH = `${PRIVATE_DIR}/agent-live.json`
const heldBackNames = { agent: [] }

function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys)
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]))
  return v
}

/** Collects every #/components/... reference reachable from `node` in `doc`. */
function collectRefs(doc, node, acc = new Set()) {
  if (Array.isArray(node)) node.forEach((n) => collectRefs(doc, n, acc))
  else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k === "$ref" && typeof v === "string" && v.startsWith("#/components/")) {
        const [, , type, name] = v.split("/")
        const key = `${type}/${name}`
        if (!acc.has(key)) {
          acc.add(key)
          collectRefs(doc, doc.components?.[type]?.[name], acc)
        }
      } else collectRefs(doc, v, acc)
    }
  }
  return acc
}

function mergeComponents(target, ...sources) {
  target.components ??= {}
  for (const s of sources) for (const [type, items] of Object.entries(s.components ?? {})) target.components[type] = { ...(target.components[type] ?? {}), ...items }
  return target
}

const SERVERS = [{ url: "https://api.sedra.one", description: "Sedra API. Use a designated test business for testing." }]

/**
 * Public contracts describe Sedra only: strip upstream product names, links and doc pointers
 * from inherited descriptions. (Attribution for the upstream MIT-licensed description is in NOTICE.)
 */
function sanitize(v) {
  if (Array.isArray(v)) return v.map(sanitize)
  if (v && typeof v === "object") {
    const o = {}
    for (const [k, val] of Object.entries(v)) {
      if (k === "externalDocs" || k === "x-featureFlag" || k === "x-codeSamples" || k === "x-sidebar-summary" || k === "x-since") continue
      o[k] = sanitize(val)
    }
    return o
  }
  if (typeof v === "string") {
    return v
      .replace(/\[([^\]]+)\]\((https?:\/\/)?[^)]*medusajs\.com[^)]*\)/gi, "$1")
      .replace(/https?:\/\/[^\s)"']*medusajs\.com[^\s)"']*/gi, "")
      .replace(/\bthe Medusa application\b/gi, "Sedra")
      .replace(/\bMedusaError\b/g, "Sedra error")
      .replace(/\bMedusa's\b/g, "Sedra's")
      .replace(/\bMedusa\b/g, "Sedra")
      .replace(/\bmedusa\b/g, "sedra")
  }
  return v
}

/* ---------------- Agent API ---------------- */
async function agent() {
  let live
  if (OFFLINE) live = read(LIVE_PATH)
  else {
    const r = await fetch(AGENT_URL)
    if (!r.ok) throw new Error(`Agent OpenAPI fetch failed: ${r.status}`)
    live = await r.json()
    fs.mkdirSync(PRIVATE_DIR, { recursive: true })
    write(LIVE_PATH, live)
  }
  const approved = new Set(allow.agent)
  const paths = {}
  const seen = new Set()
  for (const [p, item] of Object.entries(live.paths)) {
    const op = item.post
    if (!op) continue
    seen.add(op.operationId)
    if (op["x-sedra-human-only"] || op["x-sedra-platform-only"]) continue // people-only or platform-admin-only: never public
    if (!approved.has(op.operationId)) { heldBackNames.agent.push(op.operationId); continue }
    op.description = String(op.description ?? "").replace(/\n\nScope: .*$/s, "")
    // Some public descriptions refer to operations outside the portal's reviewed list.
    // Keep the instruction only if its target also has a published operation.
    op.description = op.description.replace(
      /; answer it with ([a-z_]+(?:\.[a-z_]+)+)| \(([a-z_]+(?:\.[a-z_]+)+)\)|, as set with ([a-z_]+(?:\.[a-z_]+)+)| the same outcome as ([a-z_]+(?:\.[a-z_]+)+)/g,
      (match, a, b, c, d) => approved.has((a || b || c || d).replaceAll(".", "_")) ? match : ""
    )
    op.security = [{ sedra_api_key: [] }]
    op.responses = {
      "200": op.responses["200"], "202": op.responses["202"],
      "400": { $ref: "#/components/responses/SedraBadRequest" }, "401": { $ref: "#/components/responses/SedraUnauthorized" },
      "403": { $ref: "#/components/responses/SedraForbidden" }, "404": { $ref: "#/components/responses/SedraNotFound" },
      "409": { $ref: "#/components/responses/SedraConflict" }, "429": { $ref: "#/components/responses/SedraRateLimited" },
    }
    if (op["x-sedra-action"] === "read") delete op.responses["202"], delete op.responses["409"]
    paths[p] = { post: op }
  }
  report.removed.agent = allow.agent.filter((id) => !seen.has(id))
  const tags = [...new Set(Object.values(paths).map((p) => p.post.tags[0]))].sort()
  const TAG_TEXT = {
    billing: "Business subscription details.", bookings: "Appointments, capacity, schedules and policies.",
    business: "Profile, verification, modules and usage.", delivery: "Delivery and pickup options.",
    domains: "Website hostnames and verification.", finance: "Sales and reconciliation reports.",
    media: "Business media library.", participation: "Marketplace participation and product listings.",
    payments: "Payment records, proposals and summaries.", website: "Drafts, validation and publication.",
    platform: "Discover your identity and the operations you may use.", tenants: "Businesses this credential may operate.", tenant: "Business configuration.",
    catalog: "Products, prices and categories.", inventory: "Stock levels and locations.", orders: "Orders, fulfilment and refunds.", customers: "Customers (masked contact details).",
    promotions: "Discount codes.", reports: "Sales, inventory and daily briefings.", storefront: "Storefront content and theme tokens.", marketplace: "Marketplace vendors, vendor orders and payouts.",
    devices: "Vending machines and kiosks (read and business configuration only).", approvals: "Sensitive operations awaiting human approval.", operations: "Audit log and failed operations.", jobs: "Background job health.",
  }
  const doc = {
    openapi: "3.1.0",
    info: {
      title: "Sedra Agent API",
      version: live.info?.version ?? "0.1.0",
      description: "Governed business operations for **merchant integrations and AI assistants** (MCP discovery is filtered by connection). Every call is authorized by credential scope and business role, validated, rate-limited and audited. Writes need an `idempotency_key`; sensitive operations only create an approval request.",
      "x-sedra-source": AGENT_URL,
    },
    servers: SERVERS,
    security: [{ sedra_api_key: [] }],
    tags: tags.map((t) => ({ name: t, description: TAG_TEXT[t] ?? "" })),
    paths,
    components: {
      securitySchemes: { sedra_api_key: { type: "http", scheme: "bearer", description: "Sedra API credential: `sdr_ai_…` (AI assistants) or `sdr_int_…` (integrations)." } },
      schemas: { InvokeResult: live.components.schemas.InvokeResult },
    },
  }
  mergeComponents(doc, common)
  report.counts.agent = Object.keys(paths).length
  return doc
}

/* ---------------- Storefront API ---------------- */
function storefront() {
  const medusa = read("specs/source/medusa-store-2.23.1.yaml")
  // Sedra corrections (nullability, field-selectable responses) applied as an overlay; the upstream file stays untouched.
  report.overlay = {}
  for (const f of ["storefront.overlay.json", "storefront.manual.overlay.json"]) {
    const ov = applyOverlay(medusa, read(`specs/overlays/${f}`))
    if (ov.missed.length) throw new Error(`${f}: targets not found (upstream changed?): ${ov.missed.slice(0, 5).join(", ")}`)
    report.overlay[f] = ov.applied
  }
  const ext = read("specs/source/storefront-sedra.yaml")
  const paths = {}
  for (const { method, path } of allow.storefront) {
    const op = medusa.paths?.[path]?.[method]
    if (!op) { (report.removed.storefront ??= []).push(`${method} ${path}`); continue }
    const o = structuredClone(op)
    const needsCustomer = JSON.stringify(o.security ?? []).includes("jwt_token") || JSON.stringify(o.security ?? []).includes("cookie_auth")
    if (path.startsWith("/store/")) o.security = needsCustomer ? [{ publishable_key: [], customer_bearer: [] }] : [{ publishable_key: [] }]
    else o.security = []
    // Keep inherited legacy routes in the contract for compatibility, without directing new clients to them.
    if (path.startsWith("/auth/customer/") || path === "/store/customers") {
      o.deprecated = true
      o.responses["403"] = { $ref: "#/components/responses/SedraForbidden" }
      o.summary = "Legacy customer authentication (disabled)"
      o.description = "Email and password sign-in and registration are disabled. Use the enabled Sedra shopper sign-in methods."
    }
    if (path === "/store/orders/{id}") o.description = "Retrieve an order by ID within the storefront context. Treat order identifiers as private."
    if (path === "/store/carts/{id}/complete" || path === "/store/payment-collections/{id}/payment-sessions") {
      o.security = [{ publishable_key: [], customer_bearer: [] }]
      o.parameters = [...(o.parameters ?? []), {
        in: "header", name: "x-sedra-checkout-confirmation", schema: { type: "string" },
        description: "Send only after the signed-in shopper confirms the current checkout snapshot. Required when checkout revalidation applies.",
      }]
      o.responses["401"] = { $ref: "#/components/responses/SedraUnauthorized" }
      o.responses["409"] = { $ref: "#/components/responses/SedraConflict" }
    }
    delete o["x-codeSamples"]
    paths[path] = { ...(paths[path] ?? {}), [method]: o }
    if (medusa.paths[path].parameters) paths[path].parameters = medusa.paths[path].parameters
  }
  for (const [p, item] of Object.entries(ext.paths)) paths[p] = item
  const usedTags = new Set(Object.values(paths).flatMap((it) => Object.values(it).flatMap((o) => (o && o.tags) || [])))
  const tagObjs = (medusa.tags ?? []).filter((t) => usedTags.has(t.name))
  for (const tag of tagObjs) {
    if (tag.name === "Customers") tag.description = "Shopper accounts. Sign-in is required for online orders and bookings."
    if (tag.name === "Orders") tag.description = "Store order lookup. Sign-in is required to place an order."
    if (tag.name === "Auth") tag.description = "Legacy authentication. Email and password are disabled for shoppers."
  }
  const refs = collectRefs(medusa, [paths, tagObjs])
  const components = {}
  for (const key of refs) {
    const [type, name] = key.split("/")
    if (medusa.components?.[type]?.[name]) (components[type] ??= {})[name] = medusa.components[type][name]
  }
  const doc = {
    openapi: "3.1.0",
    info: {
      title: "Sedra Storefront API",
      version: "2.23.1",
      description: "Everything a custom storefront or shopping app needs: products, carts, checkout, customers and orders, plus Sedra store extensions. Only operations that are safe for multi-business use are included. Every `/store` request needs your storefront's publishable key in `x-publishable-api-key`; it selects the business.",
    },
    servers: SERVERS,
    security: [{ publishable_key: [] }],
    tags: [...tagObjs, { name: "Sedra store", description: "Sedra extensions: tenant-scoped configuration, categories and order history." }, { name: "Sedra bookings", description: "Services, availability and appointment booking (businesses with the reservations module)." }],
    paths,
    components: {
      ...components,
      securitySchemes: {
        publishable_key: { type: "apiKey", in: "header", name: "x-publishable-api-key", description: "Public storefront key (pk_…). Identifies the business; not a secret." },
        customer_bearer: { type: "http", scheme: "bearer", description: "Customer session from an enabled Sedra shopper sign-in method" },
      },
    },
  }
  mergeComponents(doc, common, ext)
  Object.assign(doc, sanitize(doc))
  report.counts.storefront = Object.values(paths).reduce((n, it) => n + Object.keys(it).filter((k) => k !== "parameters").length, 0)
  return doc
}

function handwritten(file, internalPrefixes = []) {
  const src = read(file)
  for (const p of Object.keys(src.paths)) if (internalPrefixes.some((x) => p.startsWith(x))) delete src.paths[p]
  mergeComponents(src, common)
  report.counts[file.split("/").pop().replace(".yaml", "")] = Object.values(src.paths).reduce((n, it) => n + Object.keys(it).length, 0)
  return src
}

const out = {
  agent: await agent(),
  storefront: storefront(),
  app: handwritten("specs/source/app.yaml", ["/admin", "/auth/dev"]),
  device: handwritten("specs/source/device.yaml"),
}
fs.mkdirSync("specs/public", { recursive: true })
for (const [k, v] of Object.entries(out)) write(`specs/public/${k}.json`, v)
report.held_back = { agent: heldBackNames.agent.length }
fs.mkdirSync(PRIVATE_DIR, { recursive: true })
write(`${PRIVATE_DIR}/held-back.json`, heldBackNames)
// Deterministic report: keep the previous timestamp when nothing else changed, so an unchanged live contract
// produces no diff (and therefore no timestamp-only sync PR).
try {
  const prev = JSON.parse(fs.readFileSync("specs/sync-report.json", "utf8"))
  const { generated_at: prevAt, ...prevRest } = prev
  const { generated_at: _now, ...rest } = report
  if (prevAt && JSON.stringify(sortKeys(prevRest)) === JSON.stringify(sortKeys(rest))) report.generated_at = prevAt
} catch {}
write("specs/sync-report.json", report)
console.log(JSON.stringify(report.counts), heldBackNames.agent.length ? `HELD BACK (not in allowlist): ${heldBackNames.agent.length} operation(s); names in ${PRIVATE_DIR}/held-back.json (private, not committed)` : "nothing held back", report.removed.agent?.length ? `REMOVED upstream: ${report.removed.agent}` : "")
