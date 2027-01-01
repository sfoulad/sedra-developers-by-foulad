// Contract tests against the hosted API (https://api.sedra.one). Read-only, no credentials.
// Verifies the public docs match what the server actually does.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"

const API = process.env.SEDRA_API_URL || "https://api.sedra.one"
const PK = process.env.SEDRA_DEMO_PUBLISHABLE_KEY || "pk_ccc8aa9718ae70bac46d4c9172f8cb3a5e8faf0dc521c30248239725d12ca241" // public storefront key (not a secret)
const spec = (k) => JSON.parse(fs.readFileSync(`specs/public/${k}.json`, "utf8"))
const get = (p, h = {}) => fetch(API + p, { headers: h })

test("published agent operations still exist on the backend (no drift)", async () => {
  const live = await (await get("/sedra/openapi")).json()
  for (const [path, { post }] of Object.entries(spec("agent").paths)) {
    const current = live.paths[path]?.post
    assert.equal(current?.operationId, post.operationId, post.operationId)
    assert.deepEqual(current.requestBody, post.requestBody, post.operationId + " input drift")
    for (const key of Object.keys(post).filter(k => k.startsWith("x-sedra-"))) {
      assert.deepEqual(current[key], post[key], post.operationId + " " + key)
    }
    assert.ok(!current["x-sedra-human-only"] && !current["x-sedra-platform-only"], "A public operation became restricted")
  }
})

test("agent endpoints reject missing credentials with the documented error model", async () => {
  const r = await fetch(API + "/sedra/agent/invoke/platform.whoami", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })
  assert.equal(r.status, 401)
  const b = await r.json()
  assert.equal(b.ok, false)
  assert.equal(b.error.code, "unauthenticated")
})

test("app API: /me requires a session and returns SedraError", async () => {
  const r = await get("/sedra/app/me")
  assert.equal(r.status, 401)
  assert.equal((await r.json()).error.code, "unauthenticated")
})

test("device API: catalog requires a device credential", async () => {
  const r = await get("/sedra/devices/catalog")
  assert.equal(r.status, 401)
  assert.equal((await r.json()).error.code, "unauthenticated")
})

test("storefront: Sedra tenant endpoint returns the business for a publishable key", async () => {
  const r = await get("/store/sedra/tenant", { "x-publishable-api-key": PK })
  assert.equal(r.status, 200)
  const b = await r.json()
  assert.ok(b.tenant?.handle, JSON.stringify(b).slice(0, 200))
  assert.match(r.headers.get("cache-control") ?? "", /private/)
})

test("storefront: Sedra categories are tenant-scoped", async () => {
  const r = await get("/store/sedra/categories", { "x-publishable-api-key": PK })
  assert.equal(r.status, 200)
  assert.ok(Array.isArray((await r.json()).product_categories))
})

test("storefront: products list works with a publishable key", async () => {
  const r = await get("/store/products?limit=1", { "x-publishable-api-key": PK })
  assert.equal(r.status, 200)
  const b = await r.json()
  assert.ok(Array.isArray(b.products) && typeof b.count === "number")
})

test("storefront: /store requests without a publishable key are rejected", async () => {
  const r = await get("/store/products?limit=1")
  assert.ok(r.status === 400 || r.status === 401, String(r.status))
})
