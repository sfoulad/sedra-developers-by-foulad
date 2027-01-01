---
title: Themes, websites and domains
description: Build a bilingual draft, validate edits, preview changes and check whether a domain serves the site.
---

## Start from the current site

New sites use the `sedra` theme. A site can keep its existing theme. A retired theme cannot be selected for another site (`theme_retired`). Confirm any switch with the owner first. Returning to the earlier theme can require restoring a published version.

Read the design schema with `GET /sedra/app/website/schema` or `website.schema` in the [Merchant Agent API](/reference/agent/). Use its supported sections, fields, fonts and limits. For the current state, use `GET /sedra/app/businesses/{tenant}/website` or `website.get`. Keep the returned `draft_revision`.

## Edit the draft

1. Prepare only the changed fields. Set both `en` and `ar` where text is localized. Check navigation, headings and calls to action at narrow widths, including Arabic right-to-left layout.
2. Use media from this business's library or images already on its site. Keep product, service and category references within the business. Use approved fonts, preserve terms and privacy links, and avoid raw HTML, CSS or scripts.
3. For AI-assisted edits, change content and presentation in the draft. Store name, logo, favicon, contact details, opening hours and social links belong to the business profile. A `profile_owned_key` error means the edit targeted the wrong place.
4. With `website.update_draft`, set `input.patch`, pass `input.if_revision` and preview with `dry_run: true` in the request envelope. Use `storefront:write`, a manager or higher and an [idempotency key](/start/conventions/). Review `issues` and `warnings`. Fix errors before saving. On `409 revision_conflict`, reload and reconcile the changes with the latest draft.
5. Save the reviewed change, then use `website.diff` to compare the draft with the published version. An edit alone never publishes the site.

## Preview, publish and restore

The following [App API](/reference/app/) paths are relative to `/sedra/app/businesses/{tenant}/website`.

| Step | Request | Access |
| --- | --- | --- |
| Save draft | `POST /draft` | Manager |
| Create private preview | `POST /preview-token` | Manager |
| Review history | `GET /versions` | Member |
| Publish | `POST /publish` | Owner with `website_publishing` |
| Restore a published version | `POST /rollback` with its `version` | Owner |

Read `GET /store/sedra/site` with the store key for the published configuration. Add `?preview=<token>` for a draft. Keep the preview private and out of caches and logs. The `website.preview_link` capability issues a private link valid for 24 hours.

AI requests to publish or restore need human approval. If someone edits the draft while approval is pending, review it again and obtain fresh approval. Restoring creates another version and preserves history. Publishing can bring an offline website back online. Verify the result with `website.status` and the public address.

## Address and custom domains

Use `tenant.website_url` from `GET /store/sedra/tenant`. The default is `https://sedra.one/{address}`. New merchants do not receive a Sedra subdomain.

When the plan includes custom domains, the owner can submit a `hostname` to `POST /sedra/app/businesses/{tenant}/domains`. Follow the DNS records returned for that exact hostname. Keep mail records intact. The TXT record verifies control and the CNAME directs traffic.

Check `domains.list` for `dns_required`, `verifying`, `ssl_pending`, `active` or `error`. Verification alone does not establish HTTPS readiness. Confirm `serving: true` before advertising the domain. If active but unavailable, review `serving_blockers` and check whether the business is active and the site is published and online.
