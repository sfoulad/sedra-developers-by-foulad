---
title: Apple apps (Swift)
description: Call Sedra from iOS, iPadOS and macOS apps, and the status of generated Swift clients.
---

## Which API your app should use

| App | API | Credential |
| --- | --- | --- |
| A shopping app for one business | [Storefront API](/reference/storefront/) | The business's publishable key, plus the shopper's customer token |
| The Sedra merchant and admin app | [Sedra App API](/reference/app/) | App session from Sign in with Apple or Google |
| An internal tool for one merchant | Do not call the Merchant Agent API from the app. Put a small server in between that holds the `sdr_int_` credential. | – |

## URLSession example

A complete, tested example is in [Code examples](/build/examples/#swift). It reads the business and lists products with `async`/`await` and `Decodable`, with no dependencies.

## Sign in for the Sedra app

The Sedra app signs in with **Sign in with Apple** or **Google Sign-In**. It sends the provider's ID token to `POST /sedra/app/auth/apple` (with the raw nonce whose SHA-256 was given to Apple) or `POST /sedra/app/auth/google`. Sedra verifies the token (signature, issuer, audience, expiry, nonce) and returns:

- `access_token`: 30-minute session token for `Authorization: Bearer`,
- `refresh_token`: single-use. Every refresh returns a new one; reusing an old one revokes the whole session.

Store both in the Keychain. `GET /sedra/app/me` tells the app which experience to show: `super_admin`, `merchant` or `applicant`.

## Merchant View

A person can be a platform administrator and a member of a business. In Merchant View, send `X-Sedra-Context: merchant` on every request. Authorization then uses only the person's membership role (owner, manager, operator, viewer) and vendor seat. A business they are not a member of returns `403` with `error.code: "not_a_member"`. `/businesses/{tenant}/experience` returns `context: "merchant"` and the membership role. Without the header, platform administrators keep their platform role (`context: "platform"`).

## Website address

Every business has a free address `https://sedra.one/{address}` (`GET /businesses/{tenant}/website/address`). Owners can choose another one: check it with `GET /website-address?address=…&tenant=…`, then `POST …/website/address`. The old address redirects. Use `url` from `GET …/website` as the public link: it is the primary custom domain when one is active, otherwise the address.

## Test businesses

Each business in `GET /sedra/app/me` has `is_test_business`. When it is `true`, the business exists only for automated testing. Show a clear "Test" label, keep it out of merchant counts and summaries, and never present it as a real merchant. Real businesses always return `false`.

## Generated Swift clients: evaluation

We evaluated Apple's [Swift OpenAPI Generator](https://github.com/apple/swift-openapi-generator) against Sedra's contracts. See the results below.

Re-tested on 2026-11-28 after the Storefront contract corrections, with swift-openapi-generator 1.14.4,
swift-openapi-runtime 1.13.4 and swift-openapi-urlsession 1.4.0 (Swift 6.4, macOS). CI repeats this on
every change (`tests/swift`):

| Contract | Generates | Compiles | Live decoding | Verdict |
| --- | --- | --- | --- | --- |
| [Sedra App API](/openapi/app.json) | Yes, no warnings | Yes | `appAuthProviders()` decodes; `appMe()` without a session returns a typed `401` | **Suitable** |
| [Storefront API](/openapi/storefront.json) | Yes | Yes | Regions, products (default and expanded `fields`), product detail, cart creation and line items all decode | **Suitable**, with the date setting below |
| [Merchant Agent API](/openapi/agent.json) | Not used in apps on purpose | – | – | Server-side only |

**Required client setting.** Sedra timestamps include milliseconds (`2026-11-28T09:43:27.495Z`). Configure
the generated client with the fractional-seconds transcoder, or date decoding fails:

```swift
import OpenAPIRuntime
import OpenAPIURLSession

let client = Client(
  serverURL: try Servers.Server1.url(),
  configuration: Configuration(dateTranscoder: .iso8601WithFractionalSeconds),
  transport: URLSessionTransport()
)
```

Other notes:

- Storefront entities are **field-selectable** (`?fields=`), so their properties are optional in generated
  types; response envelopes such as `{ product }` or `{ products, count }` are not.
- Storefront models use `allOf`, so generated types expose parts as `value1`, `value2` (for example `response.value2.products`).
- The publishable key is a required header parameter: `headers: .init(xPublishableApiKey: …)`.

Minimal `openapi-generator-config.yaml`:

```yaml
generate: [types, client]
accessModifier: public
namingStrategy: idiomatic
```

:::note[No official Swift SDK yet]
Sedra does **not** publish a Swift SDK today. The Sedra app team keeps a private Swift client for the App API; it is not a supported public package. Until an SDK is released and tested, use URLSession directly or generate a client from the [OpenAPI downloads](/reference/downloads/).
:::

## My Profile

Signed-in people (any role) can manage their profile through the Sedra App API:

- `GET` and `PATCH /sedra/app/me/profile` read and update the name, display name, contact phone, language and notification preferences by category. Push notifications honour these preferences.
- `POST /sedra/app/me/avatar` uploads a photo as base64: PNG, JPEG or WebP, at most 2 MB, checked by content. `DELETE` removes it.

Linked sign-in methods, sessions and account deletion are handled inside the Sedra app and are not part of the public API.

Errors include `user_message` (`en`, `ar`) for display. Keep using `code` and `details.reason` in your logic.

