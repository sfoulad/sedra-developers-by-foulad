// Runs the published code examples against the live development API, so the docs fail when examples break.
import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"

const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", timeout: 240_000, env: process.env })
const has = (cmd) => { try { execFileSync("which", [cmd]); return true } catch { return false } }
const EXPECT = /Foulad Store[\s\S]*- .+: .*3\.250|Foulad Store[\s\S]*- /

test("cURL storefront example", () => assert.match(run("bash", ["examples/curl/storefront.sh"]), /"products":\[/))
test("TypeScript storefront example", () => assert.match(run("node", ["examples/typescript/storefront.mjs"]), EXPECT))
test("Python storefront example", { skip: !has("python3") }, () => assert.match(run("python3", ["examples/python/storefront.py"]), EXPECT))
test("Swift storefront example", { skip: !(has("swift") && process.env.RUN_SWIFT_EXAMPLES) }, () => assert.match(run("swift", ["examples/swift/Storefront.swift"]), EXPECT))

const KEY = process.env.SEDRA_API_KEY
const agentOpts = { skip: !KEY && "set SEDRA_API_KEY (read-only credential) and SEDRA_TENANT to run" }
test("cURL agent example", agentOpts, () => assert.match(run("bash", ["examples/curl/agent.sh"]), /"status":"success"/))
test("TypeScript agent example", agentOpts, () => assert.match(run("node", ["examples/typescript/agent.mjs"]), /acting as/))
test("Python agent example", agentOpts, () => assert.match(run("python3", ["examples/python/agent.py"]), /acting as/))
