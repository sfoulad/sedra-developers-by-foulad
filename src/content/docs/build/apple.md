---
title: Apple apps (Swift)
description: Call Sedra from iOS, iPadOS and macOS apps, and the status of generated Swift clients.
---

## Which API your app should use

| App | API | Credential |
| --- | --- | --- |
| A shopping app for one business | [Storefront API](/reference/storefront/) | The business's publishable key, plus the shopper's customer token |
| The Sedra merchant app | [Sedra App API](/reference/app/) | App session from an enabled provider |
| An internal tool for one merchant | Do not call the Merchant Agent API from the app. Put a small server in between that holds the `sdr_int_` credential. | – |

## URLSession example

Choose the Swift tab in [Code examples](/build/examples/). It reads the business and lists products with `async`/`await` and `Decodable`, with no dependencies.

## Sign in for the Sedra app

Read `GET /sedra/app/auth/providers` first and offer only enabled methods. For Apple, pass the SHA-256 of a random nonce to Apple and submit the raw `nonce` and `identity_token` to `POST /sedra/app/auth/apple`. For Google Sign-In on iOS, send `id_token` to `POST /sedra/app/auth/google`.

Keep the returned `access_token` and `refresh_token` in the Keychain. Send the 30-minute access token as `Authorization: Bearer`. Serialize calls to `POST /sedra/app/auth/refresh` and replace both tokens together. Reusing a rotated refresh token revokes the session. Use `GET /sedra/app/me` to determine the person's role and memberships.

## Merchant View

A person can be a platform administrator and a member of a business. In Merchant View, send `X-Sedra-Context: merchant` on every request. Authorization then uses only the person's membership role (owner, manager, operator, viewer) and vendor seat. A business they are not a member of returns `403` with `error.code: "not_a_member"`. `/businesses/{tenant}/experience` returns `context: "merchant"` and the membership role. Without the header, platform administrators keep their platform role (`context: "platform"`).

## Website address

Owners can check an address with `GET /sedra/app/website-address?address=…&tenant=…` and save it with `POST /sedra/app/businesses/{tenant}/website/address`. Read `url` from `GET /sedra/app/businesses/{tenant}/website` for the public link. See [custom domains](/build/themes/).

## Test businesses

Each business in `GET /sedra/app/me` has `is_test_business`. When it is `true`, the business exists only for automated testing. Show a clear "Test" label, keep it out of merchant counts and summaries, and never present it as a real merchant. Real businesses always return `false`.

## Generating Swift clients

We evaluated Apple's [Swift OpenAPI Generator](https://github.com/apple/swift-openapi-generator) against Sedra's contracts. See the results below.

Re-tested on 2026-11-28 after the Storefront contract corrections, with swift-openapi-generator 1.14.4,
swift-openapi-runtime 1.13.4 and swift-openapi-urlsession 1.4.0 (Swift 6.4, macOS). CI repeats this on
every change (`tests/swift`).

| Contract | Generates | Compiles | Live decoding | Verdict |
| --- | --- | --- | --- | --- |
| [Sedra App API](/openapi/app.json) | Yes, no warnings | Yes | `appAuthProviders()` decodes. `appMe()` without a session returns a typed `401` | **Suitable** |
| [Storefront API](/openapi/storefront.json) | Yes | Yes | Regions, products (default and expanded `fields`), product detail, cart creation and line items all decode | **Suitable**, with the date setting below |
| [Merchant Agent API](/openapi/agent.json) | Not used in apps on purpose | – | – | Server-side only |

**Required client setting.** Sedra timestamps include milliseconds (`2026-11-28T09:43:27.495Z`). Configure
the generated client with the fractional-seconds transcoder, to read them.

```swift
import OpenAPIRuntime
import OpenAPIURLSession

let client = Client(
  serverURL: try Servers.Server1.url(),
  configuration: Configuration(dateTranscoder: .iso8601WithFractionalSeconds),
  transport: URLSessionTransport()
)
```

- Storefront entities are **field-selectable** (`?fields=`), so their properties are optional in generated
  types. Response envelopes such as `{ product }` or `{ products, count }` remain required.
- Storefront models use `allOf`, so generated types expose parts as `value1`, `value2` (for example `response.value2.products`).
- Supply the required publishable key with `headers: .init(xPublishableApiKey: …)`.

Use this minimal `openapi-generator-config.yaml` to generate a public client.

```yaml
generate: [types, client]
accessModifier: public
namingStrategy: idiomatic
```

:::note[No official Swift SDK yet]
Sedra does **not** publish a Swift SDK today. Use URLSession directly or generate a client from the [OpenAPI downloads](/reference/downloads/).
:::

## My Profile

Signed-in people (any role) can manage their profile through the Sedra App API.

- `GET` and `PATCH /sedra/app/me/profile` read and update the name, display name, contact phone, language and notification preferences by category. Push notifications honour these preferences.
- `POST /sedra/app/me/avatar` uploads a photo as base64. Use PNG, JPEG or WebP up to 2 MB. The server checks the content. `DELETE` removes it.

Linked sign-in methods, sessions and account deletion are handled inside the Sedra app and are not part of the public API.

When available, show `user_message` (`en`, `ar`) to the person. Keep using `code` and `details.reason` in your logic.

