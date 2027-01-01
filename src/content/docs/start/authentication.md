---
title: Authentication and permissions
description: Choose the right credentials and diagnose missing access.
---

| Caller | Send | Keep it |
| --- | --- | --- |
| Storefront | `x-publishable-api-key` with the store’s `pk_…` | Browser or app |
| Signed-in shopper | Same key plus the customer bearer token where required | Shopper’s protected session |
| Server integration | `Authorization: Bearer` with an issued `sdr_int_…` | Server secret store |
| Assistant | [MCP OAuth](/ai/mcp/) or an approved `sdr_ai_…` server credential | Trusted client or server |
| Sedra app | First-party bearer session | Keychain |
| Simulated device | Device bearer, timestamp and nonce on changes | [Device storage](/build/devices/) |

Shopper login uses the [store’s enabled methods](/build/customer-accounts/). Email/password and guest checkout are disabled for shoppers. An MCP OAuth token is bound to its resource. Never send it to Agent REST.

## Verify a server credential

Obtain a credential from the authorized issuer for the intended business and minimum scopes. Start read-only. Run this privately with `platform:read`. Do not log the responses in shared systems.

```bash
set -eu
: "${SEDRA_API_KEY:?Load a server credential}"
for operation in platform.whoami tenants.list platform.capabilities; do
  curl -fsS "https://api.sedra.one/sedra/agent/invoke/$operation" \
    -H "Authorization: Bearer $SEDRA_API_KEY" \
    -H 'Content-Type: application/json' -d '{}'
  printf '\n'
done
```

1. Verify the returned identity and scopes. Select the intended `tenant` from the businesses listed and check `your_role`.
2. Match the operation to its scope and minimum role. For example, `catalog.products.search` needs `catalog:read` and at least `viewer`. The role order is `viewer`, `operator`, `manager`, `owner`.
3. Check `usable` and the live schema. Business permissions, vendor restrictions, connection mode, plan and feature flags can still block the action. A higher role cannot replace a missing credential scope.
4. Read the [approval rules](/ai/mcp-tools/). Some changes require approval only for certain inputs. Handle [pending results](/start/conventions/) even when the general approval flag is false.

For a lost credential, stop requests and ask the issuer to revoke and replace it. Remove old copies. Never put secrets in prompts, mobile bundles, source control or support tickets.

## First-party and interactive sign-in

The Sedra app reads `GET /sedra/app/auth/providers` before showing sign-in options. Its access token lasts 30 minutes. Serialize `POST /sedra/app/auth/refresh` and atomically replace the single-use refresh token (60-day lifetime). On failure, sign in again. Never merge identities by email alone.

For [ChatGPT](/ai/chatgpt/) or [Claude](/ai/claude/), the owner signs in and grants access on Sedra. Verify the business, permissions and expiry. Use the [OAuth flow](/ai/mcp/) for discovery, PKCE, refresh and revocation.
