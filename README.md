# Sedra Developers by Foulad

Source of **https://developers.sedra.one**: the developer portal for [Sedra](https://sedra.one) (سيدرا), the multi-business commerce platform by Foulad.

- Guides: Astro + Starlight (local Pagefind search, light/dark, RTL-ready)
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
npm run test:contracts  # live contract tests + runnable examples (development API)
npm run dev             # local site
npm run build && npm run check:links
npm run deploy          # build + wrangler deploy (needs Cloudflare login or CLOUDFLARE_API_TOKEN)
```

Rollback: `npx wrangler rollback` (or `npx wrangler deployments list` then `npx wrangler rollback <version-id>`).

## Maintaining

Read [`AGENTS.md`](AGENTS.md) and the [documentation standards](https://developers.sedra.one/platform/standards/).

## License

Documentation and code in this repository: MIT. Scalar is MIT-licensed by Scalar, Inc. Medusa's Store API description is MIT-licensed by Medusa.
