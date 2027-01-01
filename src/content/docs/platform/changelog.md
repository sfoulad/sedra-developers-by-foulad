---
title: Changelog
description: Changes to Sedra's public APIs and this documentation.
---

## 2027-01-01 · Documentation review · Unreleased

This proposed portal update changes documentation and reference generation. It does not enable services, activate payment providers or announce a commercial release.

- Search English and Arabic guides, including the [merchant help centre](/help/). Arabic pages use a right-to-left layout.
- Find each published method, path and authentication requirement in the [operation index](/reference/operations/). Storefront schema corrections distinguish disabled password routes and signed-in checkout requirements.
- Review [ChatGPT](/ai/chatgpt/) and [Claude](/ai/claude/) setup. Check [MCP discovery](/ai/mcp/) for the tools visible to each connection after filtering. Verify permissions and conditional approvals before acting.
- Update storefront integrations to use enabled [sign-in methods](/start/authentication/). Require sign-in for online orders and appointments, including free bookings. Check [feature status](/platform/status/) before offering payment or accounting features.
- Follow the [TypeScript pagination example](/build/examples/) and use the documented pagination method for each operation.

## Reading the archive

The entries below record individual changes as described at the time. **Earlier guidance on guest checkout, sign-in providers, payment activation, themes and tool counts has been superseded.** Use the current guides linked above for implementation. Historical test results refer only to the checks and scope stated on that date.

## 2026-12-25 (ChatGPT connection guide)

- New [Connect ChatGPT](/ai/chatgpt/) guide. ChatGPT was connected to a Sedra business over OAuth on Sedra's own ChatGPT Pro account on 25 December 2026 and passed live read-only tests: sign-in, client identity, business discovery and selection, capability discovery, business overview, website status, subscription and module availability.
- Not yet verified and not claimed: write operations, approvals, cross-tenant isolation, removal and revocation, and account deletion through ChatGPT, security acceptance, public directory approval.
- Documentation only; no API change.

## 2026-11-29 (customer accounts and storefront experience)

- **Sedra customer accounts** (`/sedra/customer/*`): one account for shoppers on every Sedra store.
  - Passwordless email codes are available once Sedra's email provider is set. Apple and Google sign-in are pending provider configuration.
  - My Account API: profile, Bahrain-format addresses, orders across stores or per store (payment and delivery status, cancellation and return requests, buy again), reservations, wishlist, marketing consent per store, cart recovery, data export and deletion.
  - Store sign-in from the central account uses a one-time PKCE code bound to the store; no cookies are shared across domains.
- **Storefront**:
  - mobile bottom navigation (Home, Browse, Cart, Account) and a search page;
  - product page with a swipeable gallery, option chips, sticky Add to cart / Buy now and real delivery and pickup details;
  - one-page progressive checkout (customer, address or pickup point, eligible payment methods, review), with guest checkout kept at the time (**superseded** — online checkout now requires sign-in);
  - order confirmation and a central account at `sedra.one/account`.
- **New store endpoint**: `GET /store/sedra/delivery-options` (enabled delivery options and pickup points).
- All changes are additive.

## 2026-11-29 (AI-native merchant experience)

- **Connect Claude** without any key: the Sedra app gives a one-time connect code that you enter on Sedra's sign-in page. See [Connect Claude](/ai/claude/) and [Sedra MCP for merchants](/ai/merchant-guide/).
- **New Agent API and MCP tools**:
  - business performance and product performance;
  - finance: sales report, transactions, offline payments summary, reconciliation and marketplace;
  - customer search and profiles, with masked contact details for AI;
  - order shipping, delivery and notes;
  - marketplace participation and listings;
  - promotion performance, business usage, sales channels and domains;
  - website schema, template, diff, discard, preview link, versions and rollback;
  - a media library (import from a link, single-use upload link, alt text, usage, unused images).
- **Money actions are proposals for AI.** Recording, confirming, refunding or reversing a payment creates an approval. When a person approves it, it is recorded under their name. Cancelling an order is also an approval for AI.
- **Website engine**:
  - new sections: gallery, features, split, category grid, testimonials and call-to-action band;
  - per-section style options (background, alignment, spacing, width, animation);
  - design tokens (gradient, heading font, button style, type scale, motion level, header);
  - three themes at the time: Boutique, Cafe and food, Noir (see [current theme choices](/build/themes/));
  - CSS-only animations that respect reduced motion;
  - responsive WebP images.
- **Website drafts** have a `draft_revision` (send it as `if_revision`; `409 revision_conflict`), stable section ids, JSON-pointer validation errors and `draft_changed_by`.
- New app routes: `GET /website/schema`, `GET …/website/diff`, `POST …/website/draft/discard`, `GET/PATCH/DELETE …/media`, `POST …/media/cleanup/preview`.
- MCP adds resources and prompts, and returns compact results.
- All changes are additive.

## 2026-11-29 (offline payments)

- **Offline payments**: cash on delivery, cash at pickup, bank transfer, card terminal and cash in store, for orders and reservations.
  - The website checkout offers the methods a business enabled. `GET /store/sedra/payment-providers` adds `offline_methods`; pay with `pp_offline_sedra` and session data `{ method }`.
  - Orders placed this way are unpaid until the business records the money.
- **New (read)**: `payments_records_list` (the offline payment ledger with balance) and `payments_offline_methods_get`.
- The initial offline payment release restricted recording, confirmation, refunds and reversals to people in the Sedra app. For subsequent proposal and approval rules, see [assistant access](/ai/merchant-guide/).
- `orders_get` adds `payment_summary`, `payment_records`, and per-payment `source` and `verification` (`provider_verified` or `manually_recorded`). `paid_total` and `refunded_total` now show the real amounts.
- All changes are additive.

## 2026-11-29 (delivery options and pickup points)

- **New**: `delivery_options_list`, `delivery_options_create`, `delivery_options_update` and `delivery_options_delete`. A business manages its delivery fees and pickup points (address, hours, phone, map link) and can switch an option off without removing it.
- The website checkout shows pickup addresses and Arabic option names.
- All changes are additive.

## 2026-11-29 (payment gateways)

- **CrediMax, BENEFIT and Tap** are implemented as merchant payment gateways. They are pending credentials and provider verification. Businesses connect their own accounts; credentials are write-only.
  - `GET /sedra/app/payment-providers` and payment accounts add `implementation` (`implemented_pending_verification`) and `pending_requirements` (`en`, `ar`).
  - `…/verify` now really checks the credentials with the provider; no money moves.
  - Only sandbox accounts can be enabled. Live payment collection is not active.
- **Hosted checkout**: the shopper pays on the provider's page, and Sedra confirms the payment with the provider before an order is created. A redirect alone never completes an order.
- **New**: `GET /sedra/app/businesses/{tenant}/payments/reconciliation` compares gateway payments with the provider's records.
- CrediMax accounts accept an optional `webhook_secret`. Their `gateway_host` must be a Mastercard Gateway host.
- All changes are additive.

## 2026-11-29 (merchant experience and free website address)

- **Free website address**: every business gets `https://sedra.one/{address}` automatically, with HTTPS and no DNS setup. New: `GET`/`POST /sedra/app/businesses/{tenant}/website/address` and `GET /sedra/app/website-address`. Older addresses redirect. `GET /store/sedra/tenant` adds `website_url`, and `GET …/website` adds `address`, `address_url` and `url`.
- **Merchant View**: send `X-Sedra-Context: merchant` to act only with your membership in a business. A caller without one gets `403 not_a_member`. `/experience` adds `context`.
- **Sedra App API**: new `GET /businesses/{tenant}/dashboard` (sales per currency, counts and attention items) and `POST /businesses/{tenant}/media` (logos and product photos).
- **Agent API and MCP**:
  - `orders_list` adds filters (`q`, `payment_status`, `fulfillment_status`, `channel`, `from`, `to`, `environment`).
  - `orders_get` adds the order timeline, payments, refunds, taxes, discounts and shipping methods.
  - `catalog_products_search` adds `category_id`, `stock` and `channel` filters, and per-product stock and marketplace listing status.
  - `catalog_products_update` accepts `images`.
  - New: `catalog_variants_create`, `catalog_variants_update` and `catalog_variants_delete` (delete needs approval).
- **Storefront**: the published website (sections, pages, navigation, contact, social links, SEO) is rendered by the shared engine. The rollout at that time restricted public checkout to merchants with a live gateway. For current offline methods and gateway limits, see [payments](/build/payments/).
- All changes are additive.

## 2026-11-29 (test businesses)

- `GET /store/sedra/tenant`, the `businesses` list in `GET /sedra/app/me` and `business_roles` add `is_test_business`. It is `true` for internal businesses used by automated tests. Label them as tests and never present them as real merchants.
- Test businesses have no public website. The marketplace directory never lists them, and they cannot join a real marketplace (or a real business join a test marketplace): `409` with `details.reason: "test_business_mismatch"`.
- All changes are additive.

## 2026-11-29 (customers, profile, reports, Sedra Marketplace)

- **Sedra Marketplace** is the platform-operated marketplace at [market.sedra.one](https://market.sedra.one) (renamed from its earlier brand). Independent stores keep their own websites and can apply to sell there. Handles and IDs are unchanged.
- **Storefront API**:
  - New: `GET /store/sedra/account`, `GET /store/sedra/account/data-export` and `POST /store/sedra/account/delete-request`, for one Sedra customer account across stores.
  - New: `POST /store/sedra/auth/handoff` and `/exchange`, which carry a signed-in customer to another Sedra store with a host-bound, single-use PKCE code. See [Sign-in across Sedra stores](/build/storefronts/#sign-in-across-sedra-stores).
  - `GET /store/sedra/tenant` adds `name_ar`, `demo_data` and `is_sedra_marketplace`.
- **Sedra App API**:
  - New: `/me/profile` and `/me/avatar`; `/businesses/{tenant}/customers` (the business's own customers only); and `/businesses/{tenant}/reports/{sales, transactions, marketplace}`. See [Sales reports](/build/reports/).
  - Sales channels add `kind`, `approval_status` and `actions`, plus `business_roles` and `marketplace_operator`. Taking part in a marketplace is now reported separately from operating one. Channel `id` can also be `marketplace:{handle}`.
- **Errors** add `user_message` (`en`, `ar`). `code`, `message` and `details` are unchanged.
- **Vendor payouts** stay disabled. Payable amounts are reported, not paid.
- All changes are additive.

## 2026-11-28 (catalog import fields)

- **Agent API and MCP**: `catalog_products_create` accepts optional `images` (https URLs, in display order) and `external_id` (your own id, for example from a previous shop). Existing calls are unchanged.
- **Compatibility**: fields that Sedra's apps and storefronts read are now checked automatically on every change; a field is never removed or retyped without notice.

## 2026-11-28 (payments and billing)

- **Merchant payment accounts**: a business connects its own gateway with a form described by `GET /sedra/app/payment-providers`. Credentials are encrypted and write-only. Sandbox only; Tap Payments, BENEFIT and CrediMax are listed as planned. See [Payments](/build/payments/).
- **Sedra App API**: `/payment-providers`, `/businesses/{tenant}/payments/*` (accounts, verify, enable, disable, remove, events, transactions, summary), `/businesses/{tenant}/billing`.
- **Storefront API**: `GET /store/sedra/payment-providers` lists the providers this business offers.
- **Agent API and MCP**: read-only `payments_accounts_list`, `payments_summary`, `billing_get`. Credentials are never available to AI assistants.
- **Sedra subscription**: plan and invoices are visible to the business (sandbox; nothing is charged).

## 2026-11-28 (websites and domains)

- **Websites**: themes (`retail`, `services`, `salon`, `hybrid`), validated sections, draft, preview, publish with version history and rollback. See [Themes, websites and domains](/build/themes/).
- **Sedra App API**: `/themes`, `/businesses/{tenant}/website/*`, `/businesses/{tenant}/domains/*`.
- **Storefront API**: `GET /store/sedra/site` (published website, or the draft with a preview token).
- **Agent API and MCP**: `website_get`, `website_update_draft`, `website_publish` (always requires approval), `domains_list`.
- **Domains**: hostname registration and DNS ownership verification are available; serving websites on custom domains is not available yet.

## 2026-11-28 (marketplace participation)

- **Independent businesses can sell in a marketplace** without duplicating anything: published products join the marketplace's sales channel with shared inventory, and published services book against the business's own staff and resources (no double booking across channels). Operators moderate every listing. Payouts are reported, not transferred.
- **Sedra App API**: `/businesses/{tenant}/marketplace/*` (participations, listings, operator queue).
- **Storefront API**: a marketplace's key also lists and books services published by participating businesses (`business_id` on each service).
- **Agent API and MCP**: `reports_sales_by_channel`.

## 2026-11-28 (bookings)

- **Sedra Bookings** is available (module `reservations`): services, staff, resources, schedules, a server-side availability engine, holds with double-booking protection, deposits and prepayments (sandbox), cancellation and rescheduling policies, calendar and reports. See [Bookings and reservations](/build/bookings/).
- **Storefront API**: `/store/sedra/booking/*` (services, locations, staff, availability, hold, payment, confirm, cancel, reschedule).
- **Agent API and MCP**: 28 booking tools; scopes `bookings:read` and `bookings:write`.

## 2026-11-28 (business modules)

- **Business modules**: a business enables what it offers (physical products, marketplace, vending preview; more are listed as *planned* and cannot be enabled yet). Operations from an inactive module are refused with `forbidden` and `details.module`.
- **Sedra App API**: `/modules`, `/businesses/{tenant}/modules`, `/businesses/{tenant}/modules/{module}`, `/businesses/{tenant}/entitlements`, `/businesses/{tenant}/sales-channels`, `/businesses/{tenant}/experience`, `/businesses/{tenant}/profile`.
- **MCP / Agent API**: new read-only tool `business_modules_list`.

## 2026-11-28 (notification inbox)

- **Sedra App API**: `GET /sedra/app/notifications` (inbox with unread count and cursor) and `POST /sedra/app/notifications/read`. Every notification is recorded, even when no push was delivered.

## 2026-11-28 (contract accuracy)

- **Storefront contract corrected** with Sedra overlays: 135 properties that the API returns as `null` are now nullable, and field-selectable entities no longer declare `required` fields. Every documented live response validates against the schema, and generated Swift clients decode them.
- **MCP catalog corrected**: tool inputs are now shown as MCP sends them (flattened, plus `tenant`, `idempotency_key`, `dry_run`, `reason`), `current_business` is listed, and the catalog explains that each credential sees only the tools it can use. CI compares it with the live `tools/list`.
- **Theme updates accept partial colors**: `storefront_content_update` with `theme_tokens` now accepts any subset of the six colors (previously all six were required).
- **Background job status became platform-only** and unavailable to merchant or AI credentials.
- **Try it** is turned off for the Sedra App and Device APIs, which do not accept browser requests by design.
- New [Environments](/platform/environments/) page.

## 2026-11-28 (reports and deprecation headers)

- `reports.sales_summary` (MCP tool `reports_sales_summary`) now also returns `refunded` and `net_revenue`. Refunds are attributed to the order's date.
- Responses on earlier, non-Sedra paths now include `Deprecation: true` and a `Link` header pointing to the Sedra path. Those paths were retained for compatibility at that time.

## 2026-11-28 (update)

- **Sedra paths.** Every public endpoint now uses Sedra paths: `/sedra/agent`, `/sedra/app`, `/sedra/devices` and `/store/sedra/*`. Earlier paths were retained as aliases at the time. Use the Sedra paths for new integrations.
- **Sandbox payment ID** is now `pp_sedra_sandbox`. The earlier ID was retained for existing carts at the time.
- **Sign-in providers endpoint**: `GET /sedra/app/auth/providers` lists the sign-in methods enabled on the server.
- **Central identity removed from plans.** Authentication uses the mechanisms each API implements today (see [Authentication](/start/authentication/)).
- MCP OAuth scope is now `sedra`.
- Examples now use the **Midad Store** demo business.

## 2026-11-28

- **Developer portal launched** at developers.sedra.one: guides, interactive reference (Scalar), downloadable OpenAPI 3.1 contracts, MCP tool catalog, llms.txt.
- **Storefront API 2.23.1**: 26 allowlisted commerce operations plus 4 Sedra extensions (`/store/sedra/tenant`, `categories`, `orders`, `customers/link`).
- **Merchant Agent API 0.1.0**: 41 capabilities with `x-sedra-*` governance metadata.
- **Sedra App API 0.1.0** and **Device API 0.9.0 (preview)** contracts published.
- Credentials now use the `sdr_` prefix (`sdr_ai_`, `sdr_int_`, `sdr_dev_`). The earlier prefix remained valid at launch.
- Shared error responses renamed to `Sedra*` in the contracts (schema unchanged) to avoid clashes with other components in generated clients.
