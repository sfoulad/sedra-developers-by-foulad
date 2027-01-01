---
title: Status and limitations
description: Check what you can use, what needs approval and which features are disabled.
---

**Available** means supported for the indicated audience, subject to access, plan and configuration. **Preview** means beta or limited evaluation. **Sandbox only** simulates a transaction. **Disabled** blocks use even where older schemas still describe it. **Planned** carries no release date. **Not implemented** means there is no public integration contract.

| Area | Status and limits |
| --- | --- |
| Storefront and Merchant Agent | Available to authorized clients. Check [operation requirements](/reference/operations/) and [business permissions](/start/authentication/). |
| Sedra App | Available to the first-party app only. |
| Sedra MCP | Available to authorized connections. [ChatGPT](/ai/chatgpt/) and [Claude](/ai/claude/) setup is private preview. Public directory listings are unconfirmed. |
| Online bookings and orders | Available when enabled. Shopper sign-in is required, even for free bookings. Guest checkout and shopper email/password or email-code authentication are disabled. |
| [Offline payments](/build/payments/) | Available when configured. An unpaid order is possible. Verify collection separately. |
| Online payment gateways | Sandbox only for integration testing. General live processing is planned. A provider appearing in a schema does not authorize a charge. |
| [Accounting](/help/accounting/) | Preview. New live merchant activation is disabled by default. Verify eligibility and actual setup status. |
| [Device API](/build/devices/) | Preview using simulated devices. |
| [Outbound merchant webhooks](/build/webhooks/) | Not implemented in the public API. Use bounded polling. |
| ACP and UCP | Not implemented. Use the documented Storefront API. |

Check the [changelog](/platform/changelog/) for dated changes. Historical entries describe earlier behavior. For client code use the [examples](/build/examples/) or generate a client from [OpenAPI](/reference/downloads/).
