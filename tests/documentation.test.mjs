import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import { load } from "js-yaml"
import { GATEWAY_TOOLS, mcpToolFromOperation } from "../scripts/lib-mcp.mjs"

const read = file => fs.readFileSync(file, "utf8")
const json = file => JSON.parse(read(file))
const root = "src/content/docs/"
const files = fs.readdirSync(root, { recursive: true }).filter(file => /\.mdx?$/.test(file))
const specs = Object.fromEntries(["storefront", "agent", "app", "device"].map(k => [k, json("specs/public/" + k + ".json")]))
const ids = new Set(GATEWAY_TOOLS.map(t => t.name))
const routes = new Set()
for (const spec of Object.values(specs)) {
  const base = new URL(spec.servers[0].url).pathname.replace(/\/$/, "")
  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, op] of Object.entries(methods)) if (op.operationId) {
      ids.add(op.operationId)
      routes.add(method.toUpperCase() + " " + base + path)
    }
  }
}

test("paired guides, locale-safe examples and documented HTTP paths", () => {
  const english = files.filter(f => !f.startsWith("ar/")).sort()
  assert.deepEqual(files.filter(f => f.startsWith("ar/")).map(f => f.slice(3)).sort(), english)
  for (const file of english) {
    const en = read(root + file)
    const ar = read(root + "ar/" + file)
    assert.match(ar, /^title: .*\p{Script=Arabic}/mu, file)
    const fences = s => [...s.matchAll(/^```(bash|json|js|ts|python|swift)\n([\s\S]*?)^```/gm)].map(m => m[2])
    assert.deepEqual(fences(en), fences(ar), file + " code examples differ")
    // Historical entries refer to earlier routes. The generated index uses contract-relative
    // paths and is independently checked for every operation in the built-site gate.
    if (["platform/changelog.md", "reference/operations.md"].includes(file)) continue
    for (const s of [en, ar]) {
      for (const [, route] of s.matchAll(/`((?:GET|POST|DELETE|PUT|PATCH) \/(?:store|sedra|auth)\/[^?`\s]+)(?:\?[^`]+)?`/g)) {
        assert.ok(routes.has(route), file + " has an undocumented operation " + route)
      }
      assert.doesNotMatch(s, /development environment only|every merchant operation is also|41 capabilities|sdr_(?:int|dev|ai)_[a-z0-9]{12}/i, file)
    }
  }
})

test("download versions, operation counts, translated labels and source contracts agree", () => {
  const labels = json("scripts/operations-ar.json")
  assert.deepEqual(Object.keys(labels).sort(), [...ids].sort())
  for (const label of Object.values(labels)) assert.match(label, /\p{Script=Arabic}/u)
  for (const [key, spec] of Object.entries(specs)) {
    for (const prefix of ["", "ar/"]) {
      const rows = read(root + prefix + "reference/downloads.md").split("\n")
      const row = rows.find(line => line.includes("/openapi/" + key + ".json"))
      assert.ok(row?.includes("| " + spec.info.version + " |"), key + " download version")
    }
    const count = Object.values(spec.paths).flatMap(m => Object.values(m)).filter(o => o.operationId).length
    assert.equal(count, json("specs/sync-report.json").counts[key])
    if (key === "agent") continue
    const source = load(read("specs/source/" + (key === "storefront" ? "storefront-sedra" : key) + ".yaml"))
    for (const [path, item] of Object.entries(source.paths)) {
      if (key === "app" && /^\/(admin|auth\/dev)/.test(path)) continue
      assert.deepEqual(spec.paths[path], item, "Run sync:specs after changing " + key + " " + path)
    }
    if (key !== "storefront") assert.equal(Object.keys(spec.paths).length, Object.keys(source.paths).filter(p => !/^\/(admin|auth\/dev)/.test(p)).length)
  }
})

test("merchant governance and dry-run behavior remain visible", () => {
  const tools = Object.values(specs.agent.paths).map(({post}) => mcpToolFromOperation(post))
  const policy = json("scripts/mcp-policy.json")
  for (const group of Object.values(policy)) for (const id of group) assert.ok(tools.some(t => t.name === id && t.action !== "read"))
  const find = name => tools.find(t => t.name === name)
  assert.equal(find("customers_notes_update").disabled_for_assistants, true)
  assert.equal(find("payments_record").machine_min_role, "operator")
  assert.equal(find("orders_refund").oauth_restricted, true)
  assert.equal(find("catalog_products_update").conditional_approval, true)
  assert.equal(find("catalog_products_update").dry_run_preview, true)
  assert.match(find("bookings_schedule_set").inputSchema.properties.dry_run.description, /Validate only/)
  assert.equal(find("catalog_products_search").annotations.idempotentHint, true)
  assert.equal(find("catalog_products_create").annotations.idempotentHint, false)
})

test("guest checkout stays disabled in documented sign-in and booking operations", () => {
  const paths = specs.storefront.paths
  for (const route of ["/auth/customer/{auth_provider}", "/auth/customer/{auth_provider}/register", "/store/customers"]) {
    assert.equal(paths[route].post.deprecated, true)
    assert.ok(paths[route].post.responses["403"])
  }
  for (const route of ["/store/carts/{id}/complete", "/store/payment-collections/{id}/payment-sessions",
    ...["", "/{id}/payment", "/{id}/confirm", "/{id}/reschedule"].map(s => "/store/sedra/booking/bookings" + s)]) {
    const op = paths[route].post
    assert.deepEqual(op.security, [{publishable_key: [], customer_bearer: []}])
    assert.ok(op.responses["401"])
    if (!route.includes("/booking/")) assert.ok(op.parameters.some(p => p.name === "x-sedra-checkout-confirmation"))
  }
})
