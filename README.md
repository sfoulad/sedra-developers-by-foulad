# Sedra Developers

Source of **https://developers.sedra.one**: the developer portal for [Sedra](https://sedra.one) (سيدرا), the multi-business commerce platform with Sedra AI and Sedra MCP.

- Guides: Astro + Starlight (local Pagefind search, light/dark, English and Arabic, RTL)
- Interactive API reference: [Scalar](https://github.com/scalar/scalar) `@scalar/api-reference` (self-hosted npm build, unmodified; telemetry, hosted MCP and AI agent disabled; no proxy)
- Contracts: OpenAPI 3.1 in `specs/public`, built from reviewed sources and an allowlist
- AI-readable: `/llms.txt`, `/llms-full.txt`, `/openapi/index.json`, `/mcp/tools.json`
- Hosting: Cloudflare Workers static assets (no server code), strict CSP

## Commands

```bash
npm ci
npm run sync:specs      # pull live backend contract, apply allowlist, rebuild specs/public
npm run lint:specs      # Redocly
npm test                # offline safety tests (no internal endpoints, no secrets, allowlist)
npm run test:contracts  # live contract tests + runnable examples on a designated test business
npm run dev             # local site
npm run build && npm run test:dist && npm run check:links
npm run validate:responses -- --read-only
```

Rollback: `npx wrangler rollback` (or `npx wrangler deployments list` then `npx wrangler rollback <version-id>`).

## Maintaining

See the [January review and verification steps](docs/portal-review-2027-01-01.md). Use Node.js 22.22+, Bash, cURL, jq and Python 3. Set credentials through the environment. The full response suite exercises a cart flow. Use a designated test business.

Read [`AGENTS.md`](AGENTS.md) and the [documentation standards](https://developers.sedra.one/platform/standards/).

## License

Documentation and code in this repository: MIT. Third-party notices: [`NOTICE`](NOTICE).
