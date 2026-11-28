#!/usr/bin/env node
// Checks every internal link and asset in dist/ resolves to a built file.
import fs from "node:fs"
import path from "node:path"
const DIST = "dist"
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
const files = new Set(walk(DIST).map((f) => "/" + path.relative(DIST, f)))
const exists = (u) => files.has(u) || files.has(u.replace(/\/$/, "") + "/index.html") || files.has(u + ".html")
const bad = []
for (const f of [...files].filter((f) => f.endsWith(".html"))) {
  const s = fs.readFileSync(DIST + f, "utf8")
  for (const m of s.matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)) {
    const u = m[1]
    if (!u.startsWith("/") || u.startsWith("//")) continue
    if (!exists(decodeURI(u))) bad.push(`${f} -> ${u}`)
  }
}
if (bad.length) { console.error(`${bad.length} broken links:\n` + [...new Set(bad)].join("\n")); process.exit(1) }
console.log(`links ok (${files.size} files)`)
