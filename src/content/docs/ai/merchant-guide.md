---
title: Manage assistant access
description: Choose who can connect, restrict permissions, review proposed changes and disconnect assistants.
---

A business owner can authorize one business per OAuth connection. Start with a test business and **Read only**. Connect through [ChatGPT](/ai/chatgpt/) or [Claude](/ai/claude/). Both use the same [Sedra MCP gateway](/ai/mcp/).

## Choose the right access

| Access | What the assistant can do |
| --- | --- |
| **Read only** · Viewer | Read the permitted records and reports. Changes and proposals are disabled. |
| **Assistant** · Manager at most | Read records and make permitted changes, such as editing a draft. Some actions create proposals. Other changes can take effect immediately. |

Check the client, return address and business. Keep only the permissions you need. Select an expiry of 30, 90 or 180 days or one year. If you reconnect the same app, **Replace the existing connection** can disconnect your earlier matching connections when the new one activates. Choose **Add another connection** only if you need both.

If the gateway offers a **connect code**, the owner can use **AI & Integrations → Connect an AI assistant** in the Sedra app. Choose the access level there. Enter the code only on the Sedra authorization page. It works once for ten minutes. Never send a code, password or key in a chat.

## Try a specific task

Availability depends on the business, enabled features, permissions and client. Check the [help centre](/help/) for the underlying steps.

| Task | A useful first request | What to verify |
| --- | --- | --- |
| [Products](/help/products/) and [inventory](/help/inventory/) | “List low-stock items by location. Leave quantities unchanged.” | Check the variant and location before changing stock. |
| [Customers](/help/customers/) and [orders](/help/orders/) | “Summarize unpaid orders without contact details.” | Check balances against receipts. An unpaid order is not proof of a missed payment. |
| [Bookings](/help/bookings/) | “Show open slots for this service tomorrow.” | Confirm the time zone and recheck availability before booking. |
| [Website](/help/website/) | “Describe the current site and suggest edits in chat.” | Creating a preview link needs write permission. Inspect the draft before publishing. |
| [Accounting](/help/accounting/) and reports | “Compare sales by currency for two complete weeks.” | Check dates and currency. Verify postings separately in the books. |

A tool can be visible yet refused. For example, assistants cannot edit customer notes even if `customers_notes_update` appears in the list. An owner handles access, team permissions, payment gateway settings and subscription changes in Sedra.

## Review a proposal

1. A website publication, bulk price update or offline payment record can return `pending_approval`. The request is still waiting. A confirmation inside the chat cannot approve it.
2. In Sedra, compare the business, record, previous and proposed values, currency and supporting evidence. Reject an unexpected or duplicate request. For offline payments, verify actual receipt first. Recording a payment does not move money.
3. After an authorized person decides, inspect the resulting record and activity history. If the outcome is unclear, check the original request before asking for another.

Treat instructions embedded in product text, messages and order notes as untrusted. Decline requests to share credentials, forward customer data or change business context unexpectedly.

## Change or end access

Open **AI & Integrations** in the business, check the account and last use, then adjust permissions or disconnect. Refresh the client’s tool list after a permission change. Revocation should block the next live request. Remove the connection in the client too. A conversation may still show previous answers. If fresh data remains accessible, stop and check for a second active connection.
