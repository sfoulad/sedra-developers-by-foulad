// Storefront API with fetch (Node 22+, Deno, Bun or the browser). No SDK required.
const API = process.env.SEDRA_API_URL ?? "https://api.sedra.one"
const PK = process.env.SEDRA_PUBLISHABLE_KEY ?? "pk_ccc8aa9718ae70bac46d4c9172f8cb3a5e8faf0dc521c30248239725d12ca241" // public storefront key (Foulad Store)

async function store(path) {
  const r = await fetch(API + path, { headers: { "x-publishable-api-key": PK } })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
  return r.json()
}

const { tenant } = await store("/store/sedra/tenant")
const { products } = await store(`/store/products?limit=3&region_id=${tenant.region_id}&fields=id,title,handle,*variants.calculated_price`)
const money = new Intl.NumberFormat("en-BH", { style: "currency", currency: tenant.currency_code.toUpperCase() })
console.log(tenant.name)
for (const p of products) console.log(`- ${p.title}: ${money.format(p.variants[0].calculated_price.calculated_amount)}`)
