// Offline safety tests for the PUBLIC specs. These run on every PR and block publishing.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import { execFileSync } from "node:child_process"

const specs = Object.fromEntries(["agent", "storefront", "app", "device"].map((k) => [k, JSON.parse(fs.readFileSync(`specs/public/${k}.json`, "utf8"))]))
const allow = JSON.parse(fs.readFileSync("specs/allowlist.json", "utf8"))
const ops = (doc) => Object.entries(doc.paths).flatMap(([p, item]) => Object.entries(item).filter(([m]) => ["get", "post", "put", "patch", "delete"].includes(m)).map(([m, o]) => ({ p, m, o })))

test("every public spec is OpenAPI 3.1 with a Sedra server only", () => {
  for (const [k, d] of Object.entries(specs)) {
    assert.equal(d.openapi, "3.1.0", k)
    for (const s of d.servers ?? []) assert.match(s.url, /^https:\/\/api\.sedra\.one(\/|$)/, `${k} server ${s.url}`)
  }
})

test("no internal or privileged endpoints are published", () => {
  const forbidden = [/^\/admin/, /\/foulad\/admin/, /\/auth\/dev/, /\/app\/admin/, /\/backups?/, /\/auth\/user/, /\/hooks?\//, /\/sql|\/shell|\/exec/]
  for (const [k, d] of Object.entries(specs)) for (const p of Object.keys(d.paths)) for (const re of forbidden) assert.ok(!re.test(p), `${k}: ${p} matches ${re}`)
})

test("human-only and platform-only capabilities never appear in the agent spec", () => {
  for (const { o } of ops(specs.agent)) {
    assert.notEqual(o["x-sedra-human-only"], true, o.operationId)
    assert.notEqual(o["x-sedra-platform-only"], true, o.operationId)
  }
})

test("agent spec contains exactly the allowlisted operations", () => {
  const ids = ops(specs.agent).map(({ o }) => o.operationId).sort()
  assert.deepEqual(ids, [...allow.agent].sort())
})

test("storefront spec contains only allowlisted commerce operations plus Sedra extensions", () => {
  const allowed = new Set(allow.storefront.map((x) => `${x.method} ${x.path}`))
  for (const { p, m } of ops(specs.storefront)) if (!p.startsWith("/store/sedra/")) assert.ok(allowed.has(`${m} ${p}`), `${m} ${p}`)
  for (const banned of ["/store/product-categories", "/store/collections", "/store/orders"]) assert.ok(!specs.storefront.paths[banned], banned)
})

test("every operation declares security (or is an explicit public sign-in)", () => {
  const publicOk = new Set(["/auth/customer/{auth_provider}", "/auth/customer/{auth_provider}/register", "/auth/apple", "/auth/google", "/auth/refresh", "/auth/providers", "/auth/phone", "/auth/email/start", "/auth/email/verify", "/onboarding/countries"])
  for (const [k, d] of Object.entries(specs)) for (const { p, o } of ops(d)) {
    const sec = o.security ?? d.security
    if (publicOk.has(p)) continue
    assert.ok(Array.isArray(sec) && sec.length > 0 && Object.keys(sec[0]).length > 0, `${k}: ${p} has no security`)
  }
})

test("no secrets or private data in published files", () => {
  const blob = Object.values(specs).map((d) => JSON.stringify(d)).join("\n")
  const patterns = [/sdr_(ai|int|dev)_[A-Za-z0-9]{12,}/, /fos_(ai|int|dev)_[A-Za-z0-9]{12,}/, /sk_(live|test)_[A-Za-z0-9]{10,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /postgres(ql)?:\/\/[^"\s]*@/, /redis:\/\/[^"\s]*@/, /railway\.internal/, /sameh@/i, /AKIA[0-9A-Z]{16}/]
  for (const re of patterns) assert.ok(!re.test(blob), `pattern ${re} found`)
})

test("every write capability requires an idempotency key and documents approvals", () => {
  for (const { o } of ops(specs.agent)) {
    if (o["x-sedra-action"] === "read") continue
    const schema = o.requestBody?.content?.["application/json"]?.schema
    assert.ok(schema?.properties?.idempotency_key || JSON.stringify(schema).includes("idempotency_key"), `${o.operationId} lacks idempotency_key`)
    assert.equal(typeof o["x-sedra-requires-approval"], "boolean", o.operationId)
  }
})

test("public contracts use Sedra names only", () => {
  for (const [k, d] of Object.entries(specs)) {
    const blob = JSON.stringify(d)
    assert.ok(!/medusa/i.test(blob), `${k} mentions the upstream engine name`)
    assert.ok(!/foulad/i.test(blob), `${k} mentions a legacy name or path`)
  }
})

// ---- The internal contract and the names of unpublished operations never enter this public repository ----
const tracked = () => execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean)

test("the internal agent contract and private spec folders are not tracked", () => {
  for (const f of tracked()) {
    assert.ok(!/(^|\/)agent-live\.json$/.test(f), `${f} is the internal contract; keep it in the ignored specs/private/ path`)
    assert.ok(!f.startsWith("specs/private/") && !f.startsWith(".private/"), `${f} is in a private path`)
    assert.ok(!/held-back/i.test(f), `${f} would list unpublished operations`)
  }
  const ignore = fs.readFileSync(".gitignore", "utf8")
  assert.match(ignore, /^specs\/private\/$/m)
})

test("the committed sync report carries counts only, never operation names", () => {
  const r = JSON.parse(fs.readFileSync("specs/sync-report.json", "utf8"))
  for (const [k, v] of Object.entries(r.held_back ?? {})) assert.equal(typeof v, "number", `held_back.${k} must be a count`)
  assert.ok(Array.isArray(r.removed?.agent) && r.removed.agent.every((id) => allow.agent.includes(id)), "removed.agent may only name allowlisted (published) operations")
})

test("no tracked file names an unpublished operation (checked whenever the private held-back list exists locally)", (t) => {
  if (!fs.existsSync("specs/private/held-back.json")) return t.skip("no private held-back list in this checkout (run npm run sync:specs to create it)")
  const names = JSON.parse(fs.readFileSync("specs/private/held-back.json", "utf8")).agent ?? []
  if (names.length === 0) return t.skip("the live document lists only published operations (nothing is held back)")
  const published = new Set(allow.agent)
  const hits = []
  for (const f of tracked()) {
    if (!/\.(md|mdx|json|ya?ml|mjs|js|ts|astro|txt|html|swift|sh)$/.test(f) || /^(package-lock\.json|specs\/source\/medusa-)/.test(f)) continue
    const text = fs.readFileSync(f, "utf8")
    for (const n of names) if (!published.has(n) && new RegExp(`(^|[^A-Za-z0-9_])${n}([^A-Za-z0-9_]|$)`).test(text)) hits.push(`${f}: ${n}`)
  }
  assert.deepEqual(hits, [], "unpublished operation names found in the public repository")
})
