---
title: Status and limitations
description: What is available, what is a preview, and what is planned. Updated with every release.
---

| Area | Status |
| --- | --- |
| Storefront API (Medusa 2.23.1 subset and Sedra extensions) | <span class="status">Available</span> (development) |
| Merchant Agent API (41 capabilities) | <span class="status">Available</span> (development) |
| MCP server | <span class="status">Available</span> (development) |
| Sedra App API | <span class="status">Available</span>, first-party app only |
| Device API | <span class="status">Preview</span>, simulated, not tested on hardware |
| Payments | <span class="status">Sandbox only</span>. No live provider. |
| Outbound webhooks | <span class="status">Planned</span> |
| Foulad ID sign-in | <span class="status">Planned</span>. The module exists but is not connected. |
| Self-service credentials in the app | <span class="status">Planned</span> |
| Official SDKs (TypeScript, Swift, Python) | <span class="status">Not available</span>. Use plain HTTP or generate from OpenAPI. |
| ACP, UCP | <span class="status">Not implemented</span> |
| Arabic documentation | <span class="status">Planned</span>. The site layout is RTL-ready. |

## Environment

There is a single **development** environment at `api.sedra.one` with demo businesses. It is not a production service and has no uptime commitment. Data may be reset.

## Known limitations

- Customer accounts are shared across brands (one email, one account). Order history is per brand.
- Marketplace commission is calculated on line value before order-level discounts. Payouts are reported, not transferred.
- Backend rate limits are per server instance.
- Medusa's official Store schema is not strict about nullable fields, so generated clients may fail to decode some responses (see [Apple apps](/build/apple/)).
