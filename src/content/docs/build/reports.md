---
title: Sales reports
description: A business's sales, transactions and marketplace channel reports in the Sedra App API, with shared filters, timezone-aware buckets and exact amounts.
---

Status: **Available** (Sedra App API, members of the business).

| Endpoint | What it returns |
| --- | --- |
| `GET /sedra/app/businesses/{tenant}/reports/sales` | Summary per currency, chart `series`, and `breakdowns` by category (product or reservation), channel, payment method, payment status and vendor allocation |
| `GET /sedra/app/businesses/{tenant}/reports/transactions` | The orders and reservations behind the report: same filters, `limit` (up to 200), `cursor`, `sort` |
| `GET /sedra/app/businesses/{tenant}/reports/marketplace` | `as_participant`: what the business sold in marketplaces (commission, vendor earnings, payable by settlement status). `as_operator`: commissions of the marketplace it runs, or `null` |

## Filters

| Filter | Meaning |
| --- | --- |
| `from`, `to` | ISO instants. `from` is inclusive and `to` is exclusive. The default period is the last 30 days; the maximum is 5 years. |
| `timezone` | IANA name. The default is the business's timezone. Buckets are calendar periods in this timezone. |
| `interval` | `day`, `week` (Monday start), `month`, `quarter` or `year`. Bucket labels look like `2026-11-28`, `2026-11-23`, `2026-11`, `2026-Q4` and `2026`. |
| `environment` | `production` (default) or `sandbox`. Sandbox payments never appear in production figures. |
| `currency`, `channel` (`website`, `marketplace`, `vending`), `category` (`product`, `reservation`), `payment_provider`, `payment_status` | Narrow the report. |

The summary, the series, the breakdowns and the transaction list use the same filtered rows, so their totals always agree.

## Definitions

- **gross_sales**: item price × quantity, before discounts, shipping and tax. For reservations, the service price.
- **net_sales**: gross_sales − discounts − refunds.
- **total_sales**: what the customer is charged. **paid**: payments captured. **outstanding**: total_sales − paid, where positive.
- Canceled orders and reservations appear in `canceled_count` and are excluded from every amount.
- Amounts are exact decimal strings per currency (BHD has 3 decimals). Currencies are never added together.
- Marketplace orders are counted once, under the marketplace. Vendor shares are allocations inside those orders and are not added to sales.
- `processing_fees` is `null` until payment providers report fees.

These figures are the business's own sales. They are never Sedra revenue.

## Marketplace earnings

Each marketplace share stores its commission rate, its basis (the vendor line subtotal) and its settlement status (`pending`, then `payable`, then `settled`; `reversed` if the order is canceled) at the time of the order. Changing a commission rate later never changes these past records.

**Vendor payouts are not enabled yet.** Payable amounts accrue and are reported accurately, but nothing is paid out.
