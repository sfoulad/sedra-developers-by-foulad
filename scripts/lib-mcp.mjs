// How Sedra MCP exposes a capability (mirrors the gateway's mapping; verified by tests/contracts/mcp.test.mjs).
const GATEWAY_FIELDS = {
  tenant: { type: "string", description: "Business handle (e.g. my-store) or id (ten_...). Optional if a business was chosen with select_business." },
  idempotency_key: { type: "string", minLength: 8, maxLength: 128, description: "Required for writes. A unique key per intended change; retrying with the same key never repeats the change." },
  dry_run: { type: "boolean", description: "Preview the change without applying it." },
  reason: { type: "string", maxLength: 500, description: "Why this sensitive change is requested (shown to the human approver)." },
}

export const GATEWAY_TOOLS = [
  {
    name: "select_business", title: "Select business context", action: "session",
    description: "Sets the default business (tenant) for this session so later tools can omit the `tenant` argument. Use tenants_list to see which businesses you may operate.",
    inputSchema: { type: "object", properties: { tenant: { type: "string", description: "Business handle or id" } }, required: ["tenant"], additionalProperties: false },
    annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "current_business", title: "Show selected business", action: "session",
    description: "Returns the business currently selected for this session, if any.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
]

export function mcpToolFromOperation(o) {
  const body = o.requestBody?.content?.["application/json"]?.schema ?? {}
  const input = body.properties?.input ?? { type: "object", properties: {} }
  const action = o["x-sedra-action"]
  const properties = { ...(input.properties ?? {}) }
  const required = [...(input.required ?? [])]
  if (o["x-sedra-tenant-scoped"]) properties.tenant = GATEWAY_FIELDS.tenant
  if (action !== "read") {
    properties.idempotency_key = GATEWAY_FIELDS.idempotency_key
    properties.dry_run = GATEWAY_FIELDS.dry_run
    required.push("idempotency_key")
  }
  if (o["x-sedra-requires-approval"]) properties.reason = GATEWAY_FIELDS.reason
  return {
    name: o["x-sedra-mcp-tool"],
    title: o.summary,
    action,
    description: o.description,
    inputSchema: { type: "object", properties, ...(required.length ? { required: [...new Set(required)] } : {}), additionalProperties: false },
    annotations: { title: o.summary, readOnlyHint: action === "read", destructiveHint: action === "sensitive", idempotentHint: action !== "read", openWorldHint: false },
  }
}
