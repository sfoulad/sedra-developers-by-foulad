#!/usr/bin/env node
/**
 * Post-deploy verification of developers.sedra.one. Exit 1 on any failure (CI then rolls back).
 *   EXPECT_COMMIT=<sha> node scripts/verify-release.mjs [base-url]
 */
const BASE = (process.argv[2] || "https://developers.sedra.one").replace(/\/$/, "")
const expect = process.env.EXPECT_COMMIT
const fails = []
const ok = (c, m) => { console.log(`${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails.push(m) }
let v = null
for (let i = 0; i < 20; i++) {
  v = await fetch(`${BASE}/version.json?t=${Date.now()}`, { headers: { "cache-control": "no-cache" } }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  if (!expect || v?.commit === expect) break
  await new Promise((r) => setTimeout(r, 6000))
}
ok(!expect || v?.commit === expect, `serves commit ${expect ?? "(any)"} (got ${v?.commit ?? "none"})`)
for (const [path, type] of [["/", "text/html"], ["/start/getting-started/", "text/html"], ["/reference/storefront/", "text/html"], ["/reference/agent/", "text/html"], ["/openapi/index.json", "application/json"], ["/openapi/storefront.json", "application/json"], ["/mcp/tools.json", "application/json"], ["/llms.txt", "text/plain"], ["/vendor/scalar/standalone.js", "javascript"], ["/THIRD-PARTY-NOTICES.txt", "text/plain"], ["/pagefind/pagefind.js", "javascript"]]) {
  const r = await fetch(BASE + path).catch(() => null)
  ok(r?.status === 200 && (r.headers.get("content-type") ?? "").includes(type), `${path} -> ${r?.status} ${r?.headers.get("content-type")}`)
}
const h = await fetch(BASE + "/")
const csp = h.headers.get("content-security-policy") ?? ""
ok(/connect-src 'self' https:\/\/api\.sedra\.one(;|$)/.test(csp), "CSP restricts connections to self and api.sedra.one")
ok(!/unsafe-eval'/.test(csp.replace("'wasm-unsafe-eval'", "")), "CSP has no unsafe-eval")
ok(!!h.headers.get("strict-transport-security"), "HSTS header present")
ok((await fetch(BASE + "/nope-" + Date.now() + "/")).status === 404, "unknown paths return 404")
console.log(fails.length ? `\n${fails.length} release check(s) failed` : "\nRelease verified")
process.exit(fails.length ? 1 : 0)
