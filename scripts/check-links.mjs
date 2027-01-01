#!/usr/bin/env node
// Check built pages, relative links, same-site absolute URLs, assets and fragment targets.
import fs from "node:fs"
import path from "node:path"
const DIST = "dist"
const site = "https://developers.sedra.one"
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])
const files = new Set(walk(DIST).map((f) => "/" + path.relative(DIST, f)))
const pages = new Map([...files].filter(f => f.endsWith(".html")).map(f => [f, fs.readFileSync(DIST + f, "utf8")]))
const bad = new Set()
for (const [file, html] of pages) {
  const base = site + file.replace(/index\.html$/, "")
  // Starlight emits canonical/alternate metadata for the virtual /404/ route, served by 404.html.
  const markup = file === "/404.html" ? html.replace(/<link rel="(?:canonical|alternate)"[^>]*>/g, "") : html
  for (const [, href] of markup.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(href.replaceAll("&amp;", "&"), base)
    if (url.origin !== site) continue
    const name = decodeURI(url.pathname)
    const target = [name, name.replace(/\/$/, "") + "/index.html", name + ".html"].find(f => files.has(f))
    if (!target) bad.add(file + " -> " + href)
    else if (url.hash && pages.has(target)) {
      const id = decodeURIComponent(url.hash.slice(1))
      if (!pages.get(target).includes(' id="' + id + '"')) bad.add(file + " -> " + href)
    }
  }
}
if (bad.size) { console.error([...bad].join("\n")); process.exit(1) }
console.log("Internal links and fragments OK across " + pages.size + " pages and " + files.size + " files")
