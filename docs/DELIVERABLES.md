# Sedra Developer Portal: delivery report (2026-11-28)

## URLs
| | |
| --- | --- |
| Portal | https://developers.sedra.one (Workers fallback: https://sedra-developers.sameh-0d2.workers.dev) |
| References | /reference/storefront/, /reference/agent/, /reference/app/, /reference/device/ |
| Contracts | /openapi/index.json, /openapi/{storefront,agent,app,device}.{json,yaml} |
| AI-readable | /llms.txt, /llms-full.txt, /llms-small.txt, /mcp/tools.json |
| Repo | https://github.com/sfoulad/sedra-developers-by-foulad (public) |

## Verification matrix
| Check | Result |
| --- | --- |
| Redocly lint (4 contracts) | 0 errors (18 warnings, upstream Medusa examples and composition) |
| Offline safety tests | 8/8 |
| Live contract tests | 8/8 |
| Examples: cURL, TypeScript, Python, Swift (storefront) | Pass (live) |
| Examples: cURL, TypeScript, Python (agent, read-only credential) | Pass locally; CI skips until `SEDRA_DOCS_READONLY_KEY` secret is set |
| Swift OpenAPI Generator | App API: generates, compiles, live typed 401. Storefront: compiles, live decode fails (upstream Medusa nullability) |
| Site build | 27 pages, Pagefind search, sitemap, link check 100 files OK |
| Browser | Desktop + 375px mobile, light + dark, search, no horizontal scroll, no CSP errors from site code |
| Security headers | CSP (hash-based scripts, `wasm-unsafe-eval` for search only, connect-src self + api.sedra.one), HSTS, XFO DENY, nosniff, Permissions-Policy |
| Try-it | Storefront 200 and Agent 401 from developers.sedra.one origin (CORS allowlist); proxy.scalar.com blocked |
| GitHub CI | ci: green; sync-specs: green ("No contract changes") |

## Backend changes
- `/foulad/agent*` CORS for `DOCS_CORS` origins only (default https://developers.sedra.one), no credentials mode (commit cf084e2019).
- Railway `STORE_CORS`, `AUTH_CORS` += https://developers.sedra.one.
- Site draft `/developers*` now 301 to the portal; backend docs point to the portal (commit 49a9f4aa99).

## Known limitations
- Deploy from CI needs `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` secrets; until then deploy with `npm run deploy`.
- PRs opened by the sync workflow use `GITHUB_TOKEN`, so CI does not auto-run on them; close/reopen or push to trigger.
- Contracts are snapshots of the development environment only. No staging/production servers yet.
- App and Device APIs have no browser CORS (Try-it shows the request but browsers block it) by design.
- Cloudflare Web Analytics auto-injection on the zone is blocked by the portal CSP (intended: no analytics).
- English only; RTL-ready layout.

## Cost
$0 added: Workers static assets (included in Workers Paid), public repo Actions minutes free, no Scalar/AI subscriptions, no Railway containers.

## How other agents maintain it
See `AGENTS.md` (also `CLAUDE.md`) and https://developers.sedra.one/platform/standards/.

## Update 2026-11-28: authentication and naming
- Central identity (Foulad ID) removed as a dependency from backend, MCP gateway and all docs; unreleased provider deleted.
- App sign-in is a pluggable provider registry (`GET /sedra/app/auth/providers`); SSO can be added later as one more provider.
- All public paths documented as `/sedra/...` and `/store/sedra/...` (legacy paths remain as backend aliases); sandbox payment id `pp_sedra_sandbox`; MCP OAuth scope `sedra`.
- Public contracts and site contain no upstream-engine or Foulad names (enforced by `npm test`); examples use the Midad Store demo.
- Verified on production: platform acceptance 48/48 and app acceptance 26/26 on /sedra paths, MCP + OAuth 8/8, storefronts 8/8, portal safety 9/9, live contracts and examples 14/14.
