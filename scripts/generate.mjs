#!/usr/bin/env node
/**
 * Generates build inputs from specs/public (run before astro build; never edits specs):
 *  - public/openapi/<api>.json|.yaml   downloadable contracts
 *  - public/mcp/tools.json             MCP tool schemas (name, description, inputSchema, governance)
 *  - English and Arabic operation indexes and MCP tool catalogs
 *  - public/vendor/scalar/*            self-hosted Scalar API Reference (no CDN)
 */
import fs from "node:fs"
import { writeReference } from "./reference.mjs"
import { dump } from "js-yaml"
import { mcpToolFromOperation, GATEWAY_TOOLS } from "./lib-mcp.mjs"

const APIS = ["storefront", "agent", "app", "device"]
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"))
fs.mkdirSync("public/openapi", { recursive: true })
fs.mkdirSync("public/mcp", { recursive: true })
fs.mkdirSync("public/vendor/scalar", { recursive: true })
fs.mkdirSync("src/content/docs/ai", { recursive: true })

const index = []
for (const api of APIS) {
  const doc = read(`specs/public/${api}.json`)
  fs.writeFileSync(`public/openapi/${api}.json`, JSON.stringify(doc))
  fs.writeFileSync(`public/openapi/${api}.yaml`, dump(doc, { noRefs: true, lineWidth: 120 }))
  const n = Object.values(doc.paths).reduce((s, it) => s + Object.keys(it).filter((k) => k !== "parameters").length, 0)
  index.push({ id: api, title: doc.info.title, version: doc.info.version, operations: n, json: `/openapi/${api}.json`, yaml: `/openapi/${api}.yaml`, reference: `/reference/${api}/` })
}
fs.writeFileSync("public/openapi/index.json", JSON.stringify({ apis: index }, null, 2))

/* MCP tools. The MCP server does NOT expose the REST bodies 1:1: inputs are flattened (no `input`
 * wrapper) and gateway fields are added. This mirrors the gateway's documented mapping and is checked
 * against the live tools/list by tests/contracts/mcp.test.mjs. */
const agent = read("specs/public/agent.json")
const tools = [
  ...GATEWAY_TOOLS.map((t) => ({ ...t, group: "session", availability: "always" })),
  ...Object.values(agent.paths).map(({ post: o }) => ({
    ...mcpToolFromOperation(o),
    capability: o["x-sedra-capability"],
    group: o.tags?.[0],
    scope: o["x-sedra-scope"],
    min_role: o["x-sedra-min-role"],
    requires_approval: o["x-sedra-requires-approval"],
    supports_dry_run: o["x-sedra-supports-dry-run"],
    vendor_aware: o["x-sedra-vendor-aware"],
    untrusted_content: o["x-sedra-untrusted-content"],
    availability: `listed only for credentials with scope ${o["x-sedra-scope"]}`,
    rest: `POST ${Object.keys(agent.paths).find((p) => agent.paths[p].post === o)}`,
  })),
]
fs.writeFileSync("public/mcp/tools.json", JSON.stringify({ server: { name: "sedra", url: "https://mcp.sedra.one", legacy_resource: "https://mcp.sedra.one/mcp", transport: "streamable-http", auth: "OAuth 2.1 (PKCE, dynamic client registration) or Bearer sdr_ai_ credential" }, note: "Published mappings only. Discover actual tools and schemas via tools/list. An operation may require further permissions or approval.", generated_from: "/openapi/agent.json", tools }, null, 2))

writeReference(index, tools)

/* Self-hosted Scalar (official npm package, unmodified). */
const S = "node_modules/@scalar/api-reference"
fs.copyFileSync(`${S}/dist/browser/standalone.js`, "public/vendor/scalar/standalone.js")
// The npm package ships no LICENSE file; its package.json declares MIT (https://github.com/scalar/scalar/blob/main/LICENSE).
const v = read(`${S}/package.json`).version
fs.writeFileSync("public/vendor/scalar/VERSION.txt", `@scalar/api-reference ${v} (MIT, https://github.com/scalar/scalar), unmodified\n`)
console.log(`generated: ${index.map((i) => `${i.id}=${i.operations}`).join(" ")}, mcp tools=${tools.length}, scalar ${v}`)
