---
title: Storefronts
description: Build a website or shopping app for a Sedra business with the Storefront API.
---

A storefront is any client that sells for **one business**: a website, a mobile app, a kiosk screen or a shopping assistant. It uses only the **Storefront API** and the business's **publishable key**.

## What you get

| Area | Endpoints |
| --- | --- |
| Business, theme and content | `GET /store/sedra/tenant` |
| Categories (only this business) | `GET /store/sedra/categories` |
| Products | `GET /store/products`, `GET /store/products/{id}` |
| Regions and prices | `GET /store/regions` (Bahrain, BHD, 10% VAT) |
| Cart | `POST /store/carts`, line items, promotions, shipping methods |
| Checkout | shipping options, payment collections and sessions, `POST /store/carts/{id}/complete` |
| Customers | register and log in (`/auth/customer/emailpass`), profile, addresses |
| Orders | `GET /store/orders/{id}`, and brand-scoped history at `GET /store/sedra/orders` |

These are the core commerce endpoints that are safe for Sedra's multi-business setup, plus the Sedra extensions under `/store/sedra`. The generic `/store/product-categories`, `/store/collections` and order list endpoints are **not** part of the Sedra contract, because they are not limited to one business. Use the Sedra extensions instead.

## Checkout flow

1. `POST /store/carts` with `region_id` (from the tenant response).
2. `POST /store/carts/{id}/line-items` with `variant_id` and `quantity`.
3. `POST /store/carts/{id}` with email and shipping address.
4. `GET /store/shipping-options?cart_id=…`, then `POST /store/carts/{id}/shipping-methods`.
5. `POST /store/payment-collections` with `cart_id`, then `POST /store/payment-collections/{id}/payment-sessions` with `provider_id: "pp_sedra_sandbox"`.
6. `POST /store/carts/{id}/complete`. The response contains the order.

Payments are **sandbox only** today. See [Payments](/build/payments/).

## Customer accounts

1. `POST /auth/customer/emailpass/register` returns a registration token.
2. `POST /store/customers` with that token creates the customer.
3. `POST /auth/customer/emailpass` logs in and returns a JWT for `Authorization: Bearer`.
4. `POST /store/sedra/customers/link` links the signed-in customer to the current business, so the business can see the customer in its own records.

One email means one Sedra customer account across all Sedra stores. A customer who shops at five businesses is one customer with five business relationships. Order history from `GET /store/sedra/orders` only includes orders from the business behind your publishable key.

Account self-service (customer token and publishable key):

- `GET /store/sedra/account` returns the customer and the businesses they shop at (counts and dates only).
- `GET /store/sedra/account/data-export` returns a copy of the customer's data across Sedra stores.
- `POST /store/sedra/account/delete-request` with `{ "confirm": "DELETE" }` erases the name, email, phone, addresses and sign-in. Orders and reservations stay, because they are the businesses' financial records. Show a clear confirmation first: this cannot be undone.

## Sign-in across Sedra stores

Each store keeps its own first-party session, and cookies are never shared between domains. To carry a signed-in customer to another Sedra store (for example from a merchant's own website to [market.sedra.one](https://market.sedra.one)):

1. The destination store creates a random `code_verifier` and keeps it. It sends `code_challenge = BASE64URL(SHA-256(code_verifier))` to the source store, for example in the redirect.
2. The source store, where the customer is signed in, calls `POST /store/sedra/auth/handoff` with `{ host, code_challenge }` and the customer token. The result is a one-time `code`, valid for 120 seconds and only for that host.
3. The destination store calls `POST /store/sedra/auth/handoff/exchange` with `{ code, code_verifier, host }` and its own publishable key. It receives a customer token for itself, and the customer is linked to that business.

Codes work once. A code presented with a different host, a different business or a wrong verifier fails with `401` (`details.reason`: `invalid_code` or `code_mismatch`). Only Sedra store hosts are accepted. Shopper accounts and merchant (Sedra app) accounts stay separate.

Show a "demonstration" notice only when `GET /store/sedra/tenant` returns `demo_data: true`. Use `name_ar` in Arabic when it is present. `is_test_business: true` marks an internal test business; never publish a storefront for it.

## Reference storefront

Sedra's own storefronts ([midad.sedra.one](https://midad.sedra.one) and [Sedra Marketplace](https://market.sedra.one), the platform-operated marketplace) are one server-rendered codebase on Cloudflare Workers, with no client JavaScript. Nothing in the backend depends on it. Next.js, Astro, SwiftUI, Flutter or anything else can use the same API.

## Rules for shopping assistants

An AI shopping assistant is a storefront. It uses the publishable key and, at most, the shopper's own customer token. It **never** receives a merchant `sdr_int_` or `sdr_ai_` credential. See [Agentic commerce](/ai/agentic-commerce/).
