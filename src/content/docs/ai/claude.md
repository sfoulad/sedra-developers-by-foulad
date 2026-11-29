---
title: Connect Claude to your business
description: Connect Claude (or another AI assistant) to your Sedra business in a few minutes, with no technical setup.
---

Sedra has no built-in AI and charges nothing for AI. You connect the assistant you already use, and it works through **Sedra MCP**: the same products, orders, website and reports you see in the Sedra app, with the same permissions and approvals.

## Connect Claude (web, desktop and mobile)

1. **In Claude**: open **Settings > Connectors > Add custom connector**, name it *Sedra* and enter `https://mcp.sedra.one/mcp`. Choose **Add**, then **Connect**.
2. **Sign in to Sedra** on the page that opens, with the same account you use in the Sedra app (Apple, Google, an email code, or your mobile number where available). If you signed in there recently, Sedra remembers you.
3. **Choose your business and what Claude may do**:
   - **Read only**: reports, products, orders and the website.
   - **Assistant**: it can also prepare drafts and changes. Publishing, price changes, refunds and payments still need your approval in the Sedra app.
   - Untick any permission you do not want to give, and choose how long the connection lasts.
4. Choose **Allow**. You return to Claude, connected. Ask, for example: *How is my business doing this month?*

Only business **owners** can connect an assistant. Claude only sees the business you chose and only the tools your permissions allow. You never copy a password, key or code.

Custom connectors are available on every Claude plan. Free accounts can add one custom connector. On Team and Enterprise plans an owner adds the connector, and each member then connects. See Anthropic's [custom connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).

### Alternative: a one-time connect code

In the Sedra app, **AI & Integrations > Connect an AI assistant** shows a code such as `SDR-7KQ2-M9XP` (single use, 10 minutes). On the Sedra page, open **Have a connect code from the Sedra app?** and enter it instead of signing in.

## Review, change or disconnect

In the Sedra app, **AI & Integrations** shows each connected assistant (how it was connected, which permissions it has, when it was last used), what it did, and approvals waiting for you. You can change its permissions (they apply to its next request) or **Disconnect** it: access stops immediately and the assistant cannot renew its sign-in.

## Other assistants

| Client | How to connect |
| --- | --- |
| Claude Code | `claude mcp add --transport http sedra https://mcp.sedra.one/mcp`, then `/mcp` and sign in to Sedra in the browser. |
| ChatGPT and other OAuth clients | Add `https://mcp.sedra.one/mcp` as a remote MCP server with OAuth, then sign in to Sedra and approve. |
| Automation and scripts | Use an AI assistant credential from **AI & Integrations > Credentials** as a Bearer header, read from an environment variable. |

## For developers: how authorization works

Sedra MCP is a remote MCP server over Streamable HTTP. It uses OAuth 2.1 with PKCE (S256), Client ID Metadata Documents and dynamic client registration, protected resource metadata (RFC 9728) and resource indicators (RFC 8707). Access tokens last one hour. Refresh tokens rotate and last 30 days. Revocation follows RFC 7009, and disconnecting in Sedra also ends the OAuth grant. Redirect addresses must use https, or a loopback address for native apps.

## Things to ask

- "What needs my attention today?"
- "Compare my sales with last month."
- "Which products are running out of stock?"
- "Find products with missing photos or Arabic descriptions and prepare fixes."
- "Redesign my homepage in a premium style and send me a preview."
- "How much cash did we receive this week, and how does it compare with bank transfers?"
- "Show unpaid orders and prepare payment records for the ones I confirm."

See [Sedra MCP for merchants](/ai/merchant-guide/) for what assistants can and cannot do.
