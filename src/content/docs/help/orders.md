---
title: Take an order and record payment
description: Handle a phone or counter sale, partial payment, pickup, delivery, cancellation and offline refund.
---

**Available** where orders and the chosen offline method are enabled. Check which methods are offered for the delivery or pickup option. Online gateway examples are **Sandbox only**.

## Practise a pickup order

1. In a test business, choose a [customer](/help/customers/), a product variant and the quantity. Check prices, currency, delivery charges and the total. Save the order once and keep its reference.
2. Reopen the order. A new assisted order starts pending and unpaid, with stock reserved. Confirm the items and prepare them for pickup.
3. Check the **outstanding** balance. Once you have evidence of receipt, record the amount, method and reference against the correct order. For example, a payment of `4.000` BHD on a `10.000` BHD order leaves `6.000` BHD due. Never record more than the balance.
4. Check the payment record against the till, bank statement or terminal report. Confirming an existing payment checks it without adding another receipt. An assistant can propose a payment. An authorised person must approve it before it counts.
5. Create a fulfilment from the correct stock location for the items you are handing over. On collection, mark that fulfilment delivered. For a shipment, mark it shipped when dispatched and delivered when received. Check any remaining items and the outstanding balance separately.

## Resolve a mistake

- **Duplicate warning or interrupted save** — Check the order's payment records and balance first. A repeated reference or the same amount and method within ten minutes can trigger a duplicate warning.
- **Incorrect receipt** — Ask an authorised person to reverse the mistaken entry with a reason. The original stays in the history. Recheck the balance before recording a correction.
- **Money returned to a customer** — For an offline payment, record the actual refund and the reason after giving the money back. Recording a refund does not transfer money.
- **Cancel an order** — Resolve active fulfilments and refund any captured funds first. Give a reason. An assistant's cancellation requires approval. Check the cancelled status and [released stock](/help/inventory/).

An order's payment history and its [accounting status](/help/accounting/) are separate checks.
