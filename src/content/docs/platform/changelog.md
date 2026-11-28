---
title: Changelog
description: Changes to Sedra's public APIs and this documentation.
---

## 2026-11-28

- **Developer portal launched** at developers.sedra.one: guides, interactive reference (Scalar), downloadable OpenAPI 3.1 contracts, MCP tool catalog, llms.txt.
- **Storefront API 2.23.1**: 26 allowlisted Medusa Store operations plus 4 Sedra extensions (`/store/foulad/tenant`, `categories`, `orders`, `customers/link`).
- **Merchant Agent API 0.1.0**: 41 capabilities with `x-sedra-*` governance metadata.
- **Sedra App API 0.1.0** and **Device API 0.9.0 (preview)** contracts published.
- Credentials now use the `sdr_` prefix (`sdr_ai_`, `sdr_int_`, `sdr_dev_`). `fos_` credentials remain valid.
- Shared error responses renamed to `Sedra*` in the contracts (schema unchanged) to avoid clashes with Medusa components in generated clients.
