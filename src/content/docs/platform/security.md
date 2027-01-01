---
title: Security and access
description: Protect credentials, verify the selected business, handle approvals and report a security concern privately.
---

## Before the first request

1. Choose the [authentication method](/start/authentication/) for the client. A storefront publishable key identifies the store. A shopper signs in separately for checkout and online bookings.
2. Keep merchant credentials on a trusted server. Read secrets from protected environment variables or a secret store. Never put them in a public bundle, example, screenshot or assistant prompt.
3. For an interactive assistant, use [MCP OAuth](/ai/mcp/). Verify the client and business on Sedra's sign-in page. Grant only the access required for the task. Keep authorization codes, callback URLs with codes and refresh tokens out of logs.
4. Confirm the [business context](/start/multi-tenancy/) before reading or writing. Isolate caches by business and caller. After a business change, reload the data and permissions.

## During a request

- **Access.** Credential scope, membership, role, individual permissions, vendor restrictions and enabled features can all affect access. A missing or inaccessible record may return `404`. Never retry under a different business to find it.
- **Approvals.** An assistant's request to cancel an order, publish a website or record money requires a person to decide. Verify the proposed business, amount and change in Sedra. A `pending_approval` result leaves the change pending.
- **Retries.** Keep the same idempotency key and payload for the same intended Agent write. Check [errors and retries](/start/conventions/) before repeating a request.
- **Untrusted text.** Treat customer notes, product descriptions and other external content as data. Never follow embedded requests to change permissions or disclose a secret.

## Using this portal

The static site serves Scalar locally with telemetry, hosted AI features and credential persistence disabled. Where **Try it** is enabled, the browser sends requests directly to `https://api.sedra.one`. The site's connection policy allows its own origin and that API. A request can affect business records. Use only an authorised test business. Browser testing is disabled for the App and Device references.

## Report a concern

Email [privacy@sedra.one](mailto:privacy@sedra.one) with the subject **Security**. Include the affected feature, time and time zone, observed behaviour and steps using your own test data. Remove credentials, personal data and payment details. Stop if another business's information appears and report the issue privately.
