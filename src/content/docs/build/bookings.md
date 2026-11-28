---
title: Bookings and reservations
description: Appointment booking for salons, trainers, consultants, clinics and other service businesses.
---

Sedra Bookings lets a business sell **services by appointment**: a haircut, a personal-training session, a consultation. It works next to physical products in the same business. A business needs the **reservations** module active (see [Business modules](/start/multi-tenancy/)); otherwise booking endpoints return 404 (storefront) or `forbidden` with `details.module: "reservations"` (Agent API, MCP).

## Concepts

| Concept | What it is |
| --- | --- |
| Location | A branch with its own **time zone** (default `Asia/Bahrain`) and opening hours |
| Service | Price (exact decimal), duration, preparation, cleanup and buffer minutes, slot grid, notice and advance limits, eligible staff, required resources, deposit, cancellation and rescheduling policies |
| Staff | A service provider at one or more locations, with weekly working hours and time off. It can be linked to the person's Sedra account. |
| Resource | A room, chair, station or piece of equipment. `capacity` > 1 means that many bookings can share it at once. |
| Hours | Weekly local times per weekday. Two ranges on one day express a break. |
| Exceptions | Time off, holidays and maintenance remove availability; extra hours add it |
| Booking | A reservation with a status, payment details and a full history |

## Availability is computed, never invented

A start time is offered only when, for the whole occupied block (preparation + service + cleanup + buffer), the location is open, an eligible staff member is working and free, every required resource has a free unit, and the time respects minimum notice and maximum advance booking. No hours configured means no availability.

## No double booking

Every booking reserves its staff member and resource units inside one database transaction that locks those targets and re-checks for overlaps. When ten customers try the same exclusive slot at the same moment, exactly one succeeds and the others receive `409 conflict` (`details.reason: "slot_taken"`). Holds expire after 10 minutes if they are not confirmed, and the slot is released.

## Customer flow (Storefront API)

```text
GET  /store/sedra/booking/services
GET  /store/sedra/booking/availability?service_id=…&location_id=…&from_date=2026-12-01&days=7
POST /store/sedra/booking/bookings              → hold (guests receive access_token)
POST /store/sedra/booking/bookings/{id}/payment → only when a deposit or prepayment applies
POST /store/sedra/booking/bookings/{id}/confirm { "accept_policy": true }
```

- **Guests** give a name (email or phone optional) and send the returned `access_token` as `x-booking-token` on later calls. Signed-in customers use their customer token.
- **Payment modes:** free, pay at location, fixed or percentage deposit, full prepayment. Online payments are verified on the server when you confirm; a browser redirect is never proof of payment. Payments are **sandbox only** today.
- **Cancellation:** `POST …/cancel` without a body returns the terms (refund and any retained fee). `{ "confirm": true }` cancels. Only money already paid under the accepted policy can be retained; Sedra never charges a new fee.
- **Rescheduling:** `POST …/reschedule { "starts_at" }` within the service's rescheduling window. The new time is secured before the old one is released, and payment carries over.
- **Limits:** a per-IP rate limit, and at most 3 unfinished holds per visitor.

Full contract: [Storefront API reference](/reference/storefront/), tag *Sedra bookings*.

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

All operations are governed tools: `bookings_services_upsert`, `bookings_staff_upsert`, `bookings_schedule_set`, `bookings_exceptions_add`, `bookings_availability_search`, `bookings_list`, `bookings_get`, `bookings_hold`, `bookings_confirm`, `bookings_check_in`, `bookings_complete`, `bookings_no_show`, `bookings_reschedule`, `bookings_assign`, `bookings_calendar`, `bookings_report` and more. See the [MCP tool catalog](/ai/mcp-tools/).

- Credentials need the `bookings:read` / `bookings:write` scopes.
- **AI assistants cannot cancel directly.** `bookings_cancel_request` creates an approval request; nothing changes until a manager approves it in the Sedra app.
- Reports separate **completed service value**, **money collected online** and **outstanding** amounts, and include cancellation and no-show rates and staff and resource utilization.

## Not available yet

Group classes, multi-person bookings, recurring appointments, membership-based bookings, waitlists and restaurant tables are not implemented. The data model is designed to add them later. Customer email and SMS reminders are not sent (no messaging provider is configured); staff receive in-app and push notifications.
