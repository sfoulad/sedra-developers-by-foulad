---
title: Sales reports
description: A business's sales, transactions and marketplace channel reports in the Sedra App API, with shared filters, timezone-aware buckets and exact amounts.
---

**Available** to authorized members via the [Sedra App API](/reference/app/). Marketplace vendor seats cannot read business-wide reports. Use `reports.sales_summary` or `marketplace.vendor_orders.list` for the vendor’s own share.

| Endpoint | What it returns |
| --- | --- |
| `GET /sedra/app/businesses/{tenant}/reports/sales` | Summary per currency, chart `series`, and `breakdowns` by category (product or reservation), channel, payment method, payment status and vendor allocation |
| `GET /sedra/app/businesses/{tenant}/reports/transactions` | The orders and reservations behind the report with the same filters, `limit` (up to 200), `cursor`, `sort` |
| `GET /sedra/app/businesses/{tenant}/reports/marketplace` | `as_participant` shows marketplace sales (commission, vendor earnings, payable by settlement status). `as_operator` shows commissions of the marketplace it runs, or `null` |

## Filters

| Filter | Meaning |
| --- | --- |
| `from`, `to` | ISO instants. `from` is inclusive and `to` is exclusive. The default period is the last 30 days. The maximum is 5 years. |
| `timezone` | IANA name. The default is the business's timezone. Buckets are calendar periods in this timezone. |
| `interval` | `day`, `week` (Monday start), `month`, `quarter` or `year`. Bucket labels look like `2026-11-28`, `2026-11-23`, `2026-11`, `2026-Q4` and `2026`. |
| `environment` | `production` (default) or `sandbox`. Sandbox payments never appear in production figures. |
| `currency`, `channel` (`website`, `marketplace`, `vending`), `category` (`product`, `reservation`), `payment_provider`, `payment_status` | Narrow the report. |

## Compare a report with transactions

Use the same time range, timezone, environment and currency on both calls. For transaction pages, sort by `created_at`, `-created_at`, `total` or `-total`. Send each `next_cursor` as `cursor` with the same filters until no cursor remains. Orders use their creation date. Reservations use the date they were booked, which may precede the appointment. For unpaid filters, canceled transactions are excluded by default.

## Definitions

- `gross_sales` uses item price × quantity before discounts, shipping and tax. For reservations it uses the service price.
- `net_sales` subtracts discounts and refunds from gross sales.
- `total_sales` shows the amount charged to the customer. `paid` counts captured payments. `outstanding` is the positive difference between the two.
- Canceled orders and reservations appear in `canceled_count` and are excluded from every amount.
- Amounts are exact decimal strings per currency (BHD has 3 decimals). Currencies are never added together.
- Marketplace orders are counted once, under the marketplace. Vendor shares are allocations inside those orders and are not added to sales.
- `processing_fees` is `null` until payment providers report fees.

These figures are the business's own sales. They are never Sedra revenue.

## Marketplace earnings

Each marketplace share stores its commission rate, its basis (the vendor line subtotal) and its settlement status (`pending`, then `payable`, then `settled`, or `reversed` if the order is canceled) at the time of the order. Changing a commission rate later never changes these past records.

A payable amount represents a liability. The report does not initiate or prove a bank transfer.
