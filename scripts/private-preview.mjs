#!/usr/bin/env node
/**
 * Renders a PRIVATE contract (e.g. from sfoulad/sedra-internal-contracts) to .private/index.html for local
 * viewing only. .private/ is git-ignored, outside dist/, never deployed and never synced.
 *   npm run private:preview -- ../sedra-internal-contracts/contracts/app-admin.openapi.yaml
 */
import fs from "node:fs"
import path from "node:path"
import { load } from "js-yaml"

const file = process.argv[2]
if (!file) { console.error("usage: npm run private:preview -- <contract.yaml|json>"); process.exit(2) }
const doc = file.endsWith(".json") ? JSON.parse(fs.readFileSync(file, "utf8")) : load(fs.readFileSync(file, "utf8"))
if (doc.info?.["x-sedra-audience"] !== "internal") { console.error("Refusing: only contracts marked info.x-sedra-audience: internal are previewed here."); process.exit(1) }
fs.mkdirSync(".private", { recursive: true })
const scalar = fs.readFileSync("node_modules/@scalar/api-reference/dist/browser/standalone.js", "utf8")
const cfg = { content: doc, telemetry: false, mcp: { disabled: true }, agent: { disabled: true }, withDefaultFonts: false, persistAuth: false, hideClientButton: true, hideTestRequestButton: true }
fs.writeFileSync(".private/index.html", `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>PRIVATE · ${doc.info.title}</title>
<p style="font:600 13px system-ui;margin:0;padding:8px 16px;background:#000;color:#fff">PRIVATE contract · local preview only · do not publish</p>
<div id="app"></div><script>${scalar.replace(/<\/script/gi, "<\\/script")}</script>
<script>Scalar.createApiReference("#app", ${JSON.stringify(cfg).replace(/</g, "\\u003c")})</script>`)
console.log(`Wrote ${path.resolve(".private/index.html")} (local only)`)
