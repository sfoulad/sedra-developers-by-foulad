// MCP contract consistency: the published catalog (public/mcp/tools.json) vs the live tools/list of mcp.sedra.one.
// Credentials come from SEDRA_MCP_TEST_KEYS (comma-separated sdr_ai_/sdr_int_ keys, read from the environment only).
// Without them the test is reported as SKIPPED with the reason; it never passes silently.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import { execFileSync } from "node:child_process"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js"

const MCP = process.env.SEDRA_MCP_URL || "https://mcp.sedra.one/mcp"
const API = process.env.SEDRA_API_URL || "https://api.sedra.one"
const KEYS = (process.env.SEDRA_MCP_TEST_KEYS || "").split(",").map((s) => s.trim()).filter(Boolean)
if (!fs.existsSync("public/mcp/tools.json")) execFileSync("node", ["scripts/generate.mjs"])
const published = JSON.parse(fs.readFileSync("public/mcp/tools.json", "utf8")).tools
const agent = JSON.parse(fs.readFileSync("specs/public/agent.json", "utf8"))
const stable = (v) => JSON.stringify(v, (_, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort()) : x))

const skip = KEYS.length ? false : "SKIPPED: set SEDRA_MCP_TEST_KEYS (GitHub secret) to verify the live MCP tools/list"

async function listTools(key) {
  const client = new Client({ name: "sedra-docs-contract-test", version: "1.0.0" })
  await client.connect(new StreamableHTTPClientTransport(new URL(MCP), { requestInit: { headers: { authorization: `Bearer ${key}` } } }))
  const tools = []
  let cursor
  do { const r = await client.listTools(cursor ? { cursor } : {}); tools.push(...r.tools); cursor = r.nextCursor } while (cursor)
  const who = await client.callTool({ name: "platform_whoami", arguments: {} }).catch(() => null)
  await client.close()
  return { tools, who }
}

test("MCP tools/list matches the published catalog for each test credential", { skip }, async (t) => {
  for (const [i, key] of KEYS.entries()) {
    await t.test(`credential #${i + 1}`, async () => {
      const response = await fetch(API + "/sedra/agent/invoke/platform.capabilities", {
        method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" }, body: "{}"
      })
      const { data } = await response.json()
      assert.ok(response.ok && Array.isArray(data), "capability discovery failed for test credential")
      const usable = new Set(data.filter(c => c.usable === true && !c.human_only && !c.platform_only).map(c => c.name))
      const { tools } = await listTools(key)
      const live = new Map(tools.map((x) => [x.name, x]))
      // Scope alone cannot establish usability. Apply the business role and connection restrictions returned by Core.
      const expected = published.filter((p) => p.availability === "always" || usable.has(p.capability))
      const expectedNames = new Set(expected.map((p) => p.name))
      const unexpected = [...live.keys()].filter((n) => !expectedNames.has(n))
      const missing = [...expectedNames].filter((n) => !live.has(n))
      assert.equal(unexpected.length, 0, "Unexpected tools in discovery. Review privately before publishing.")
      assert.deepEqual(missing, [], `published tools missing from live tools/list: ${missing}`)
      for (const p of expected) {
        const l = live.get(p.name)
        assert.equal(stable(l.inputSchema), stable(p.inputSchema), `inputSchema differs for ${p.name}`)
        for (const k of ["readOnlyHint", "destructiveHint", "idempotentHint", "openWorldHint"]) assert.equal(l.annotations?.[k], p.annotations?.[k], `${p.name} annotation ${k}`)
        if (p.requires_approval) assert.match(l.description, /approval|proposal only/i, `${p.name} must say it needs approval`)
      }
      for (const n of live.keys()) assert.ok(!/^team_|^jobs_status$/.test(n), "Restricted tool listed")
    })
  }
})

test("every published MCP tool maps to a published Agent API operation", () => {
  const ops = new Set(Object.values(agent.paths).map((p) => p.post["x-sedra-mcp-tool"]))
  for (const p of published) if (p.availability !== "always") assert.ok(ops.has(p.name), p.name)
})

test("MCP OAuth metadata is published and advertises PKCE S256", async () => {
  const m = await (await fetch(new URL("/.well-known/oauth-authorization-server", MCP))).json()
  assert.ok(m.authorization_endpoint && m.token_endpoint && m.registration_endpoint)
  assert.ok(m.code_challenge_methods_supported?.includes("S256"))
  const pr = await fetch(new URL("/.well-known/oauth-protected-resource/mcp", MCP))
  assert.equal(pr.status, 200)
})

test("MCP rejects unauthenticated requests", async () => {
  const r = await fetch(MCP, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) })
  assert.equal(r.status, 401)
  assert.match(r.headers.get("www-authenticate") ?? "", /resource_metadata/)
})

test("root and legacy resources advertise distinct OAuth audiences", async () => {
  const origin = new URL(MCP).origin
  for (const path of ["", "/mcp"]) {
    const response = await fetch(origin + "/.well-known/oauth-protected-resource" + path)
    assert.equal(response.status, 200)
    const meta = await response.json()
    assert.equal(meta.resource, origin + path)
    assert.ok(meta.authorization_servers.some(server => new URL(server).origin === origin))
  }
})
