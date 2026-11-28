---
title: Authentication
description: The credentials Sedra uses, who gets each one, and where it is allowed to live.
---

Sedra uses a different credential for each kind of caller. **Never reuse one for another purpose.**

| Caller | Credential | Where it may live | Used with |
| --- | --- | --- | --- |
| Storefront or shopping app | Publishable key `pk_…` | Anywhere, including browsers and apps. It is not a secret. | Storefront API |
| Shopper | Customer token (JWT) from `POST /auth/customer/emailpass` | The shopper's device | Storefront API (account, orders) |
| Merchant integration | `sdr_int_…` | Your server only | Merchant Agent API |
| AI assistant | `sdr_ai_…`, or an OAuth token issued by the MCP server | The MCP client or your server | MCP, Merchant Agent API |
| Sedra Apple app | App session (30-minute JWT + rotating refresh token) after Sign in with Apple or Google | The app's Keychain | Sedra App API |
| Vending machine | `sdr_dev_…` plus signed timestamp and nonce headers | The device's secure storage | Device API |

Credentials issued before the `sdr_` prefix keep working.

## Getting a merchant or AI credential

Credentials are issued by a person, never by an API call from an integration or AI:

- Today a **business owner or a Sedra operator** issues `sdr_int_` and `sdr_ai_` credentials in the Sedra console, choosing the business, the role (viewer, operator, manager, owner) and read-only or operator permissions.
- The secret is shown **once**. Sedra stores only a hash.
- Revoking a credential takes effect on the next request.
- Self-service issuing from the Sedra app is planned and not available yet.

Send it as a bearer token:

```bash
curl -X POST https://api.sedra.one/sedra/agent/invoke/platform.whoami \
  -H "Authorization: Bearer $SEDRA_API_KEY" \
  -H "content-type: application/json" -d '{}'
```

## Roles

Each credential acts as a member of one or more businesses with a role. Every capability declares the minimum role it needs:

`viewer` (read) → `operator` (day-to-day writes) → `manager` (prices, promotions, refunds requests) → `owner` (team and settings).

A marketplace **vendor** seat is limited further: it only sees and changes the vendor's own products and order shares.

## Sedra app sign-in

The Sedra app signs people in with **Sign in with Apple** or **Google Sign-In**. The server verifies the provider's ID token (signature, issuer, audience, expiry and nonce) and issues a Sedra session:

| Token | Lifetime | Notes |
| --- | --- | --- |
| `access_token` | 30 minutes | `Authorization: Bearer` on App API calls |
| `refresh_token` | 60 days, single use | `POST /sedra/app/auth/refresh` returns a new pair. Reusing an old refresh token revokes the session. |

`GET /sedra/app/auth/providers` returns the sign-in methods enabled on the server, so the app can show the right buttons. One person has one Sedra account. Apple and Google identities are linked to the same account only when the provider has verified the email address.

## MCP sign-in

The MCP server is an OAuth 2.1 authorization server (PKCE S256, dynamic client registration, protected-resource metadata). When an AI client connects, the authorization page asks once for an `sdr_ai_` credential, then gives the client its own OAuth token. Clients that support custom headers can send the `sdr_ai_` credential as a Bearer token instead. See [MCP server](/ai/mcp/).

## Devices

Vending machines authenticate with an `sdr_dev_` credential plus a signed timestamp on every request and a single-use nonce on every change. See [Vending and POS](/build/devices/#request-signing).

## Single sign-on

Sedra does not offer single sign-on across products today, and none is scheduled. Shoppers already have one Sedra customer account that works at every Sedra store, and a signed-in customer can be carried to another Sedra store with a one-time handoff code (see [Sign-in across Sedra stores](/build/storefronts/#sign-in-across-sedra-stores)). That is a token exchange between Sedra stores, not a separate identity provider. Sign-in is built so that a central identity provider (OpenID Connect) can be added later as one more sign-in method, without changing sessions, roles or any API in these docs.

## What never to do

- Never put an `sdr_int_` or `sdr_ai_` credential in a website, a mobile app or a shopping assistant. Use the Storefront API with a publishable key there.
- Never paste a credential into a public issue, chat or prompt. If you did, ask the issuer to revoke it.
