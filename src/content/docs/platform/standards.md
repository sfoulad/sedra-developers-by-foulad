---
title: Documentation standards
description: Maintain the English and Arabic guides, examples and generated reference without exposing private contracts.
---

## Write for the task

Lead with who can perform the task, the environment and the required access. Give steps, a way to check the result and a recovery path. Use the current implementation and [approved public contracts](/platform/contracts/). If they disagree, flag the mismatch for review before recommending the operation.

| Status | Meaning |
| --- | --- |
| Available | Supported for the stated audience, subject to permissions and enabled features. |
| Preview | Limited or beta use. State what remains unverified. |
| Sandbox only | Simulated activity. Never describe test funds as money received. |
| Disabled | Switched off, even if the route remains in a contract. |
| Planned | Intended work without a release promise. |
| Not implemented | The feature has no supported implementation. |

## Keep both languages usable

- Match each guide in `src/content/docs/` with its Arabic edition under `ar/`. Keep the same route after the language prefix. Link to the reader's language where available.
- Use English left to right and Arabic right to left. Keep paths, code, identifiers and exact error codes unchanged in code formatting. Test keyboard navigation, focus, search and narrow layouts in both languages.
- Use the existing Figtree and Tajawal typography, Sedra logo, monochrome palette and light and dark themes. Give images meaningful alternative text.
- For standard Sedra errors, branch on `error.code` and, when present, `error.details.reason`. Show the appropriate `error.user_message` translation if provided. Document exceptions where a route uses another shape.

## Make and verify a change

1. Edit guide sources, runnable files in `examples/` or approved inputs in `specs/source/`. For contract updates, run `npm run sync:specs` and inspect the diff. Keep the reviewed allowlist, private data exclusions and Storefront overlays intact.
2. Regenerate outputs from source. Never edit `specs/public/`, download files, generated operation and MCP pages or bundled Scalar assets directly. Keep credential values in protected environment variables.
3. Run the relevant checks below with an authorised test business for live cases. Record skipped checks and the reason. Review the rendered site in both languages.
4. Add a dated [changelog entry](/platform/changelog/) with the affected audience, migration steps and release status. Submit a pull request for independent review. A merge to the default branch can trigger publication.

| Purpose | Command |
| --- | --- |
| Contract lint and offline tests | `npm run lint:specs` and `npm test` |
| Live response, contract, MCP and example checks | `npm run validate:responses` and `npm run test:contracts` |
| Generated Swift clients on macOS | `npm run test:swift` |
| Build, release checks and links | `npm run build`, `npm run test:dist` and `npm run check:links` |

The static portal uses Astro and Starlight with local search. Keep Scalar self-hosted and unmodified, preserve the [security settings](/platform/security/) and check the machine-readable exports at `/llms.txt`, `/llms-full.txt`, `/openapi/index.json` and `/mcp/tools.json`.
