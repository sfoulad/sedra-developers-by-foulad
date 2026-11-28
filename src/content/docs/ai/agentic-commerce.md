---
title: Agentic commerce
description: Where Sedra stands on ACP, UCP and AI shopping agents, and the rules they must follow.
---

**Administration agents** run a business (MCP, Merchant Agent API). **Shopping agents** buy from a business on behalf of a shopper. Sedra keeps these strictly apart.

## Status (November 2026)

| Standard | Sedra status |
| --- | --- |
| MCP (administration) | **Available** at `mcp.sedra.one` |
| OpenAPI 3.1 | **Available** for every public API |
| OAuth 2.1 / PKCE | **Available** for MCP |
| ACP (Agentic Commerce Protocol, OpenAI and Stripe) | **Not implemented.** The spec is still versioned as beta, and its delegated-payment model needs a payment provider that supports it. None of the Bahrain providers in scope does yet. |
| UCP (Universal Commerce Protocol, Google, Shopify and others) | **Not implemented.** Sedra does not publish `/.well-known/ucp` until checkout, identity linking and payments can be honoured. |
| A2A (agent to agent) | Not implemented |

## Rules for shopping agents

- A shopping agent is a storefront. It uses the [Storefront API](/build/storefronts/) with the business's **publishable key**, and at most the shopper's own customer token.
- It must **never** receive a merchant credential (`sdr_int_`, `sdr_ai_`) or call the Merchant Agent API or MCP server. Customer-facing assistants never inherit merchant administration access.
- Checkout goes through the same cart and payment flow as any storefront. Payments are sandbox only today.

## How ACP or UCP will be added

As a separate adapter that maps protocol checkout sessions onto the existing cart and checkout workflows, uses only Storefront API data, and is enabled per business. The adapter will not have access to administration capabilities. It will be built when the specifications stabilise and a GCC payment provider supports delegated payments.
