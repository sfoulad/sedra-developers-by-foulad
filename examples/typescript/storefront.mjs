// Storefront API with fetch (Node 22+). No SDK required.
const API = process.env.SEDRA_API_URL ?? "https://api.sedra.one"
const PK = process.env.SEDRA_PUBLISHABLE_KEY ?? "pk_ccc8aa9718ae70bac46d4c9172f8cb3a5e8faf0dc521c30248239725d12ca241" // public storefront key

async function store(path) {
  const r = await fetch(API + path, { headers: { "x-publishable-api-key": PK } })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
  return r.json()
}

const { tenant } = await store("/store/sedra/tenant")
if (!tenant.region_id) throw new Error("Missing pricing region")
const { products } = await store(`/store/products?limit=3&region_id=${tenant.region_id}&fields=id,title,handle,*variants.calculated_price`)
const money = new Intl.NumberFormat("en-BH", { style: "currency", currency: tenant.currency_code.toUpperCase() })
console.log(tenant.name)
for (const p of products) {
  const amount = p.variants?.[0]?.calculated_price?.calculated_amount
  console.log(`- ${p.title}: ${Number.isFinite(amount) ? money.format(amount) : "Price unavailable"}`)
}
