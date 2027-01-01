---
title: Storefronts
description: Build a catalogue and cart for one business and hand off to authenticated checkout.
---

Send the business's publishable key in `x-publishable-api-key` on [Storefront API](/reference/storefront/) requests. Use the same key throughout a shopping session. An [AI shopping assistant](/ai/agentic-commerce/) follows the same rules. Keep merchant and AI credentials off the storefront.

## Build a catalogue

1. Read `GET /store/sedra/tenant`. Show a demo notice for `tenant.demo_data: true` and keep `is_test_business: true` out of public listings. Use `name_ar` for Arabic when present.
2. Get categories from `GET /store/sedra/categories`. Load products with `GET /store/products`, passing the store's `region_id` and requesting variant prices. Read details from `GET /store/products/{id}`. See [code examples](/build/examples/).
3. Show the returned currency and prices. A missing price or region means you need fresh pricing before selling the item. Never substitute zero. Calculate tax displays from the returned cart totals. Avoid a fixed tax rate.

## Checkout flow

Browsing and assembling a cart can start before sign-in. **Sign-in and a verified contact are required for checkout.** For a new integration, sign in before creating the cart to ensure it belongs to the shopper. See [customer accounts](/build/customer-accounts/).

1. Send `POST /store/carts` with `region_id`. Include the shopper's bearer token alongside the store key on authenticated requests.
2. Add `variant_id` and `quantity` with `POST /store/carts/{id}/line-items`. Update the contact and shipping address with `POST /store/carts/{id}`.
3. Read `GET /store/shipping-options?cart_id=…`, then submit the selected `option_id` to `POST /store/carts/{id}/shipping-methods`.
4. Read the business's [payment options](/build/payments/). Create a payment collection with `POST /store/payment-collections` and `cart_id`.
5. Show the shopper the current items, quantities, discounts, fees, tax and total. Check `can_confirm` and obtain explicit confirmation. Send the corresponding token in `x-sedra-checkout-confirmation` on both `POST /store/payment-collections/{id}/payment-sessions` and `POST /store/carts/{id}/complete`. Each path uses its own resource ID.
6. Check the completion result for an order. A cart or error response means checkout still needs attention. Never infer settlement from an order number. For a timeout, check the original cart and [order history](/build/customer-accounts/) before considering another attempt.

A `409` with `confirmation_required` or a changed total requires a fresh review. When provided, use `error.details.confirmation` for the updated snapshot and short-lived token. If `can_confirm` is false, resolve stock or payment discrepancies first. Never automatically accept a changed price. If you cannot obtain confirmation through your integration, use the store's own checkout.

## Sign-in across Sedra stores

Keep separate first-party sessions for each domain. To transfer a signed-in customer between supported stores, use the following exchange.

1. The destination generates and retains a random `code_verifier`. It passes `code_challenge = BASE64URL(SHA-256(code_verifier))` to the source.
2. The source sends `POST /store/sedra/auth/handoff` with `host`, `code_challenge` and the customer's bearer token. The resulting code works once for that host and expires in 120 seconds.
3. The destination sends `POST /store/sedra/auth/handoff/exchange` with `code`, `code_verifier`, `host` and its own publishable key. Store the new customer token in the destination's session.

On `401`, verify the destination host and business and start a new exchange. Never pass a session cookie or bearer token between stores.
