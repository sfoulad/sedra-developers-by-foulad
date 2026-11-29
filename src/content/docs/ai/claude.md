---
title: Connect Claude to your business
description: Connect Claude (or another AI assistant) to your Sedra business in a few minutes, with no technical setup.
---

Sedra has no built-in AI and charges nothing for AI. You connect the assistant you already use, and it works through **Sedra MCP**: the same products, orders, website and reports you see in the Sedra app, with the same permissions and approvals.

## Connect Claude (web, desktop and mobile)

1. **In the Sedra app**: open your business, go to **AI & Integrations** and choose **Connect an AI assistant**.
   - Choose what it may do:
     - **Read only**: reports, products, orders and the website.
     - **Assistant**: it can also prepare drafts and changes. Publishing, price changes, refunds and payments still need your approval.
   - The app shows a **connect code** such as `SDR-7KQ2-M9XP`. It works once and expires after 10 minutes.
2. **In Claude**: open **Settings > Connectors > Add custom connector**. Name it *Sedra* and use the URL `https://mcp.sedra.one/mcp`.
3. Choose **Connect**. A Sedra page opens. Enter the code and choose **Connect**.
4. Ask Claude something, for example: *How is my business doing this month?*

Claude only sees the business you connected and only the tools your chosen access allows. You never copy or paste a password or key.

Custom connectors are available on every Claude plan. Free accounts can add one custom connector. On Team and Enterprise plans an owner adds the connector, and each member then connects. See Anthropic's [custom connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).

## Review or disconnect

In **AI & Integrations** you can see:

- connected assistants, with when each was last used;
- what they did (the activity history);
- approvals waiting for you.

**Disconnect** stops access immediately.

## Other assistants

| Client | How to connect |
| --- | --- |
| Claude Code | `claude mcp add --transport http sedra https://mcp.sedra.one/mcp`, then `/mcp` to sign in with your connect code. |
| ChatGPT and other OAuth clients | Add `https://mcp.sedra.one/mcp` as a remote MCP server with OAuth. The Sedra page asks for your connect code. |
| Automation and scripts | Use an AI assistant credential from **AI & Integrations > Credentials** as a Bearer header, read from an environment variable. |

## Things to ask

- "What needs my attention today?"
- "Compare my sales with last month."
- "Which products are running out of stock?"
- "Find products with missing photos or Arabic descriptions and prepare fixes."
- "Redesign my homepage in a premium style and send me a preview."
- "How much cash did we receive this week, and how does it compare with bank transfers?"
- "Show unpaid orders and prepare payment records for the ones I confirm."

See [Sedra MCP for merchants](/ai/merchant-guide/) for what assistants can and cannot do.
