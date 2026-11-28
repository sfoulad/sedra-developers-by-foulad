// Minimal OpenAPI Overlay 1.0 applier (targets: $.a.b['c'] paths; update = deep merge, arrays/primitives replaced; remove: true).
export function parsePath(target) {
  if (!target.startsWith("$")) throw new Error(`bad target ${target}`)
  const out = []
  const re = /\.([A-Za-z0-9_\-]+)|\['([^']+)'\]/g
  let m
  while ((m = re.exec(target.slice(1)))) out.push(m[1] ?? m[2])
  return out
}
const merge = (a, b) => {
  if (b === null || typeof b !== "object" || Array.isArray(b) || a === null || typeof a !== "object" || Array.isArray(a)) return structuredClone(b)
  const o = { ...a }
  for (const [k, v] of Object.entries(b)) o[k] = k in a ? merge(a[k], v) : structuredClone(v)
  return o
}
export function applyOverlay(doc, overlay) {
  let applied = 0, missed = []
  for (const a of overlay.actions) {
    const path = parsePath(a.target)
    let parent = doc
    for (const k of path.slice(0, -1)) parent = parent?.[k]
    const key = path[path.length - 1]
    if (!parent || !(key in parent)) { if (!a.optional) missed.push(a.target); continue }
    if (a.remove) delete parent[key]
    else parent[key] = merge(parent[key], a.update)
    applied++
  }
  return { applied, missed }
}
