// Server only. Node 22.22+ with type stripping. Print counts, never secrets or customer data.
type Page = { products: { id: string }[], count: number }
type Result = { ok: boolean, status: string, data?: Page, error?: { code: string } }
const { SEDRA_API_KEY: key, SEDRA_TENANT: tenant } = process.env
if (!key || !tenant) throw new Error("Set SEDRA_API_KEY and SEDRA_TENANT")
const api = process.env.SEDRA_API_URL ?? "https://api.sedra.one"
const ids = new Set<string>()
const limit = 50
let offset = 0
for (;;) {
  const response = await fetch(api + "/sedra/agent/invoke/catalog.products.search", {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(20_000),
    headers: { authorization: "Bearer " + key, "content-type": "application/json" },
    body: JSON.stringify({ tenant, input: { limit, offset } }),
  })
  const result: Result = await response.json()
  if (!response.ok || !result.ok || result.status !== "success" || !result.data) {
    throw new Error(result.error?.code ?? "Unexpected response " + response.status)
  }
  const { products, count } = result.data
  if (!Array.isArray(products) || !Number.isSafeInteger(count) || count < 0) throw new Error("Invalid page")
  if (!products.length) break
  const previous = ids.size
  for (const product of products) {
    if (!product.id) throw new Error("Missing product ID")
    ids.add(product.id)
  }
  if (ids.size === previous) throw new Error("Repeated page. Restart with a stable catalog.")
  offset += products.length
  if (offset >= count) break
}
console.log("Unique products:", ids.size)
export {}
