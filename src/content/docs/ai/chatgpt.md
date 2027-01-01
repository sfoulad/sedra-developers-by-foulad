---
title: Connect ChatGPT to Sedra
description: Set up a private ChatGPT connection, check read access to one business and revoke it safely.
---

**Preview · private setup.** Use the hosted [Sedra MCP server](/ai/mcp/). This guide makes no claim of public directory approval. Sedra verified OAuth, business selection, tool discovery and read requests on one ChatGPT Pro account on 25 December 2026. That test did not cover writes, approvals, isolation, revocation or account deletion.

## Check access

You need to own the business in Sedra. [OpenAI’s custom server guide](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) documents setup on the web for Business admins and owners, and for Enterprise/Edu admins, owners and authorized members. A successful test on one account does not establish eligibility for other plans. If your workspace already provides Sedra, use that connection after checking its URL.

## Set up OAuth

1. On ChatGPT web, open **Plugins**, select **+** and choose **Add custom MCP server**. In the older interface, use **Settings → Apps → Create**.
2. Enter **Sedra** and `https://mcp.sedra.one`. Choose **OAuth**. Let ChatGPT identify or register itself. Leave manual client credentials blank. Never paste a Sedra key in chat.
3. Review the risk notice. If you accept, create the private plugin and inspect the discovered tools. Complete authorization when prompted.
4. On `mcp.sedra.one`, sign in as the owner. Check the requesting client and return address. If the identity is unverified, stop until you can confirm both. Deny any unexpected request.
5. Select one test business, **Read only**, the permissions needed for discovery and reports, and the shortest suitable expiry. Review any offer to replace an existing connection before choosing **Allow**. Return to ChatGPT and install the plugin if prompted.

## Verify without changing records

Start a new chat, type `@` and select Sedra. Ask the following.

> List the businesses available to this connection. Show this week’s sales for the authorized business by currency. Make no changes.

Compare the business and date range with Sedra. Stop and disconnect if a different business appears. Mention Sedra again when you need fresh data. ChatGPT may ask before calling a tool. A ChatGPT confirmation cannot approve a pending change in Sedra.

## Troubleshoot or disconnect

- **No creation option** — check the workspace and ask its administrator about custom MCP permissions.
- **Missing tools** — check the granted permissions and workspace restrictions. An authorized admin can refresh the tool list. Read-only access excludes changes.
- **Repeated sign-in** — use the original server URL. A connection created for `/mcp` has a different OAuth audience. Reauthorize if the grant expired.
- **Stop access** — in the Sedra app, open the business’s **AI & Integrations**, select this connection and disconnect it. Remove or disable the personal connection in ChatGPT as well. A new request for live data should require authorization. Existing chat history can still contain earlier results.

See [merchant guidance](/ai/merchant-guide/) for access levels and [OAuth troubleshooting](/ai/mcp/) for error handling.
