# Developer portal review · 1 January 2027

This is an unreleased documentation change. The approved allowlist, backend permissions, deployment target and CSP remain unchanged.

## Coverage and evidence

| Area | Published scope | Verification |
| --- | --- | --- |
| Storefront | 48 operations | 26 inherited methods selected by the allowlist and 22 methods across 21 Sedra extension routes. Checked the extension aliases and corresponding implementation methods. Reviewed sign-in, checkout confirmation, offline payments and booking guards. |
| Merchant Agent | 135 operations | Compared every approved operation with the public Core document, its input schema and governance extensions. Two additional operations in the source remain outside this portal's allowlist. |
| First-party app | 102 operations | Matched 90 public paths and their methods to Core routes. Corrected the downloadable version to 1.0.0 and removed outdated subdomain advice. |
| Device | 8 operations | Matched eight paths and methods. Kept simulation and preview limits. |
| MCP | 135 published mappings plus two session helpers | Compared input schemas and annotation rules to the gateway. A connection may show a different set. Standard assistant access excludes owner-only operations and gateway refunds. |
| Merchant help | Eight pages per language | Matched instructions to business capabilities, checkout policy, payment records, website revisions, accounting setup and eligibility contracts. |
| Guides | 39 indexed pages per language | Search, RTL display, code fences, links, release gates and localized operation coverage. Interactive schema text and technical identifiers retain their contract language. |

A route match establishes that a handler exists. It does not demonstrate commercial activation, full response conformance or successful execution. This review does not certify payment processing, hardware, live accounting, third-party app approval or client acceptance.

## Findings and corrections

- The previous status table listed 41 Agent capabilities. The new operation index reads the contracts directly. The earlier demo-only environment guidance was unsafe for live businesses.
- The old sign-in text recommended retired shopper credentials and anonymous booking holds. The Storefront contract now marks legacy routes deprecated, documents the customer bearer requirement and records the checkout confirmation header. Existing clients need to review these security requirements before adoption.
- The Agent sync picked up the audit log test filter and updated descriptions for approvals, publication, device sales and vendor status. The shared error vocabulary now covers membership, unavailable service and unprocessable reports.
- The gateway distinguishes validation from a detailed preview. The reviewed public subset has 39 detailed previews, 13 input-dependent or assistant approval rules and one listed tool that always refuses machine callers. The role displayed for writes includes the machine minimum.
- The examples now distinguish an absent calculated price from zero. Pagination tests simulate duplicate pages, partial pages and access denial. The embedded MCP examples run against mock sessions.
- Outbound merchant webhooks have no published subscription contract. The polling guide explains the limits of scanning by creation date and rechecking open orders.

## Repeat the review

1. Use Node 22.22 or later, Python 3, cURL, jq and Bash. Run `npm ci` and `npm run sync:specs`. Review any generated diff and the count-only sync report. Never copy excluded names or the private snapshot into a review artifact.
2. Check each affected operation against the authoritative source. Review the Arabic labels in `scripts/operations-ar.json` and the public exceptions in `scripts/mcp-policy.json`. The REST schema alone cannot establish preview or conditional approval behavior.
3. Run `npm run lint:specs`, `npm test`, `npm run build`, `npm run test:dist` and `npm run check:links`. Use `npm run validate:responses -- --read-only` for read-only response validation. The full response test can create a cart and start a payment session. Only run it with an authorized test business.
4. Run `npm run test:contracts` and record skipped checks. Live Agent and MCP comparisons require designated credentials. Run the generated client suite on macOS. Check both languages on a narrow screen and confirm that closing search restores keyboard focus.
5. Update both changelogs and request independent review. Documentation branches skip the automatic preview upload. Merging to the default branch can publish the site.
