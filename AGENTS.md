# Instructions for agents maintaining the Sedra developer portal

Scope: this repository only. The backend lives in `sfoulad/sedra` (folder `foulad/`), the iOS app in `sfoulad/sedra-ios` (owned by the Sedra-App agent; do not edit it from here).

## Golden rules

1. **Describe only what exists.** Use the status words Available, Preview, Sandbox only, Planned, Not implemented. Never present planned work as available.
2. **Never publish internal endpoints.** Public operations come only from `specs/allowlist.json`. Never add `/admin`, `/auth/dev`, backups, jobs, provider webhooks or human-only capabilities.
3. **Never commit secrets.** Examples read credentials from environment variables. Publishable keys (`pk_…`) are public; `sdr_*`/`fos_*` credentials are not.
4. **Do not edit generated files**: `specs/public/*`, `specs/source/agent-live.json`, `src/content/docs/ai/mcp-tools.mdx`, `public/openapi`, `public/mcp`, `public/vendor`.
5. **Keep Scalar unmodified and self-hosted.** No telemetry, no Scalar-hosted MCP/agent/proxy. The CSP only allows `connect-src 'self' https://api.sedra.one`.
6. **Design family**: Midad style (Figtree/Tajawal, black and white). Do not change the Sedra logo.
7. **Sedra names only** in anything published (guides, contracts, examples): Sedra, Sedra AI, Sedra MCP. Never name the upstream commerce engine or use legacy `foulad` names or paths; document `/sedra/...` and `/store/sedra/...` paths and `pp_sedra_sandbox`. `npm test` fails if a contract mentions them. Upstream attribution lives only in `NOTICE`.
8. **No central identity dependency.** Centralized identity / SSO is postponed. Document only the authentication each API implements today (Apple/Google app sign-in, API credentials, MCP OAuth, device signing, customer email/password). Do not present SSO as planned.

## When the backend changes

```bash
npm run sync:specs           # read specs/sync-report.json: held_back = new ops not yet public
# if an op should be public: add its operationId to specs/allowlist.json (reviewed PR)
npm run lint:specs && npm test && npm run test:contracts
npm run build && npm run check:links
```

Then update the guide that describes the behaviour and add an entry to `src/content/docs/platform/changelog.md`.
Hand-written contracts (`specs/source/app.yaml`, `device.yaml`, `storefront-sedra.yaml`) must match the backend routes; the live contract tests in `tests/contracts` check the important behaviour.

Note: PRs opened by `sync-specs` use the default token, so CI does not start on them automatically; push a commit or close/reopen to run it.

CI: `ci.yml` (lint, tests, live contracts, examples, build, links; oasdiff breaking-change check on PRs, bypass only with the `breaking-change-approved` label plus a changelog entry), `sync-specs.yml` (daily PR with contract changes). Merging to `main` deploys when `CLOUDFLARE_API_TOKEN` is configured.
