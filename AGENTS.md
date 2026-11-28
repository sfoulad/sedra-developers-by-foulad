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

## CI/CD

- `ci.yml`: lint, safety tests, live response validation, live contract + MCP + example tests (skips are listed in the job summary and as warnings), Swift generated-client job (macOS), build, release gate (`tests/dist.test.mjs`), link check; oasdiff breaking-change check on PRs and on dispatched sync branches; daily scheduled drift run.
- Deploy (push to `main`): records the current version, deploys, verifies the release (`scripts/verify-release.mjs`: commit in `/version.json`, key URLs, CSP, HSTS) and rolls back automatically if verification fails. The job summary says DEPLOYED, SKIPPED (no Cloudflare credentials) or FAILED.
- `sync-specs.yml`: daily contract sync PR; it starts `ci.yml` on the PR branch explicitly (PRs opened with `GITHUB_TOKEN` cannot trigger workflows themselves).
- `rollback.yml`: manual rollback to the previous or a given version, followed by verification.
- Storefront corrections: `npm run overlay:build` (evidence overlay) and `specs/overlays/storefront.manual.overlay.json` (reviewed fixes). Never edit `specs/source/medusa-store-*.yaml`.
- Private contracts: `npm run private:preview -- <file>` renders locally into `.private/`; they must never be added to this repository.
