// Offline. Use the checked-in contract and the same mapping as generate.mjs, even before the first build.
import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { CallToolRequestSchema, JSONRPCRequestSchema } from "@modelcontextprotocol/sdk/types.js"
import Ajv from "ajv"
import { mcpToolFromOperation } from "../scripts/lib-mcp.mjs"

const read = (path) => readFileSync(path, "utf8")
const operations = Object.values(JSON.parse(read("specs/public/agent.json")).paths).map(({ post }) => post)
const examples = (language) => {
  const guide = read("src/content/docs/" + (language === "ar" ? "ar/" : "") + "ai/mcp.md")
  const fences = [...guide.matchAll(/^```(js|json)\r?\n([\s\S]*?)^```\r?$/gm)]
  assert.deepEqual(fences.map(([, type]) => type), ["js", "json"], language + " MCP examples")
  return { script: fences[0][2], request: JSON.parse(fences[1][2]) }
}

// Run the exact JavaScript from the guide with the installed SDK. The child has only a synthetic key.
// Simulate a session, two pages of tools and a server declining the optional event stream.
const fixture = `
import assert from "node:assert/strict"
import { Socket } from "node:net"
Socket.prototype.connect = () => assert.fail("network access in an offline guide test")
const methods = []
globalThis.fetch = async (url, init) => {
  assert.equal(new URL(url).href, "https://mcp.sedra.one/")
  const headers = new Headers(init.headers)
  assert.equal(headers.get("authorization"), "Bearer fixture-only")
  if (init.method === "GET") return new Response(null, { status: 405 })
  assert.equal(init.method, "POST")
  const { method, id, params } = JSON.parse(init.body)
  methods.push(method)
  const reply = result => Response.json({ jsonrpc: "2.0", id, result }, { headers: { "Mcp-Session-Id": "fixture" } })
  if (method === "initialize") return reply({
    protocolVersion: "2025-11-25", serverInfo: { name: "fixture", version: "1" }, capabilities: { tools: {} }
  })
  assert.equal(headers.get("mcp-session-id"), "fixture")
  if (method === "notifications/initialized") return new Response(null, { status: 202 })
  assert.equal(method, "tools/list")
  const first = methods.length === 3
  assert.equal(params?.cursor, first ? undefined : "page-two")
  const name = first ? "current_business" : "tenants_list"
  return reply({ tools: [{ name, inputSchema: { type: "object" } }], ...(first ? { nextCursor: "page-two" } : {}) })
}
`

for (const language of ["en", "ar"]) {
  test(language + " MCP guide authenticates and follows the discovery cursor offline", () => {
    const { script } = examples(language)
    const output = execFileSync(process.execPath, ["--input-type=module"], {
      env: { SEDRA_AI_KEY: "fixture-only" },
      encoding: "utf8",
      timeout: 15_000,
      input: fixture + script + '\nassert.deepEqual(methods, ["initialize", "notifications/initialized", "tools/list", "tools/list"])',
    })
    assert.equal(output, "current_business\ntenants_list\n")
  })

  test(language + " MCP request matches JSON-RPC, the SDK and the published read schema", () => {
    const { request } = examples(language)
    JSONRPCRequestSchema.parse(request)
    CallToolRequestSchema.parse(request)
    const { name, arguments: args } = request.params
    assert.equal(name, "catalog_products_search")
    const op = operations.find((o) => o["x-sedra-mcp-tool"] === name)
    assert.ok(op, "documented tool missing from the public contract")
    assert.equal(op["x-sedra-scope"], "catalog:read")
    const tool = mcpToolFromOperation(op)
    assert.ok(tool.annotations.readOnlyHint && !tool.disabled_for_assistants)
    const validate = new Ajv().compile(tool.inputSchema)
    assert.ok(validate(args), JSON.stringify(validate.errors))
    assert.deepEqual(args, { limit: 5, offset: 0 })
  })
}

test("MCP examples match across languages", () => {
  assert.deepEqual(examples("en"), examples("ar"))
})
