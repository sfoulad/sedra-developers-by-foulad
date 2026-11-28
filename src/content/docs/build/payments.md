---
title: Payments (sandbox)
description: How payments work on Sedra today, how a business connects its own gateway, and which regional providers are planned.
---

:::caution[Sandbox only]
The development environment only has the **Sedra sandbox** payment provider. No card data is collected and no real money moves. No live payment gateway is connected yet.
:::

## Providers

| Provider | Status |
| --- | --- |
| Sedra sandbox (`pp_sedra_sandbox`) | **Available** in development: success, decline, pending with signed webhook, capture, partial refunds with over-refund protection, cancellation |
| Tap Payments | **Planned.** Credentials can be stored; payments cannot be processed yet. |
| BENEFIT Payment Gateway | **Planned.** Credentials can be stored; payments cannot be processed yet. |
| CrediMax | **Planned.** Credentials can be stored; payments cannot be processed yet. |

Each business receives its customers' money through **its own** gateway account. Sedra does not hold merchant funds, and no gateway is assumed to support split payments: marketplace payouts are reported, not split. Sedra never stores card data; hosted payment pages and tokens stay with the provider. Live processing is not authorized yet.

## Connecting a gateway (Sedra App API)

`GET /sedra/app/payment-providers` describes every gateway with its form: field keys, localized labels, which fields are secret, and validation patterns. Render the form from it instead of hard-coding fields.

| Step | Endpoint | Role |
| --- | --- | --- |
| List accounts | `GET /sedra/app/businesses/{tenant}/payments/accounts` | Manager |
| Connect | `POST …/payments/accounts` `{ "provider": "tap", "mode": "sandbox", "config": { … } }` | Owner |
| Change or rotate credentials | `POST …/payments/accounts/{id}` | Owner |
| Check credentials | `POST …/payments/accounts/{id}/verify` | Owner |
| Offer at checkout | `POST …/payments/accounts/{id}/enable`, `/disable` | Owner |
| Delete credentials | `POST …/payments/accounts/{id}/remove` | Owner |
| History | `GET …/payments/accounts/{id}/events` | Owner |

Credentials are **write-only**. They are encrypted before storage with a key that is not kept in the database, and no API, MCP tool or app response returns them. An account shows only which secret fields are set and a short fingerprint, so an owner can tell which key is stored. Only `sandbox` accounts are accepted today (`403`, `details.reason: "live_payments_not_authorized"`), and sandbox accounts refuse live credentials (`400`, `live_credential_in_sandbox`). For a planned gateway, `verify` returns `verified: false` with `reason: "integration_not_available"`, and `enable` is refused.

AI assistants can read account status (`payments_accounts_list`) but can never connect gateways or handle credentials.

## Payments received

`GET …/payments/summary` and `GET …/payments/transactions` (managers) report the customer payments a business received through its orders and bookings: authorized, captured, refunded and net, as exact decimal strings. This is the business's money; it is never counted as Sedra revenue. The `payments_summary` tool returns the same summary.

## Sedra subscription (sandbox)

`GET /sedra/app/businesses/{tenant}/billing` (managers) shows the business's Sedra plan, price, status and issued invoices. It is separate from customer payments. Platform billing runs in sandbox: invoices are generated for testing and nothing is charged. The `billing_get` tool returns the same view.

## Using the sandbox in checkout

Ask which providers the business offers with `GET /store/sedra/payment-providers` (not the region-wide list: several businesses can share a region).

```bash
# after creating a cart with items, address and a shipping method:
curl -X POST https://api.sedra.one/store/payment-collections \
  -H "x-publishable-api-key: $PK" -H "content-type: application/json" \
  -d '{"cart_id":"'$CART_ID'"}'

curl -X POST https://api.sedra.one/store/payment-collections/$PAYCOL_ID/payment-sessions \
  -H "x-publishable-api-key: $PK" -H "content-type: application/json" \
  -d '{"provider_id":"pp_sedra_sandbox"}'

curl -X POST https://api.sedra.one/store/carts/$CART_ID/complete -H "x-publishable-api-key: $PK"
```

## Who can move money

- **Shoppers** pay through checkout.
- **Refunds** requested by an integration or AI (`orders.refund`) never execute directly. They create an **approval request**; a person approves it in the Sedra app, then Sedra runs the refund.
- **Marketplace payouts** are calculated and reported (`marketplace.payouts.summary`). Sedra does not transfer money to vendors.

## Currency

BHD is the default currency, with three decimal places. The Bahrain region applies 10% VAT.
