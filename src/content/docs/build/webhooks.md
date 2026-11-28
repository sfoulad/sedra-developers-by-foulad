---
title: Webhooks and events
description: What Sedra sends and receives today, and what is planned. Nothing on this page is invented.
---

:::note[Outbound business webhooks are not available yet]
Sedra does **not** send webhooks to your servers today. There is no endpoint to register a webhook URL, and no event catalog for integrations yet. Poll the [Merchant Agent API](/reference/agent/) (for example `orders.list`) until webhooks ship.
:::

## What exists today

| Direction | What | Who it is for |
| --- | --- | --- |
| Inbound | Payment provider webhooks at `/hooks/payment/<provider>`, signature-verified (HMAC-SHA256 for the sandbox provider) | Payment providers only |
| Outbound | Apple push notifications to the Sedra app (APNs) | Signed-in Sedra app users |

### Push notifications sent to the Sedra app

These are the only notifications the platform sends. Each carries a `data.type` the app uses to open the right screen.

| When | Who is notified | `data` |
| --- | --- | --- |
| An order is placed | Business members (not vendors); marketplace vendors get their own share | `{ type: "order", order_id, tenant_id }` |
| An approval is requested | Members who can approve, for that business or vendor | `{ type: "approval", approval_id, tenant_id }` |
| A seller joins the waiting list | Platform administrators | `{ type: "application", application_id }` |
| A seller application is decided | The applicant | `{ type: "application", application_id }` |

These notifications come from Sedra's internal events. They are **not** a public subscription API.

## Planned

Signed outbound webhooks for integrations (order placed, fulfilment created, refund completed, stock low), with per-business endpoints, retries and a delivery log. Event names will be published with that contract. This page will document the contract when it is live; check the [changelog](/platform/changelog/).
