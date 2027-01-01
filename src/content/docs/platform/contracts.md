---
title: API contracts
description: How to read Sedra’s public specifications, trace an operation to its source and review schema changes.
---

Find the HTTP method, path and authentication in the [operation index](/reference/operations/). Use the corresponding [OpenAPI 3.1 download](/reference/downloads/) for parameter types, request bodies and responses. Check [availability](/platform/status/) separately. A contract can describe a disabled route for compatibility or an API reserved for the Sedra app.

## Sources and boundaries

| Contract | How the portal builds it |
| --- | --- |
| Merchant Agent | Sedra generates a description from its capability registry. The sync keeps reviewed operations in `specs/allowlist.json` and excludes capabilities reserved for people or the platform. |
| Storefront | A reviewed subset of the Store contract (2.23.1), corrected with overlays, plus the Sedra extensions in `specs/source/storefront-sedra.yaml`. |
| Sedra App and Device | Maintainers describe the respective routes in `specs/source/app.yaml` and `specs/source/device.yaml`. The app contract is for the first-party client. Device support is a preview. |
| MCP | The [tool catalogue](/ai/mcp-tools/) maps published Agent operations to tool arguments and adds session helpers. Use [MCP discovery](/ai/mcp/) for the tools and input schemas your connection actually offers. |

The [OpenAPI index](/openapi/index.json) gives each contract's version and download URLs. In Agent operations, read the `x-sedra-*` fields for the action, scope, role and approval rules. A particular change can require additional approval. Check the returned status before recording success.

## Why the Storefront schema uses overlays

A request using `fields` can omit a property. A selected property can also have the value `null`. Code that decodes responses must handle those cases separately.

- `specs/overlays/storefront.overlay.json` records corrections based on observed catalogue and cart responses. Maintainers can regenerate it with `npm run overlay:build` against designated test businesses. The cart flow stops before order completion.
- `specs/overlays/storefront.manual.overlay.json` records reviewed corrections, including examples and overlapping request shapes that accept `anyOf`.
- Sync applies both overlays to the inherited schema and fails if a target disappears. Keep the inherited file unchanged.

## How a change reaches the reference

1. Run `npm run sync:specs` to rebuild the contracts. Review the counts in `specs/sync-report.json`. New unapproved Agent operations stay out of public output. Keep their names and the full source snapshot private.
2. Review every changed operation, security requirement and example. Update both languages and the [changelog](/platform/changelog/). Run the [documentation checks](/platform/standards/).
3. CI compares contracts with the base branch using `oasdiff` on applicable pull requests. Review removals, new required inputs, authentication changes and type changes for migration impact. Check which authenticated tests actually ran.
4. The site build generates JSON and YAML, the interactive reference and the bilingual indexes. Release checks scan the output for private material and broken internal links. Building a branch does not activate an API.

Use each contract's `info.version` alongside the actual schema diff. Check `deprecated` and the operation description before adopting a route. An earlier changelog entry alone cannot establish current support.
