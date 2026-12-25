# Sedra Developer Portal: delivery report (final review, 2026-11-28)

Live: https://developers.sedra.one · Repo: sfoulad/sedra-developers-by-foulad (public) ·
Private contracts: sfoulad/sedra-internal-contracts (private) · Backend: sfoulad/sedra

## Implemented improvements

| Area | What changed |
| --- | --- |
| Storefront accuracy | Evidence-based overlay (`specs/overlays/storefront.overlay.json`, 176 actions: 135 nullable properties, 37 field-selectable `required` lists removed) + reviewed manual overlay. Upstream description untouched. |
| Response validation | `npm run validate:responses`: 16/16 live responses (catalog, product, regions, cart, items, address, shipping, payment session) validate against the published schemas. Runs in CI and daily. Never completes orders or creates customers. |
| Lint | 18 warnings → 0. Fixes: 4xx responses on 8 operations, `oneOf`→`anyOf`, example type, and a real backend bug (theme tokens required all six colours). |
| MCP contract | Catalog now in MCP shapes (flattened inputs + gateway fields), includes `current_business`, explains per-credential availability. Live `tools/list` contract test per credential. Gateway lists only usable tools. `jobs.status` made platform-only (was visible to merchant credentials). |
| CI/CD | Sync PRs start CI via `workflow_dispatch`; deploy records the rollback target, verifies the release (`/version.json` commit, key URLs, CSP, HSTS, 404) and rolls back automatically; job summary says DEPLOYED / SKIPPED / FAILED; skipped authenticated tests are listed as warnings; manual `rollback.yml`; daily drift run; Swift job on macOS. |
| Security | Try it disabled (with explanation) for App and Device APIs; release gate (`tests/dist.test.mjs`) blocks internal contracts, admin routes and credentials from any published file; backend e2e write suites refuse non-local targets without `ALLOW_DEMO_MUTATIONS=1`. |
| Environments | New Environments page; development vs not-yet-commercial production; sandbox payments visible; contract servers marked development. |
| Private admin contract | Moved to private repo with `x-sedra-audience: internal`; removed from public repo and docs; local-only `npm run private:preview`. |
| Licensing | Scalar MIT licence shipped at `/vendor/scalar/LICENSE.txt`; `/THIRD-PARTY-NOTICES.txt` (Scalar, upstream engine MIT, Astro, Starlight, Expressive Code, Pagefind, starlight-llms-txt); NOTICE updated; backend keeps upstream LICENSE verified in CI. Footer: "Sedra, a Foulad company". |

## Test results (2026-11-28, production)

| Suite | Result |
| --- | --- |
| Redocly lint (4 contracts) | valid, 0 warnings |
| Safety + release gate (`npm test`) | 13/13 |
| Live response validation | 16/16 |
| Live contract + examples | pass (authenticated examples skipped in CI until secrets are set; pass locally) |
| MCP contract (live tools/list) | 3 credentials (operator, read-only, finance): names, schemas, annotations, approval notes, availability all match |
| Swift generated clients | App + Storefront generate, compile and decode live responses (7/7 checks) |
| Backend unit | 39 |
| Backend acceptance (local) | 49/49 platform, 36/36 app |
| Release verification | "Release verified" on developers.sedra.one |
| Browser (Scalar) | Requests go only to api.sedra.one (401 with a dummy token); token not in localStorage/sessionStorage/cookies/IndexedDB/console; gone after reload; Cloudflare beacon blocked by CSP; App/Device have no test controls |

## Remaining limitations

- Deploy from CI and authenticated CI tests are SKIPPED until GitHub secrets are added (see below). Production is deployed manually and verified.
- The admin contract still exists in the public repo's git history (commit 6c662f50eb); history was not rewritten.
- Claude and Claude Code are documented but not tested end to end here (local Claude Code login expired). ChatGPT was connected and read-tested on 2026-12-25 (see the Connect ChatGPT guide). Tested client: official MCP TypeScript SDK.
- Cloudflare Web Analytics is auto-injected on the sedra.one zone; the portal CSP blocks it. Turning it off is a zone setting (owner decision).
- Storefront overlay is evidence-based: fields never observed as null in demo data may still be null in rare cases; CI validation detects this.
- Development environment only; no commercial production yet.

## Required GitHub secrets (repo sfoulad/sedra-developers-by-foulad, environment `production` for Cloudflare)

| Secret | Value | Minimum permissions |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Custom API token | Account `0d28521e…` → Workers Scripts: Edit; Zone `sedra.one` → Workers Routes: Edit |
| `CLOUDFLARE_ACCOUNT_ID` | `0d28521e53f71a05303f00d11fc4cb35` | – |
| `SEDRA_DOCS_READONLY_KEY` | A read-only `sdr_int_`/`sdr_ai_` credential, viewer on `midad-store` | read-only scopes |
| `SEDRA_MCP_TEST_KEYS` | Comma-separated read-only (and optionally approval-only) AI credentials | no write scopes |

## Outstanding external dependencies

Cloudflare API token creation (owner), GitHub secrets (owner), live payment provider agreements, a production environment decision.
