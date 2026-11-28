---
title: Themes, websites and domains
description: Brand tokens, the website builder (themes, sections, draft, publish, rollback) and domain verification.
---

Each business stores its brand in Sedra, and every storefront reads it from `GET /store/sedra/tenant`. A new brand needs no code change.

## What exists today

```json
{
  "theme": {
    "colors": { "primary": "#1E4D3A", "accent": "#B5651D", "background": "#FBF6EC", "surface": "#FFFDF8", "text": "#2A2118", "muted": "#7A6A55" },
    "radius": "14px",
    "layout": "editorial",
    "font_latin": "Lora",
    "font_arabic": "Amiri",
    "logo_text": { "en": "Midad", "ar": "مِداد" }
  },
  "content": {
    "announcement": { "en": "…", "ar": "…" },
    "hero_title": { "en": "…", "ar": "…" },
    "hero_subtitle": { "en": "…", "ar": "…" },
    "seo_description": { "en": "…", "ar": "…" }
  }
}
```

| Field | Values |
| --- | --- |
| `colors` | Six hex colors. Derive dark mode from them; Sedra does not store a separate dark palette. |
| `radius` | CSS length for corners |
| `layout` | `grid` or `editorial` |
| `font_latin`, `font_arabic` | Font family names; your storefront loads the fonts |
| `logo_text` | Wordmark text per locale |
| `content.*` | Localized texts (`en`, `ar`) |
| `default_locale`, `supported_locales` | `en`, `ar`. Arabic is right-to-left. |

Product and category Arabic texts are in `metadata.title_ar` and `metadata.name_ar`.

## Changing brand tokens

Merchants change brand tokens and texts in the Sedra app, or through an AI assistant with the `storefront_content_update` tool (manager role, dry run supported). Changes show up on the next storefront request; tenant responses are cached privately for 60 seconds.

## Websites (Available)

A business also has a **website**: a theme plus a structured configuration that a storefront renders. It is edited as a draft and goes live only when published.

| Theme | Built for |
| --- | --- |
| `retail` | Shops selling physical products |
| `services` | Consultants, trainers, clinics: services and booking first |
| `salon` | Salons and beauty: services, staff and booking |
| `hybrid` | Products and services together |

`GET /sedra/app/themes` lists each theme's supported modules, section types and defaults.

The configuration holds `branding`, `navigation` (header, footer), `home.sections`, `pages` (up to 30, each with a slug and sections), `footer`, `seo`, `contact`, `social` and `announcement`. Every text is localized (`en`, `ar`). Section types:

| Section | Shows |
| --- | --- |
| `hero` | Title, subtitle, image, call to action |
| `announcement` | A short banner text |
| `product_collection` | Products from a category or a chosen list |
| `service_list` | Bookable services (needs the reservations module) |
| `booking_cta` | A call to book, optionally one service |
| `text` | A heading and body text |
| `image_banner` | An image with an optional link |
| `locations` | The business's branches and hours |
| `contact` | Contact details |
| `faq` | Questions and answers |

Images must be `https` URLs. Unknown fields and section types are rejected with `400 invalid_input`, so a published website is always renderable.

### Edit, preview, publish (Sedra App API)

| Step | Endpoint | Role |
| --- | --- | --- |
| Read state | `GET /sedra/app/businesses/{tenant}/website` | Member |
| Edit the draft | `POST …/website/draft` | Manager |
| Preview the draft | `POST …/website/preview-token`, then `GET /store/sedra/site?preview=<token>` | Manager |
| Publish | `POST …/website/publish` | Owner, plan entitlement `website_publishing` |
| History | `GET …/website/versions` | Member |
| Roll back | `POST …/website/rollback` `{ "version": 3 }` | Owner |

Editing never changes the live website. Publishing creates a new numbered version; rolling back republishes an earlier version as a new one, so history is never rewritten. Publish and rollback are audited. Through the Agent API and MCP, `website_get` and `website_update_draft` are available, and `website_publish` always requires a human approval.

### Rendering (Storefront API)

`GET /store/sedra/site` returns the published configuration for the publishable key's business. It is cached privately for 60 seconds; with `?preview=` it returns the draft and is not cached. Sections that reference products or services are resolved by your storefront with the regular product and booking endpoints.

## Domains

| Capability | Status |
| --- | --- |
| Register a Sedra subdomain (`name.sedra.one`) or a custom domain | Available |
| Prove ownership of a custom domain with a DNS TXT record, re-check, set primary, remove | Available |
| Serve the website on that domain with HTTPS | Not available yet |

`POST /sedra/app/businesses/{tenant}/domains` `{ "hostname": "shop.example.com" }` (owner) returns DNS instructions: a TXT record that proves ownership and a CNAME for later serving. `POST …/domains/{id}/check` re-checks DNS; a custom domain moves from `pending_verification` to `verified` once the TXT record is found. Until Sedra serves custom domains, the check response reports `provisioning: "not_configured"` with a note. Root domains need a DNS provider that supports CNAME flattening or ALIAS records. Reserved names (for example `www`, `api`, `admin`) cannot be registered as subdomains. Through MCP, `domains_list` reads the same information.

## Not available yet

There are no uploaded custom CSS files, no drag-and-drop page builder, no theme marketplace and no scheduled publishing. Serving websites on custom domains is not available yet (see above).
