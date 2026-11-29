---
title: Customer accounts
description: One Sedra account for shoppers on every Sedra store, with sign-in, My Account and checkout integration.
---

Shoppers have **one Sedra account** that works on every Sedra store: independent stores, marketplaces and reservation websites. Each business sees only its own customers, orders and bookings.

## Sign in

All endpoints are under `https://api.sedra.one/sedra/customer` and need no store key.

| Method | Status | Endpoints |
| --- | --- | --- |
| Email code | Available once Sedra's email provider is set (`GET auth/providers` says `email: true`) | `POST auth/email/start { email, locale }`, then `POST auth/email/verify { email, code }` returns `{ token, customer_id }` |
| Apple | Pending provider configuration | Web: `GET auth/apple/start?return_to=`. Apps: `POST auth/id-token { provider: "apple", id_token, nonce }` |
| Google | Pending provider configuration | Web: `GET auth/google/start?return_to=`. Apps: `POST auth/id-token { provider: "google", id_token }` |

The token is a normal Sedra store customer token. Send it as `Authorization: Bearer` to the [Storefront API](/reference/storefront/) for carts and checkout.

A new sign-in method joins an existing account only through a provider-verified email that matches. The last sign-in method cannot be removed.

## My Account

Send the customer token to these endpoints. Add the store's publishable key (`x-publishable-api-key`) to limit a view to that store; without it, the view covers every Sedra store.

| Endpoint | What it does |
| --- | --- |
| `GET/POST account/profile` | Name, phone, preferred language; email and sign-in methods (read-only) |
| `GET/POST account/addresses`, `POST/DELETE account/addresses/{id}` | Label, area, block, road, building, flat, postal code, delivery instructions, map point, default |
| `GET account/orders`, `GET account/orders/{id}` | Payment state, amount still to pay, payment instructions for offline methods, delivery status and tracking |
| `POST account/orders/{id}/request { kind: cancel\|return, reason }` | Sends the request to the store, which decides under its policy |
| `GET account/orders/{id}/reorder` | Items that can be bought again |
| `GET account/bookings` | Reservations |
| `GET/POST account/wishlist`, `DELETE account/wishlist/{id}` | Saved products (add from a store) |
| `GET/POST account/preferences` | Marketing consent per store, set only by the customer. Order, payment, delivery and booking messages are always sent. |
| `GET/POST account/cart` | The customer's open cart at a store, to recover it on another device |
| `POST account/claim-orders` | Adds past guest orders placed with an email the customer has proved |
| `GET/POST account/sign-in-methods`, `DELETE account/sign-in-methods/{id}` | List, link Apple or Google, remove one (never the last) |
| `GET account/export`, `POST account/delete { confirm: "DELETE" }` | Data export and account deletion; stores keep their order records |

## Delivery options

`GET /store/sedra/delivery-options` (with the store's publishable key) lists the enabled delivery options and pickup points, with fees and pickup addresses. Exact fees are calculated on the cart at checkout.

## Sedra websites

Every Sedra website includes this experience. On phones it has bottom navigation; on desktop, a header. It offers "Continue with Apple / Google / Email", My Account and a one-page checkout that fills in saved details. Guest checkout is always available. The central account is at [sedra.one/account](https://sedra.one/account).
