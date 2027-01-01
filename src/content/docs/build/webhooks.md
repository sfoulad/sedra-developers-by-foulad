---
title: Webhooks and events
description: Poll orders safely, handle updates and distinguish app notifications from integration events.
---

**Outbound merchant webhooks · Not implemented in the public API.** The published contracts contain no subscription endpoint, event catalogue, signature scheme or delivery guarantee. Do not register a callback using payment provider settings. Provider callbacks are reserved for payment processing.

## Read orders from your server

Use a server credential with `orders:read`, at least the viewer role and access to the selected business. Start with an authorized sandbox business. Set `SEDRA_TENANT` to its handle or ID and load `SEDRA_API_KEY` from your secret store. This Bash request uses cURL and jq.

```bash
set -euo pipefail
: "${SEDRA_TENANT:?}" "${SEDRA_API_KEY:?}"
jq -n --arg tenant "$SEDRA_TENANT" \
  '{tenant:$tenant,input:{environment:"sandbox",limit:20,offset:0}}' |
  curl --fail-with-body -sS https://api.sedra.one/sedra/agent/invoke/orders.list \
    -H "Authorization: Bearer $SEDRA_API_KEY" \
    -H 'Content-Type: application/json' --data-binary @- |
  jq -e 'if .ok then .data | {count, ids: [.orders[].id]} else error(.error.code) end'
```

An empty `ids` array can mean the business has no matching sandbox orders. In a real integration, keep business and environment separate. Omission of `environment` can mix sandbox and production rows.

1. Bound each scan with UTC timestamps `from` (inclusive) and `to` (exclusive). These filter **creation time**. Pick the end time once per scan.
2. Read `data.orders` newest first. Increase `offset` by the number returned. Stop on an empty page or when you reach `data.count`. The maximum `limit` is 100.
3. Save each order by business and order ID. Advance your checkpoint only after all pages succeed. Overlap the next interval slightly and deduplicate. Offset pages can shift.
4. Recheck outstanding orders with `orders.get` using `input.id`. Older orders can be paid or fulfilled after their creation window. Avoid filtering a full scan by `payment_status` or `fulfillment_status` because these filters examine at most 500 candidates.
5. On a timeout, `429` or transient server error, retry the same read with bounded backoff and jitter. Respect `Retry-After` if present. Resolve `401` or `403` before continuing.

This gives a current view. Intermediate changes between reads can be missed. See [pagination](/start/pagination/) and the [Merchant Agent API](/reference/agent/).

## Sedra app notifications

With the signed-in person's app session, read `GET /sedra/app/notifications`. Use `unread=1` for unread items and pass `next_cursor` as `cursor` for the following page. Use `POST /sedra/app/notifications/read` with `ids` after the person reads the messages. Apple push delivery depends on device registration and preferences. Neither the inbox nor a push message authorizes an order or a payment.

See the [changelog](/platform/changelog/) for changes to the public contracts.
