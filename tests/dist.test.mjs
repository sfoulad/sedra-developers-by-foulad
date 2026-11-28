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
