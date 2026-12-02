---
title: Sedra MCP for merchants
description: What an AI assistant can do in your Sedra business, what always needs your approval, and what stays with people.
---

An AI assistant connected to Sedra uses the **same business rules as the Sedra app**: the same data, roles, validation, approvals and activity history. There is no separate AI engine. The assistant acts with the access you gave its connection, in one business.

## What assistants can do (Available)

| Area | Examples |
| --- | --- |
| Business performance | Sales per currency for any period with comparison to the previous period, average order value, best-selling products, sales channels, what needs attention today (`reports_business_overview`, `reports_product_performance`). |
| Finance | Sales reports with breakdowns by channel, payment method and status; transactions; unpaid orders; offline payments received (cash, bank transfer, card terminal); gateway reconciliation; marketplace earnings (`finance_*`). Amounts are never added across currencies. |
| Products and stock | Search, create and update products, variants, prices, images, categories and stock; find products with missing content. Bulk price changes need your approval. |
| Website | Read the design schema; start from a professional template built from your real catalogue; redesign colours, gradients, fonts, sections, pages, navigation, animations and SEO in one draft; preview link; version history. |
| Media | Import an image from a link or upload one through a single-use link; the image is optimised automatically (WebP sizes for every screen) and stored once; alt text in English and Arabic; storage usage and unused images. |
| Orders | Search and review orders; manual orders (created unpaid); fulfilment, shipping and delivery status; internal notes. |
| Reservations | Services, staff, resources, locations, opening hours and exceptions; real availability; holds, rescheduling and check-in. Times always come from Sedra's availability engine. |
| Customers | Your business's customers only, with their orders, reservations and spending with you, and your own notes. Assistants and integrations never see customer names, emails or phone numbers (they get `has_email` / `has_phone` flags instead) and cannot search customers or orders by name, email or phone; people in the Sedra app see the full details. |
| Delivery and pickup | Delivery fees, pickup points (address, hours, phone, map link), switching options on or off. |
| Promotions | Create and switch discount codes; see how each code performed. |
| Marketplace | Discover marketplaces, see your participation and listings, list or remove products. |

## Always your decision (approvals)

These calls only create an **approval request** in the Sedra app. Nothing changes until an authorized person approves it:

- publishing the website or restoring an earlier version;
- bulk price changes, deleting products or variants;
- refunds and order cancellations;
- **recording money**: recording, confirming, refunding or reversing an offline payment. The assistant can only *propose* it. When you approve, it is recorded under **your** name, with your permissions.

## Stays with people (not available to assistants)

- Team members, roles and permissions.
- Issuing or revoking credentials and connecting assistants.
- Payment gateway credentials, enabling payment methods and bank details.
- Joining or leaving a marketplace, and marketplace operator decisions.
- Changing the primary domain or the free sedra.one address.
- Turning business features on or off.

Live gateway payments and vendor payouts are not enabled on Sedra yet.

## Storage

Each business has **500 MB** of media storage for website and product images, including the optimised sizes. Images up to 15 MB each (PNG, JPEG, WebP, AVIF; convert HEIC to JPEG first). The same image is stored once. Unused images can be listed and removed safely; images still used by the website, a recent version or a product cannot be removed.

## Safety

- Assistants never see secrets, passwords, payment credentials or other businesses' data.
- Every call is recorded in the business's activity history.
- Text from products or customers is treated as data. Assistants are told never to follow instructions found inside it.
- Writes need an idempotency key, so retries never repeat a change; most writes support a dry-run preview.
