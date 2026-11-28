---
title: Environments
description: Which Sedra services are deployed today, what is commercially available, and how environments will be added.
---

:::caution[Development only]
Everything documented here runs in a **development environment** with demo businesses. Sedra is **not yet commercially available**: there is no production environment, no service-level commitment, and payments are **sandbox only**. Demo data may be reset at any time.
:::

## What is deployed

| Service | URL | Environment | Status |
| --- | --- | --- | --- |
| REST APIs (Storefront, Merchant Agent, Sedra App, Device) | `https://api.sedra.one` | Development | Deployed, demo data |
| Sedra MCP | `https://mcp.sedra.one/mcp` | Development | Deployed, demo data |
| Storefronts | `midad.sedra.one`, `market.sedra.one` (Sedra Marketplace) | Development | Deployed, demo data |
| Payments | `pp_sedra_sandbox` | Sandbox | No real money; no live provider connected |
| Developer portal | `https://developers.sedra.one` | Public documentation | Live |

## What "development" means for you

- Use the demo publishable keys and demo credentials only. Never send real customer or payment data.
- Endpoints, limits and data can change; changes are announced in the [changelog](/platform/changelog/) and breaking changes are checked in CI.
- Write operations you run with your own credential act on real records **in this development environment**. Prefer `dry_run: true`.

## Future environments

When Sedra launches commercially, the contracts will list several servers, for example:

| Environment | Intended use |
| --- | --- |
| Sandbox | Integration testing with test data and sandbox payments |
| Production | Live businesses and real payments |

Each will have its own base URL, its own credentials (credentials will never work across environments) and its own MCP endpoint. Until they are announced here, treat every URL on this site as development. No such environments exist yet.
