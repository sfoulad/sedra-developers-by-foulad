---
title: Download OpenAPI
description: Versioned OpenAPI 3.1 contracts for every public Sedra API.
---

| API | Audience | Version | Contract | Reference |
| --- | --- | --- | --- | --- |
| Storefront API | Storefronts, shopping apps | 2.23.1 | [JSON](/openapi/storefront.json) · [YAML](/openapi/storefront.yaml) | [Open](/reference/storefront/) |
| Merchant Agent API | Integrations, AI assistants (server-side) | 0.1.0 | [JSON](/openapi/agent.json) · [YAML](/openapi/agent.yaml) | [Open](/reference/agent/) |
| Sedra App API | First-party Sedra app | 0.1.0 | [JSON](/openapi/app.json) · [YAML](/openapi/app.yaml) | [Open](/reference/app/) |
| Device API | Vending machines (preview) | 0.9.0 | [JSON](/openapi/device.json) · [YAML](/openapi/device.yaml) | [Open](/reference/device/) |

All contracts list `https://api.sedra.one` (development) as the server. A machine-readable index is at [`/openapi/index.json`](/openapi/index.json).

Sedra-specific metadata is in `x-sedra-*` extensions: `x-sedra-capability`, `x-sedra-mcp-tool`, `x-sedra-action` (`read`, `write`, `sensitive`), `x-sedra-min-role`, `x-sedra-requires-approval`, `x-sedra-supports-dry-run`, `x-sedra-vendor-aware`, `x-sedra-untrusted-content` and `x-sedra-upstream`.
