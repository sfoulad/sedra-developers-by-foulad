---
title: Offline payments and online sandbox
description: Discover eligible checkout methods, test a session and reconcile payments without confusing orders with receipts.
---

## Which methods can I offer?

Read `GET /store/sedra/payment-providers` with the business's publishable key. Use the response for this store and the selected delivery option. A regional provider list cannot answer that question. If there are no eligible methods, pause checkout.

| Method | Status |
| --- | --- |
| Offline collection | **Available when enabled** for this business and delivery option. The merchant collects the money outside the online gateway. |
| Sedra sandbox | **Sandbox only**. Use `pp_sedra_sandbox` only when it appears in `payment_providers` with `mode: "sandbox"`. No real payment is taken. |
| Tap Payments, BENEFIT Payment Gateway, CrediMax | **Planned** for general live use. Provider configuration or a sandbox test does not establish permission to process live payments. |

## Offline checkout

1. Read `offline_methods` and filter by `applies_to` (`delivery`, `pickup`, `any`). Show the appropriate `name_en` or `name_ar` and instructions. Cash in store is for staff recording only.
2. Follow the [signed-in checkout flow](/build/storefronts/). For cash on delivery, if offered and selected, send this body to `POST /store/payment-collections/{id}/payment-sessions`. Use the collection ID, store key, customer token and checkout confirmation header.

```json
{ "provider_id": "pp_offline_sedra", "data": { "method": "cash_on_delivery" } }
```

3. If the method is no longer enabled or the delivery option changed, reload the options and ask the shopper to choose again. For a successful session, complete the cart and show the remaining balance and instructions.
4. Show the order as paid only after checking the recorded balance. A bank transfer instruction or a photo of a receipt is insufficient evidence on its own.

## Test an online session

Use an authorized test business and a synthetic cart. Complete the same sign-in and confirmation steps. When the Sedra sandbox is offered, send `{"provider_id":"pp_sedra_sandbox"}` instead of the offline body. Check the order after completion and keep results in sandbox reporting. Never send card data to Sedra or log secrets.

## Record and reconcile offline receipts

Use the [Merchant Agent API](/reference/agent/) with the correct business, permissions and scope.

| Operation | When to use it |
| --- | --- |
| `payments.offline_methods.get` | Review merchant settings. Only the storefront response determines what the customer sees. |
| `payments.records.list` | Read the ledger using `order_id` or `booking_id`. Check outstanding amounts before recording a payment. |
| `payments.record` | After receipt, send exactly one target, a positive amount within the remaining balance and a method. Include an external reference when available. |
| `payments.confirm` | After matching the record against a statement, till or terminal, confirm by `record_id`. The amount remains unchanged. |
| `payments.reverse` | Correct an entry recorded by mistake. Include its ID and a reason. The original stays in the ledger. |
| `payments.refund_record` | Record money already returned offline with a reason in `note`. For a gateway refund request use `orders.refund`. |

For `payments.record` and `payments.refund_record`, supply exactly one of `target`, `order_id` or `booking_id`. API client writes need at least the operator role. Standard assistant OAuth does not grant gateway refund access.

Writes require `orders:write` and an [idempotency key](/start/conventions/). Recording also needs the `payments.record` permission. A repeated reference or matching method and amount within ten minutes can trigger duplicate protection. Review the existing entry before trying again. An AI proposal needs an authorized person's approval in the Sedra app. Refresh the ledger after approval.

## Gateway accounts and reporting

Start with `GET /sedra/app/payment-providers` to read supported fields. Managers can list accounts at `GET /sedra/app/businesses/{tenant}/payments/accounts`. Only the owner should submit credentials through the app. Secrets are write-only. After credential rotation, verify the account again before enabling it. Never pass secrets through an assistant.

Managers can review `payments/summary`, `payments/transactions` and `payments/reconciliation` under the same business path. Investigate mismatches separately from provider downtime. Reconciliation reads do not settle money. Keep [merchant sales](/build/reports/), marketplace allocations and the business's Sedra subscription separate.
