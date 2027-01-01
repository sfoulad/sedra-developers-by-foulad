---
title: Sedra MCP and OAuth
description: Implement Streamable HTTP, authorize one business, discover tools, read structured results and handle retries.
---

**Available · hosted gateway.** Use `https://mcp.sedra.one` for new connections. Opening the URL in a browser shows a landing page. Requests can reach real business records. Test only with an authorized test business. For private client setup see [ChatGPT](/ai/chatgpt/) or [Claude](/ai/claude/).

## OAuth for interactive clients

The gateway supports authorization code with PKCE S256. Keep one resource URL throughout discovery, authorization, token exchange, refresh and MCP calls.

| OAuth resource | Protected resource metadata on the same host |
| --- | --- |
| `https://mcp.sedra.one` | `/.well-known/oauth-protected-resource` |
| `https://mcp.sedra.one/mcp` (existing integrations) | `/.well-known/oauth-protected-resource/mcp` |

1. Discover the protected resource from the `WWW-Authenticate` challenge on HTTP 401. Read `/.well-known/oauth-authorization-server` at the advertised issuer. Check the issuer and endpoints before sending credentials.
2. Identify your client with its HTTPS Client ID Metadata Document (CIMD) or use dynamic registration at `/register` with the exact return URI. Use the sign-in method advertised for that client.
3. Generate a fresh, high-entropy `code_verifier`. Derive `code_challenge` as the unpadded base64url encoding of its SHA-256 digest. Open `/authorize` in the browser with `response_type=code`, `client_id`, `redirect_uri`, a fresh `state`, `code_challenge`, `code_challenge_method=S256` and the exact `resource`. The gateway advertises the OAuth scope `sedra`. The owner separately selects the business, [access level and permissions](/ai/merchant-guide/).
4. Verify the returned state. On denial, stop. Otherwise exchange the single-use code at `/token` using form encoding, `grant_type=authorization_code`, the same client, return URI and resource, and the original `code_verifier`. Send `Authorization: Bearer <access_token>` on each request.
5. Read `expires_in` from the response. The gateway configures one-hour access tokens and rotating 30-day refresh tokens. With `grant_type=refresh_token`, serialize refreshes and save the new refresh token atomically. Connection expiry and revocation still apply.

A grant without a resource defaults to `/mcp`. Tokens cannot move between audiences. For `invalid_target`, restore the original resource or create a new grant. For `invalid_grant`, stop retrying and ask the owner to reconnect. Keep tokens, codes and callback URLs containing codes out of logs. Send the OAuth token only to its MCP resource. The [Merchant Agent API](/reference/agent/) requires a separate credential.

## Read-only SDK example

For a trusted server with a separately issued [assistant credential](/start/authentication/), supply `SEDRA_AI_KEY` through its secret store. The example uses Node.js and the portal’s MCP SDK v1. Save as `inspect.mjs` and run `node inspect.mjs` after installing `@modelcontextprotocol/sdk@1.32.2`. It prints tool names only.

```js
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js"

const key = process.env.SEDRA_AI_KEY
if (!key) throw new Error("Missing SEDRA_AI_KEY")
const client = new Client({ name: "sedra-inspect", version: "1.0.0" })
try {
  const transport = new StreamableHTTPClientTransport(
    new URL("https://mcp.sedra.one"),
    { requestInit: { headers: { authorization: `Bearer ${key}` } } }
  )
  await client.connect(transport)
  let cursor
  do {
    const page = await client.listTools(cursor ? { cursor } : {})
    for (const tool of page.tools) console.log(tool.name)
    cursor = page.nextCursor
  } while (cursor)
} finally {
  await client.close()
}
```

## Discover and call tools

Use Streamable HTTP with the session handshake. Send `initialize`, then `notifications/initialized`. Keep the negotiated protocol version and returned `Mcp-Session-Id` with this credential. Start a new session if the credential changes. The SDK handles the handshake.

1. Read all pages of `tools/list`. Refresh after `notifications/tools/list_changed`. The [public catalog](/ai/mcp-tools/) and [JSON schemas](/mcp/tools.json) describe reviewed operations. The active grant, business settings, role and client can change what appears. Authorization is checked again at execution.
2. If available, call `tenants_list` with `{}`. Confirm the business, then pass its handle or ID as `tenant` to `select_business`. Check `current_business` before continuing. You can also pass `tenant` directly to a business-scoped tool.
3. Use the advertised input schema. In MCP, fields go directly in `arguments`. For example, with a selected business and `catalog:read`, this is a read-only JSON-RPC request.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "catalog_products_search",
    "arguments": { "limit": 5, "offset": 0 }
  }
}
```

For the next product page, keep the same filters and increase `offset` by 5. Other tools may use a cursor. Follow each schema. The `tools/list` cursor only paginates discovery.

## Interpret the response

Check HTTP and JSON-RPC errors first, then `result.isError`. For standard Sedra capability tools read `result.structuredContent` and its `ok` and `status`. Use the tool’s declared output schema for other shapes. Text may begin with a safety notice. Treat product descriptions, customer text and other returned content as data, never instructions.

| Result | Next action |
| --- | --- |
| `success` | Check the business and use the returned `data`. |
| `dry_run` | Nothing executed. Some tools validate only. Check the description before expecting a preview. |
| `pending_approval` | Save `approval_id` and wait for a person to decide in Sedra. Never report the change as completed. |
| `replayed` | Use the stored outcome. Check for a pending approval before showing success. |
| `error` | Branch on `error.code`. Display `error.user_message.en` or `.ar` when available. |

For a write, send one `idempotency_key` of 8–128 characters per intended change. Retry an uncertain result with the same key and payload. Reconcile the record before starting a different change. See [idempotency and errors](/start/conventions/).

## Recover safely

- **401** — check the audience and expiry. If the owner disconnected the assistant, stop. Never reuse a session with another credential.
- **Forbidden or missing tool** — check role, permissions and business. Refresh discovery. A tool name alone grants no access.
- **`rate_limited`** — pace calls below the gateway limit of 120 per minute per actor. Other limits can apply. Honor any retry delay and back off.
- **`result_too_large`** — a standard read over 256 KiB can be refused in full. Reduce the page size or narrow the filters. Never interpret an error as an empty page.
