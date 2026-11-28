// Merchant Agent API (server-side only). SEDRA_API_KEY=sdr_int_… SEDRA_TENANT=midad-store node agent.mjs
import { randomUUID } from "node:crypto"
const API = process.env.SEDRA_API_URL ?? "https://api.sedra.one"
const KEY = process.env.SEDRA_API_KEY
const TENANT = process.env.SEDRA_TENANT
if (!KEY || !TENANT) throw new Error("Set SEDRA_API_KEY and SEDRA_TENANT")

async function invoke(capability, body = {}) {
  const r = await fetch(`${API}/foulad/agent/invoke/${capability}`, {
    method: "POST",
    headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  })
  const json = await r.json()
  if (!json.ok) throw new Error(`${json.error.code}: ${json.error.message}`)
  return json
}

const me = await invoke("platform.whoami")
console.log("acting as", me.data.name ?? me.data.actor_id)
const found = await invoke("catalog.products.search", { tenant: TENANT, input: { limit: 3 } })
for (const p of found.data.products) console.log("-", p.title)

// Writes need an idempotency key. dry_run previews without changing anything.
// await invoke("catalog.products.update", { tenant: TENANT, idempotency_key: randomUUID(), dry_run: true, input: { id: "prod_…", title: "New title" } })
void randomUUID
