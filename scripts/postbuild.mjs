#!/usr/bin/env node
// Writes dist/_headers with a strict CSP. Inline scripts emitted by Astro/Starlight are allowed by SHA-256 hash only.
import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"

const DIST = "dist"
const hashes = new Set()
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
const html = walk(DIST).filter((f) => f.endsWith(".html"))
for (const f of html) {
  const s = fs.readFileSync(f, "utf8")
  for (const m of s.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) if (m[1].trim()) hashes.add(`'sha256-${crypto.createHash("sha256").update(m[1]).digest("base64")}'`)
}
const API = "https://api.sedra.one"
const csp = [
  "default-src 'self'",
  `script-src 'self' 'wasm-unsafe-eval' ${[...hashes].sort().join(" ")}`,
  "style-src 'self' 'unsafe-inline' https://fonts.bunny.net",
  "font-src 'self' https://fonts.bunny.net data:",
  "img-src 'self' data: https://media.sedra.one",
  `connect-src 'self' ${API}`,
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ")
const common = [
  `  Content-Security-Policy: ${csp}`,
  "  Strict-Transport-Security: max-age=31536000; includeSubDomains",
  "  X-Content-Type-Options: nosniff",
  "  Referrer-Policy: strict-origin-when-cross-origin",
  "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "  Cross-Origin-Opener-Policy: same-origin",
  "  X-Frame-Options: DENY",
].join("\n")
const headers = `/*
${common}

/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/vendor/*
  Cache-Control: public, max-age=86400

/openapi/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300

/mcp/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300

/version.json
  Cache-Control: no-store

/llms*.txt
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300
`
fs.writeFileSync(path.join(DIST, "_headers"), headers)
// Release identity, used by CI to verify that production serves this exact build.
import { execSync } from "node:child_process"
const commit = process.env.GITHUB_SHA || (() => { try { return execSync("git rev-parse HEAD").toString().trim() } catch { return "local" } })()
fs.writeFileSync(path.join(DIST, "version.json"), JSON.stringify({ commit, built_at: new Date().toISOString() }) + "\n")
// Preview deployments must never be indexed.
fs.writeFileSync(path.join(DIST, "robots-preview.txt"), "User-agent: *\nDisallow: /\n")
console.log(`postbuild: ${html.length} pages, ${hashes.size} inline script hashes, _headers written`)
