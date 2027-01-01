---
title: Connect Claude to Sedra
description: Add Sedra as a private remote connector in Claude or Claude Code, authorize one business and verify a report.
---

**Preview · private setup.** Use a custom connector. This guide describes the supported protocol and client settings. End-to-end acceptance in Claude and public directory approval are unconfirmed.

## Add the connector

[Anthropic’s connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) covers plan limits and current menus. Free accounts have one custom connector slot. Remote connections run through Anthropic’s cloud even when you use Claude Desktop.

1. On an individual account, open **Connectors → + Add → Add custom connector**. In Team or Enterprise, an owner first opens **Organization settings → Connectors → Add → Custom → Web**. Enterprise can delegate this permission. If Sedra is already listed, go straight to **Connect**.
2. Enter `https://mcp.sedra.one`, continue and check that the name is **Sedra**. Use **OAuth** with Claude’s OAuth client (CIMD) or automatic registration (DCR). Leave shared keys and extra headers empty.
3. Choose **Add**, then **Connect**. Each user signs in individually and must own the selected Sedra business. An organization role in Claude grants no rights in Sedra.
4. On `mcp.sedra.one`, verify the requesting app and return address. Sign in, select one test business, choose **Read only**, allow the permissions for discovery and reports, and set an expiry. Review the choices and allow access. If offered, a [one-time connect code](/ai/merchant-guide/) is an alternative.
5. In a new conversation, open **+ → Connectors**, enable Sedra and ask for a fresh report.

> Which business can you access? Show its sales for the last seven days, grouped by currency. Do not edit anything.

Verify the business and dates in Sedra. If the answer includes another business, stop and revoke access. When an assistant asks to perform a change, check what it proposes. Only an authorized person can approve a pending Sedra request in the app.

## Claude Code

In your project, use the [remote HTTP configuration](https://code.claude.com/docs/en/mcp).

```bash
claude mcp add --transport http sedra https://mcp.sedra.one
```

Run `/mcp` in Claude Code, choose Sedra and authorize in the browser. Test with the same read request. Keep keys out of shell history and project files.

## Common problems

- **URL already added** — find the existing entry under your connectors or ask the organization owner. Changing an existing `/mcp` connection to the root URL requires a new grant.
- **No response from Sedra** — enable the connector in this conversation, check the selected business and permissions, then reconnect if expired.
- **Cannot attach a file** — Anthropic documents file transfer limits for custom connectors. A tool’s appearance in the catalog does not guarantee Claude can transfer a file.
- **Stop access** — in the Sedra app, open the business’s **AI & Integrations** and disconnect the connection. In Claude, select the personal connector and use **… → Remove**. Organization-wide removal affects other users. For a local Claude Code entry, use `claude mcp remove sedra` in the same project. Verify that a fresh read requires authorization.

See [Sedra MCP](/ai/mcp/) for session handling and [merchant permissions](/ai/merchant-guide/) for approval rules.
