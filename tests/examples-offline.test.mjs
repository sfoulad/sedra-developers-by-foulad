// Exercise the actual files shown in the guides, with synthetic data and no external connection.
import { test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { once } from "node:events"
import { execFile } from "node:child_process"
import { readFileSync } from "node:fs"
import { promisify } from "node:util"
import Ajv from "ajv/dist/2020.js"
import addFormats from "ajv-formats"

const run = promisify(execFile)
const agent = JSON.parse(readFileSync("specs/public/agent.json"))
const ajv = addFormats(new Ajv({ strict: false }))
const validate = new Map()

async function fixture(t, scenario = "normal") {
  const offsets = []
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost")
    const send = (data, status = 200) => {
      res.writeHead(status, { "content-type": "application/json" })
      res.end(JSON.stringify(data))
    }
    if (req.method === "GET" && req.headers["x-publishable-api-key"] === "pk_fixture" && !req.headers.authorization) {
      if (url.pathname === "/store/sedra/tenant") return send({ tenant: { name: "Example", currency_code: "bhd", region_id: "test_region" } })
      if (url.pathname === "/store/products" && url.searchParams.get("region_id") === "test_region" && url.searchParams.get("fields")?.includes("*variants.calculated_price")) {
        return send({ products: [{ title: "Sample", variants: [{ calculated_price: { calculated_amount: 1.234 } }] }, { title: "Unavailable", variants: [] }] })
      }
    }
    const op = agent.paths[url.pathname]?.post
    if (req.method !== "POST" || op?.["x-sedra-action"] !== "read" || req.headers.authorization !== "Bearer fixture") return send({}, 403)
    let text = ""
    for await (const part of req) text += part
    const body = JSON.parse(text)
    if (!validate.has(op.operationId)) validate.set(op.operationId, ajv.compile(op.requestBody.content["application/json"].schema))
    if (!validate.get(op.operationId)(body)) return send({}, 400)
    if (op.operationId === "platform_whoami") return send({ ok: true, status: "success", data: { name: "Demo" } })
    if (op.operationId !== "catalog_products_search" || body.tenant !== "demo") return send({}, 403)
    const offset = body.input.offset ?? 0
    offsets.push(offset)
    if (scenario === "error") return send({ ok: false, error: { code: "tenant_forbidden", message: "Denied" } }, 403)
    const id = scenario === "repeat" ? "one" : String(offset)
    send({ ok: true, status: "success", data: { products: [{ id, title: "Example product" }], count: 2 } })
  })
  server.listen(0, "127.0.0.1")
  await once(server, "listening")
  t.after(() => server.close())
  const env = {
    PATH: process.env.PATH, SEDRA_API_URL: "http://127.0.0.1:" + server.address().port,
    SEDRA_PUBLISHABLE_KEY: "pk_fixture", SEDRA_API_KEY: "fixture", SEDRA_TENANT: "demo"
  }
  return { offsets, execute: (cmd, path) => run(cmd, [path], { env, timeout: 15000 }) }
}

for (const [cmd, dir, ext] of [["bash", "curl", "sh"], ["python3", "python", "py"], ["node", "typescript", "mjs"]]) {
  test(dir + " storefront and merchant examples", async (t) => {
    const { execute } = await fixture(t)
    const store = await execute(cmd, "examples/" + dir + "/storefront." + ext)
    assert.match(store.stdout, /1\.234/)
    if (cmd !== "bash") assert.match(store.stdout, /Price unavailable/)
    const merchant = await execute(cmd, "examples/" + dir + "/agent." + ext)
    assert.match(merchant.stdout, /Example product/)
  })
}
for (const scenario of ["normal", "repeat", "error"]) {
  test("TypeScript product pagination · " + scenario, async (t) => {
    const { execute, offsets } = await fixture(t, scenario)
    const result = execute("node", "examples/typescript/products.ts")
    if (scenario === "normal") assert.match((await result).stdout, /Unique products: 2/)
    else await assert.rejects(result, scenario === "repeat" ? /Repeated page/ : /tenant_forbidden/)
    assert.deepEqual(offsets, scenario === "error" ? [0] : [0, 1])
  })
}
