---
title: Bookings and reservations
description: Appointment booking for salons, trainers, consultants, clinics and other service businesses.
---

A business can sell appointments alongside physical products. Activate the [reservations module](/start/multi-tenancy/) first. When disabled, booking endpoints return `404` on the storefront or `forbidden` with `details.module: "reservations"` in the Agent API and MCP.

## Concepts

| Concept | What it is |
| --- | --- |
| Location | A branch with its own **time zone** (default `Asia/Bahrain`) and opening hours |
| Service | Price (exact decimal), duration, preparation, cleanup and buffer minutes, slot grid, notice and advance limits, eligible staff, required resources, deposit, cancellation and rescheduling policies |
| Staff | A service provider at one or more locations, with weekly working hours and time off. It can be linked to the person's Sedra account. |
| Resource | A room, chair, station or piece of equipment. `capacity` > 1 means that many bookings can share it at once. |
| Hours | Weekly local times per weekday. Two ranges on one day express a break. |
| Exceptions | Time off, holidays and maintenance remove availability. Extra hours add it |
| Booking | A reservation with a status, payment details and a full history |

## How to find an available slot

A start time is offered only when, for the whole occupied block (preparation + service + cleanup + buffer), the location is open, an eligible staff member is working and free, every required resource has a free unit, and the time respects minimum notice and maximum advance booking. No hours configured means no availability.

## Competing for a slot

The server rechecks availability when it allocates staff and resources. On `409 conflict` with `slot_taken`, refresh availability and ask the customer to choose again. A storefront hold expires after ten minutes if unconfirmed. Avoid creating another hold while waiting for a response.

## Customer flow

Use the store key. Require a [signed-in customer](/build/customer-accounts/) before the hold, including for free bookings. Send the customer's bearer token on subsequent operations.

1. Read `GET /store/sedra/booking/services` and `GET /store/sedra/booking/locations`. Query `GET /store/sedra/booking/availability` with `service_id`, `location_id`, local `from_date` and `days`.
2. Send the selected identifiers and the returned `starts_at` to `POST /store/sedra/booking/bookings`. Keep the returned booking ID. Rate limits apply, with at most three unfinished holds per visitor.
3. For a fixed deposit, percentage deposit or prepayment, use `POST /store/sedra/booking/bookings/{id}/payment` only with an enabled provider. A redirect cannot prove authorization. Free or pay-at-location services skip this step.
4. Explain the cancellation policy. Send `POST /store/sedra/booking/bookings/{id}/confirm` with `accept_policy: true` only after acceptance. Check the status. A booking in `pending_confirmation` still needs action from the business.
5. To cancel, first request the terms via `POST /store/sedra/booking/bookings/{id}/cancel` without confirmation. Explain any retained amount and refund before resubmitting with `{"confirm":true}`. To move the booking, send an available `starts_at` to `POST /store/sedra/booking/bookings/{id}/reschedule` within the allowed window.

See the [Storefront reference](/reference/storefront/) for request fields and responses.

## Statuses

| From | Allowed next |
| --- | --- |
| `hold` | `confirmed`, `pending_confirmation`, `expired`, `cancelled` |
| `pending_confirmation` | `confirmed`, `cancelled`, `expired` |
| `confirmed` | `checked_in`, `cancelled`, `no_show`, `rescheduled` |
| `checked_in` | `in_progress`, `completed`, `no_show` |
| `in_progress` | `completed` |

Anything else returns `409 conflict` with `details.allowed`.

## Merchant and AI operations (Agent API and Sedra MCP)

Use `bookings:read` for availability and reports, and `bookings:write` for changes. A manager can configure services, staff and hours. The [MCP tool catalogue](/ai/mcp-tools/) lists the tools for each step.

- For `bookings_hold`, integrations, assistants and devices must send the `customer_id` of a customer linked to this business. Missing or unlinked customers give `409 customer_identification_required`. Sending `contact` or `guest` gives `403 staff_only`. Use an [idempotency key](/start/conventions/) for each intended write.
- Staff-recorded walk-ins without a linked customer cannot take online payments. See [offline collection](/build/payments/).
- `bookings_cancel_request` requires human approval. Wait for the decision and re-read the booking.
- In `bookings_report`, distinguish completed service value from online receipts and outstanding amounts.
