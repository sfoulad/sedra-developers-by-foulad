---
title: Environments and safe testing
description: Choose the right business, service and credential before making a request.
---

Treat these hosts as live. A test business, a sandbox payment and a dry run protect different things. A sandbox payment can still leave an order, stock movement or notification in the selected business.

| Surface | Base URL | Access |
| --- | --- | --- |
| Storefront and Agent | `https://api.sedra.one` | Store key or server credential, depending on the route |
| Sedra App | `https://api.sedra.one/sedra/app` | First-party sessions |
| Device | `https://api.sedra.one/sedra/devices` | Preview, simulated devices |
| Sedra MCP | `https://mcp.sedra.one` | Authorize the exact resource. Existing `/mcp` grants stay on that path. |

1. Obtain an authorized test business and separate test credentials. Use fictional products and customer details. If you have no test business, use the downloaded schemas and local fixtures.
2. Read the business identity and currency first. Stop if either differs from what you expected. Scope caches and saved cursors to this business and identity.
3. Check the [feature status](/platform/status/). Start with reads. Use `dry_run` only where the contract supports it. Check the response before trying a write.
4. For payments, verify the provider and mode offered for this business. Never use a real card or initiate a transfer in a test.

A URL, an example key or an API version alone cannot establish a sandbox. See [authentication](/start/authentication/) and [payments](/build/payments/).
