---
title: Shopping and merchant assistants
description: Keep storefront requests separate from business administration and check protocol availability.
---

## Choose the correct API

| Assistant | Allowed access |
| --- | --- |
| Shopping on behalf of a customer | [Storefront API](/build/storefronts/) with the store’s publishable key and, where required, the shopper’s own [customer token](/build/customer-accounts/). |
| Managing a business | [Sedra MCP](/ai/mcp/) with an authorized merchant connection, or a trusted server calling the [Merchant Agent API](/reference/agent/) with a scoped credential. |

Keep these sessions separate. At checkout, verify the shopper is signed in and ask for explicit confirmation of the current total. Ask again if the price changes. Never pass a merchant credential, assistant access token or merchant tool to a shopping assistant. If a shopper asks to cancel an order, follow the customer flow supported by the storefront. When that flow is unavailable, refer the request to the merchant.

## Protocol status

- **Available** — public [OpenAPI 3.1 contracts](/reference/downloads/) and the hosted MCP gateway with OAuth and PKCE for merchants.
- **Sandbox only** — the documented [online payment examples](/build/payments/). A simulated result does not settle a sale. Recording an [offline payment](/help/orders/) requires independent evidence of receipt.
- **Not implemented** — Agentic Commerce Protocol (ACP), Universal Commerce Protocol (UCP) and Agent2Agent (A2A). Do not advertise delegated shopping or payment support through these standards.

Check [status and limitations](/platform/status/) before enabling customer-facing features.
