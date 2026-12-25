---
title: Sedra MCP
description: Connect an AI assistant to Sedra through the Model Context Protocol, with tested setups and honest client notes.
---

Sedra has no built-in AI and needs no AI vendor account. Merchants connect the assistant they already use through **Sedra MCP**. Each tool is a governed Sedra capability: the same scopes, roles, validation, approvals and audit log as the [Merchant Agent API](/reference/agent/).

| | |
| --- | --- |
| Endpoint | `https://mcp.sedra.one/mcp` (Streamable HTTP), [development environment](/platform/environments/) |
| Authorization | OAuth 2.1 (authorization code + PKCE S256, dynamic client registration, RFC 9728 metadata), or a Bearer `sdr_ai_` credential for clients that send headers |
| Tools | [Catalog](/ai/mcp-tools/) · [JSON with input schemas](/mcp/tools.json) |
| Rate limit | 120 tool calls per minute per identity |

## Before you connect

1. **Merchants**: in the Sedra app, **AI & Integrations > Connect an AI assistant** gives a one-time **connect code** (10 minutes). Enter it on Sedra's sign-in page when your assistant connects. No key is shown to anyone. See [Connect Claude](/ai/claude/).
2. **Developers**: a business owner can instead issue an **AI assistant credential** (`sdr_ai_…`) for clients that send headers. See [Authentication](/start/authentication/).
3. Your client sees **only the tools that connection can use**. A read-only connection gets read tools; team-management and platform tools are never listed for AI.
4. The server offers **resources** (`sedra://business`, `sedra://website/schema`, `sedra://capabilities`, `sedra://guide`) and **prompts** for common workflows (business check, weekly report, website redesign, catalogue clean-up, payments to collect).

## Client setup

### Tested

| Client | How it was verified |
| --- | --- |
| Official MCP TypeScript SDK (`@modelcontextprotocol/sdk`) | Automated contract tests list tools and call them over Streamable HTTP with a Bearer credential, and a separate test runs the full OAuth flow (dynamic registration, PKCE, consent, token). |

```js
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js"

const client = new Client({ name: "my-app", version: "1.0.0" })
await client.connect(new StreamableHTTPClientTransport(new URL("https://mcp.sedra.one/mcp"), {
  requestInit: { headers: { authorization: `Bearer ${process.env.SEDRA_AI_KEY}` } }, // from the environment, never hard-coded
}))
console.log((await client.listTools()).tools.map((t) => t.name))
```

### Supported by the client, not yet tested by Sedra

These clients document support for remote MCP servers with the authorization Sedra uses. We have not run them end to end; tell us if something does not work.

**Claude (claude.ai and Claude Desktop).** Add a custom connector with the URL `https://mcp.sedra.one/mcp`; Claude opens Sedra's authorization page, where you paste the credential once. Custom connectors are available on every Claude plan; Free accounts are limited to one custom connector, and on Team and Enterprise plans only owners (or admins with the right role) can add connectors, after which members connect individually. See Anthropic's [custom connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).

**Claude Code.** Use OAuth so the credential never touches your shell history:

```bash
claude mcp add --transport http sedra https://mcp.sedra.one/mcp
```

Then run `/mcp` inside Claude Code and complete the sign-in in the browser. If you need a header instead (for example in automation), reference an environment variable from a project `.mcp.json` rather than typing the key:

```json
{ "mcpServers": { "sedra": { "type": "http", "url": "https://mcp.sedra.one/mcp", "headers": { "Authorization": "Bearer ${SEDRA_AI_KEY}" } } } }
```

**ChatGPT.** Connected at `https://mcp.sedra.one` over OAuth and read-tested against a Sedra business on Sedra's own ChatGPT Pro account on 25 December 2026 (sign-in, client identity, business discovery and selection, capability discovery, business overview, website status, subscription and modules). The `/mcp` path remains supported. Writes, approvals through ChatGPT, isolation, removal and revocation, and account deletion are not yet verified. Availability depends on your ChatGPT plan and workspace settings. See [Connect ChatGPT](/ai/chatgpt/).

**Other clients.** Any client that supports Streamable HTTP and either OAuth 2.1 with PKCE or custom headers should work. We do not claim compatibility with clients we have not tested.

## A typical session

1. `tenants_list`: which businesses this credential can operate.
2. `select_business`: sets the default business for the session (`current_business` shows it).
3. Read freely. For changes, pass an `idempotency_key` and try `dry_run: true` first.
4. Sensitive tools (refunds, deletions, bulk price changes, vendor commission) return `pending_approval`; a person approves in the Sedra app.

## Guarantees

- No tools exist for SQL, shell, raw database access or arbitrary admin commands, and no tool controls hardware.
- Every call is authorized by scope and role and written to the audit log with redacted input.
- Results with merchant or customer text are flagged untrusted; the server tells the model not to follow instructions inside them.
- The published catalog is compared with the live `tools/list` in CI (names, input schemas, annotations, approval notes, per-credential availability).

## Unattended use

:::caution
Consumer AI subscriptions are meant for interactive use, not unlimited unattended automation. For scheduled or long-running agents, use an API plan from your AI provider or a runtime you control, give that agent its own credential with the smallest role that works, and rely on approvals for sensitive actions.
:::
