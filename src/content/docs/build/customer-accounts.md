---
title: Customer accounts
description: Sign in a shopper, connect a store and show the right account data.
---

A shopper can use one Sedra customer account across stores. Each business sees its own relationship with that customer. The shopper's account and a merchant's app session are separate.

## Sign in

Read `tenant.checkout` from `GET /store/sedra/tenant` using the store's `x-publishable-api-key`. Show only methods that `sign_in_methods` offers for that business and environment.

| Method | Availability |
| --- | --- |
| Mobile number and verification code, Apple, Google | Show only when enabled. Test-only providers are for controlled testing. |
| Email code, email and password registration or login | Disabled for shoppers under the current policy. Older clients may still list these options. |
| Guest checkout | Disabled for orders and online bookings, including free appointments. |

Use the Sedra shopper sign-in experience for the selected store. Do not ask for credentials in a support message or exchange a merchant token for a customer token. The [Storefront contract](/reference/storefront/) covers authenticated shopping operations. A client without a supported shopper session should direct the customer to the store to finish checkout.

Send the customer token as `Authorization: Bearer <customer-token>` alongside the store key. Keep the token out of URLs, logs and shared caches. Keep cart state while the customer signs in.

| Reason | Recovery |
| --- | --- |
| `sign_in_required` | Sign in, then return to the same cart. |
| `cart_not_signed_in` | Check that the cart belongs to the signed-in shopper. Never attach a different person's cart. |
| `contact_unverified` | Ask the shopper to complete contact verification. |
| `sign_in_unavailable` | Pause checkout, preserve the cart and direct the shopper to the business. |

## Account and store boundaries

| Call | Purpose |
| --- | --- |
| `GET /store/customers/me` | Load the signed-in shopper's profile. |
| `POST /store/sedra/customers/link` | Record the relationship to this business. Repeating the link is safe. |
| `GET /store/sedra/orders` | Show only this store's order history. |
| `GET /store/sedra/booking/bookings` | Show the customer's appointments at this business. |
| `GET /store/sedra/account` | Show the shopper their account and relationships across Sedra. Keep this out of merchant views. |
| `GET /store/sedra/account/data-export` | Export personal information across stores. Deliver it privately to the shopper. |
| `POST /store/sedra/account/delete-request` | Ask for explicit confirmation before sending `{"confirm":"DELETE"}`. Deletion affects the shopper across stores. Businesses retain order records. |

When the customer signs out, clear private local data. For a change of store, use the [single-use handoff](/build/storefronts/#sign-in-across-sedra-stores).
