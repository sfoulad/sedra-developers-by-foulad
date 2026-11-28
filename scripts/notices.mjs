#!/usr/bin/env node
// Writes public/THIRD-PARTY-NOTICES.txt and public/vendor/scalar/LICENSE.txt (licences of software shipped in the site).
import fs from "node:fs"
const PKGS = ["astro", "@astrojs/starlight", "@expressive-code/core", "pagefind", "starlight-llms-txt"]
const lic = (d) => { const f = fs.readdirSync(d, { withFileTypes: true }).find((x) => x.isFile() && /^licen[sc]e/i.test(x.name))?.name; return f ? fs.readFileSync(`${d}/${f}`, "utf8").trim() : null }
const parts = [
  "Third-party notices for developers.sedra.one",
  "Sedra is a product of Foulad. The site and its documentation are MIT-licensed (see the repository LICENSE).",
  "",
  "== @scalar/api-reference " + JSON.parse(fs.readFileSync("node_modules/@scalar/api-reference/package.json", "utf8")).version + " (self-hosted at /vendor/scalar/, unmodified) ==",
  fs.readFileSync("licenses/scalar-LICENSE.txt", "utf8").trim(),
  "",
  "== Storefront API description (/openapi/storefront.*) ==",
  "Derived, with Sedra corrections applied as overlays, from the Store API OpenAPI description of the Medusa commerce engine 2.23.1.",
  fs.readFileSync("licenses/medusa-LICENSE.txt", "utf8").trim(),
]
for (const p of PKGS) {
  const pj = JSON.parse(fs.readFileSync(`node_modules/${p}/package.json`, "utf8"))
  parts.push("", `== ${p} ${pj.version} (${pj.license}) ==`, lic(`node_modules/${p}`) ?? `${pj.license} licence; see https://www.npmjs.com/package/${p}`)
}
fs.mkdirSync("public/vendor/scalar", { recursive: true })
fs.writeFileSync("public/THIRD-PARTY-NOTICES.txt", parts.join("\n") + "\n")
fs.copyFileSync("licenses/scalar-LICENSE.txt", "public/vendor/scalar/LICENSE.txt")
console.log("notices written")
