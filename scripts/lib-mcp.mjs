import policy from "./mcp-policy.json" with { type: "json" }

// Reviewed public subset. The REST extensions omit conditional approval and whether a dry run has a preview.
// Review these lists with each sync. Keep client-specific and non-public operations out of this file.
const matches = (name, verbs) => new RegExp("(^|[._])(" + verbs + ")([._]|$)").test(name)
function annotations(name, title, action, approval) {
  const read = action === "read"
  const idempotent = !name.startsWith("payments.") && matches(name, "set|update|upsert|delete|remove|unpublish|publish|republish|rollback|discard|replace|configure|assign|accept|ready|start|check_in|no_show|mark_delivered|set_status|reschedule|cancel|cancel_request")
  const destructive = action === "sensitive" || approval || matches(name, "delete|remove|cancel|refund|reverse|void|unpublish|revoke|rollback|discard|deactivate|disable|archive|withdraw|leave|suspend|levels[._]set|bulk[._]set|bulk[._]update|set[._]status|reschedule|no[._]show|publish|moderate")
  return { title, readOnlyHint: read, destructiveHint: !read && destructive, idempotentHint: read || idempotent, openWorldHint: matches(name, "import_url|import_attachment|fetch_url|web_") }
}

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
    annotations: { title: "Select business context", destructiveHint: false, readOnlyHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "current_business", title: "Show selected business", action: "session",
    description: "Returns the business currently selected for this session, if any.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { title: "Show selected business", destructiveHint: false, idempotentHint: true, readOnlyHint: true, openWorldHint: false },
  },
]

export function mcpToolFromOperation(o) {
  const body = o.requestBody?.content?.["application/json"]?.schema ?? {}
  const input = body.properties?.input ?? { type: "object", properties: {} }
  const action = o["x-sedra-action"]
  const preview = policy.previews.includes(o.operationId)
  const conditional = policy.conditional.includes(o.operationId)
  const disabled = policy.denied.includes(o.operationId)
  const properties = { ...(input.properties ?? {}) }
  const required = [...(input.required ?? [])]
  if (o["x-sedra-tenant-scoped"]) properties.tenant = GATEWAY_FIELDS.tenant
  if (action !== "read") {
    properties.idempotency_key = GATEWAY_FIELDS.idempotency_key
    properties.dry_run = preview ? GATEWAY_FIELDS.dry_run : { type: "boolean", description: "Validate only: nothing is executed and no preview is returned." }
    required.push("idempotency_key")
  }
  if (o["x-sedra-requires-approval"]) properties.reason = GATEWAY_FIELDS.reason
  return {
    name: o["x-sedra-mcp-tool"],
    title: o.summary,
    action,
    description: [o.description.replace(/\s*Supports dry_run\.?/g, ""), disabled && "Disabled for assistants.", conditional && "May require human approval.", o["x-sedra-requires-approval"] && "Requires human approval.", action !== "read" && !preview && "Dry run validates only."].filter(Boolean).join(" "),
    dry_run_preview: preview,
    conditional_approval: conditional,
    disabled_for_assistants: disabled,
    oauth_restricted: disabled || o["x-sedra-min-role"] === "owner" || o["x-sedra-scope"] === "payments:sensitive",
    machine_min_role: action !== "read" && o["x-sedra-min-role"] === "viewer" ? "operator" : o["x-sedra-min-role"],
    inputSchema: { type: "object", properties, ...(required.length ? { required: [...new Set(required)] } : {}), additionalProperties: false },
    annotations: annotations(o["x-sedra-capability"], o.summary, action, conditional || o["x-sedra-requires-approval"]),
  }
}
