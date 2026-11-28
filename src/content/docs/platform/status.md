---
title: Status and limitations
description: What is available, what is a preview, and what is planned. Updated with every release.
---

| Area | Status |
| --- | --- |
| Storefront API | <span class="status">Available</span> (development) |
| Merchant Agent API (41 capabilities) | <span class="status">Available</span> (development) |
| MCP server | <span class="status">Available</span> (development) |
| Sedra App API | <span class="status">Available</span>, first-party app only |
| Bookings and reservations | <span class="status">Available</span> (development; online payments sandbox only) |
| Device API | <span class="status">Preview</span>, simulated, not tested on hardware |
| Payments | <span class="status">Sandbox only</span>. No live provider. |
| Outbound webhooks | <span class="status">Planned</span> |
| Single sign-on across products | <span class="status">Not planned now</span>. Authentication is designed so it can be added later. |
| Self-service credentials in the app | <span class="status">Planned</span> |
| Official SDKs (TypeScript, Swift, Python) | <span class="status">Not available</span>. Use plain HTTP or generate from OpenAPI. |
| ACP, UCP | <span class="status">Not implemented</span> |
| Arabic documentation | <span class="status">Planned</span>. The site layout is RTL-ready. |

## Environment

There is a single **development** environment with demo businesses. It is not a production service and has no uptime commitment. Data may be reset. See [Environments](/platform/environments/).

## Known limitations

- Customer accounts are shared across brands (one email, one account). Order history is per brand.
- Marketplace commission is calculated on line value before order-level discounts. Payouts are reported, not transferred.
- Backend rate limits are per server instance.
- Generated Swift clients need the fractional-seconds date setting (see [Apple apps](/build/apple/)).
- Everything runs in the [development environment](/platform/environments/); Sedra is not commercially available yet.
