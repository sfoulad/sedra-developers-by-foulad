---
title: Security model
description: How Sedra protects businesses, customers and credentials, and how to report a problem.
---

## Principles

- **Least privilege.** Every credential belongs to specific businesses with a role. Every capability declares the scope and minimum role it needs.
- **One governed path.** Integrations, AI assistants and the Sedra app call the same capability pipeline: scope → rate limit → business role → vendor scope → input validation → idempotency → dry run → approval → audit.
- **Fail closed.** Records not linked to a business are invisible. Unknown capabilities and unexpected input fields are rejected.
- **Humans approve sensitive actions.** Refunds, deletions, bulk price changes and commission changes from integrations or AI create approval requests.
- **No raw access.** There is no SQL, shell, raw database or arbitrary admin command in any API or MCP tool. Device APIs cannot actuate hardware.
- **Secrets are hashed.** Sedra stores only hashes of API credentials, refresh tokens and device credentials. Secrets are shown once.

## This documentation site

- Static files on Cloudflare. No server code, no login, no cookies, no analytics, no AI chat.
- The interactive reference sends "Try it" requests **directly from your browser to `api.sedra.one`**. There is no proxy, and the Content Security Policy blocks every other destination. Credentials you type are kept in memory only and never stored.
- Contracts are filtered by an allowlist and tested so that internal endpoints cannot appear here by accident.

## Reporting a vulnerability

Email **privacy@sedra.one** with the subject *Security*. Please include steps to reproduce and do not access other businesses' data. We will acknowledge your report.
