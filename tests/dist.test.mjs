// Release gate on the BUILT site (dist/): nothing privileged or internal may be published.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
const files = fs.existsSync("dist") ? walk("dist") : []
const text = files.filter((f) => /\.(html|json|yaml|txt|xml|js|css)$/.test(f) && !f.includes("/pagefind/") && !f.includes("/vendor/scalar/"))
const skip = files.length ? false : "SKIPPED: run npm run build first"

test("no internal contracts or super-admin routes in any published file", { skip }, () => {
  for (const f of text) {
    const s = fs.readFileSync(f, "utf8")
    assert.ok(!s.includes("x-sedra-audience"), `${f} contains an internal contract marker`)
    assert.ok(!/\/(sedra|foulad)\/app\/admin|\/admin\/foulad|\/app\/admin\//.test(s), `${f} mentions privileged admin routes`)
  }
})

test("AI-readable exports contain no credentials and no admin operations", { skip }, () => {
  for (const f of files.filter((f) => /llms|\/mcp\/|\/openapi\//.test(f))) {
    const s = fs.readFileSync(f, "utf8")
    assert.ok(!/(sdr|fos)_(ai|int|dev)_[0-9a-f]{12}_/.test(s), `${f} contains a credential`)
    assert.ok(!/"x-sedra-(human|platform)-only":\s*true/.test(s), `${f} publishes a people-only or platform-only operation`)
  }
})

test("private preview output is never part of the site", { skip }, () => {
  assert.ok(!files.some((f) => f.includes(".private")), "private preview leaked into dist")
})

test("third-party notices ship with self-hosted assets", { skip }, () => {
  assert.ok(fs.existsSync("dist/vendor/scalar/LICENSE.txt"), "Scalar licence text missing")
  assert.ok(fs.existsSync("dist/THIRD-PARTY-NOTICES.txt"), "third-party notices missing")
})

test("bilingual Pagefind index, RTL and localized operation coverage", { skip }, () => {
  const read = p => fs.readFileSync("dist/" + p, "utf8")
  const { languages } = JSON.parse(read("pagefind/pagefind-entry.json"))
  assert.ok(languages.ar.page_count > 0)
  assert.equal(languages.en.page_count, languages.ar.page_count)
  for (const page of files.filter(f => f.startsWith("dist/ar/") && f.endsWith("/index.html"))) {
    const html = fs.readFileSync(page, "utf8")
    assert.match(html, /<html[^>]*lang="ar"/, page)
    assert.match(html, /<html[^>]*dir="rtl"/, page)
    assert.ok(fs.existsSync(page.replace("dist/ar/", "dist/")), page)
  }
  for (const prefix of ["", "ar/"]) {
    const ops = read(prefix + "reference/operations/index.html")
    const catalog = read(prefix + "ai/mcp-tools/index.html")
    for (const { id } of JSON.parse(read("openapi/index.json")).apis) {
      const published = JSON.parse(read("openapi/" + id + ".json"))
      assert.deepEqual(published, JSON.parse(fs.readFileSync("specs/public/" + id + ".json")))
      for (const item of Object.values(published.paths)) for (const op of Object.values(item)) {
        if (op.operationId) assert.ok(ops.includes(">" + op.operationId + "<"), op.operationId)
      }
    }
    for (const t of JSON.parse(read("mcp/tools.json")).tools) assert.ok(catalog.includes(">" + t.name + "<"), t.name)
  }
})
