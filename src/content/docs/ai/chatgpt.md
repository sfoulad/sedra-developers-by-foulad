---
title: Connect ChatGPT to your business
description: Connect ChatGPT to your Sedra business over MCP. What was tested, how to connect, what the consent page shows, how to disconnect, and the limits.
---

ChatGPT connects to Sedra through **Sedra MCP** with OAuth. It sees the same business data and is held to the same permissions and approvals as any other assistant. Sedra has no built-in AI and charges nothing for AI; you use your own ChatGPT account.

## Verification status

ChatGPT has been connected to a Sedra business at `https://mcp.sedra.one` and tested live, read-only, on Sedra's own ChatGPT Pro account on 25 December 2026.

| Verified | Not yet verified |
| --- | --- |
| OAuth sign-in from ChatGPT to `https://mcp.sedra.one` | Write operations through ChatGPT |
| ChatGPT recognised as a client | Approval flows through ChatGPT |
| Business discovery and selection | Cross-tenant isolation through ChatGPT |
| Capability discovery | Removal of the connection in ChatGPT and revocation in Sedra: to be verified in a later test |
| Business overview | Account deletion |
| Website status | Any security acceptance |
| Subscription and module availability | Public directory approval |

On the tested business, Sedra reported 341 registered capabilities, of which 302 were usable for ChatGPT (61 of those only with human approval) and 39 were unavailable. 304 MCP tools were exposed. ChatGPT was recognised as an API client with manager access and without platform administrator access. These numbers describe one business at one time; yours depend on your plan, modules and role.

The consent page showed **Unverified app published at chatgpt.com** during the test. Sedra is investigating legitimate client verification; no date is promised, and the warning remains for clients that are genuinely unverified.

Do not rely on anything in the right-hand column until it moves to the left.

## Before you connect

- You are an owner of the business in Sedra.
- ChatGPT availability is set by OpenAI. At the time of writing (2026-12-25) OpenAI's help pages say custom MCP server connections are available to ChatGPT Business and Enterprise/Edu workspaces on the web, and do not mention Free, Plus or Pro. The connection was tested on Sedra's own ChatGPT Pro account on 25 December 2026. That is one successful test, not a guarantee for every Pro account, and availability can vary by plan and workspace settings. Check OpenAI's [help page](https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-apps-in-chatgpt) first; it changes often.
- Custom MCP servers are web-only in ChatGPT, per OpenAI.

## Connect

1. In ChatGPT on the web, open **Plugins**, choose the plus button, then **Add custom MCP server**. (OpenAI's older path was Settings, Apps, Create.)
2. Name it *Sedra* and set the Server URL to `https://mcp.sedra.one`. This is the URL used in the successful test. The `/mcp` path remains supported and both paths work.
3. Set authentication to **OAuth** and leave client ID and secret empty. ChatGPT registers itself with Sedra. Sedra supports PKCE (S256) and dynamic client registration.
4. Read OpenAI's risk warning, acknowledge it and create the plugin.
5. Sign in to Sedra on the page that opens, then review the consent page and choose **Allow**.
6. Ask something read-only, for example *Which businesses can you see?* or *How is my business doing?*

ChatGPT never receives a Sedra password or key, only an OAuth token.

## The consent page

| Part | Meaning |
| --- | --- |
| Unverified app published at chatgpt.com (observed text) | Sedra read the client's published identity but does not yet list it as verified. This label does not change what the connection can do. Check the host and return address; choose Deny if anything looks wrong. |
| Business | Only businesses you own. One connection serves one business. |
| Read only | Look things up: reports, products, orders, the website. Nothing can be changed. |
| Assistant | Also prepare drafts and changes. Publishing, prices, refunds and payments still need your approval. |
| Permissions | Untick anything you do not want to allow. |
| Expiry | 30, 90 or 180 days, or one year. |

Write operations through ChatGPT are not yet verified. Choose **Read only** until they are.

## What ChatGPT can and cannot do

Tested: identify itself, list and select the business, discover capabilities, read the business overview, website status, subscription and modules.

By design, and enforced by Sedra rather than by ChatGPT:

- It sees only the business you granted, and only the tools your access level and plan allow (not yet tested through ChatGPT).
- It has no tool for SQL, shell or arbitrary administration, and never has platform administrator power.
- Money, publishing, bulk price changes, deletions and cancellations become **proposals**. A person approves them in the Sedra app. ChatGPT cannot approve anything, and the approval flow through ChatGPT is not yet tested.
- Text from your customers or products is marked untrusted, and the assistant is told not to follow instructions inside it.

ChatGPT also asks for its own confirmation before write actions. That is ChatGPT's control, not a Sedra approval, and it does not replace one.

## Disconnect

In the Sedra app, open your business, go to **AI & Integrations**, find the ChatGPT connection and choose **Disconnect**. Access is designed to stop at the next call. Also remove the plugin in ChatGPT; OpenAI's pages do not describe that step, so follow OpenAI's current instructions. Removal of the connection in ChatGPT and revocation in Sedra: to be verified in a later test.

## Known limits

- Unverified-app label; no directory approval.
- Plan: OpenAI's pages name Business and Enterprise/Edu. Tested on Sedra's own ChatGPT Pro account on 25 December 2026; availability can vary by plan and workspace settings.
- Web only; one business per connection.
- 120 tool calls per minute per connection.
- For unattended automation use the [Agent API](/reference/agent/) or an assistant credential, not a consumer ChatGPT session.

See also [Sedra MCP](/ai/mcp/) and [Sedra MCP for merchants](/ai/merchant-guide/).
