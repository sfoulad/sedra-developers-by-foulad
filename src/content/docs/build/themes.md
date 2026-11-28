---
title: Themes and branding
description: What a business can customize today, and how a storefront should read it.
---

Each business stores its brand in Sedra, and every storefront reads it from `GET /store/foulad/tenant`. A new brand needs no code change.

## What exists today

```json
{
  "theme": {
    "colors": { "primary": "#0B1F3A", "accent": "#C9A227", "background": "#F6F7F9", "surface": "#FFFFFF", "text": "#0E1726", "muted": "#5B6676" },
    "radius": "6px",
    "layout": "grid",
    "font_latin": "Inter",
    "font_arabic": "IBM Plex Sans Arabic",
    "logo_text": { "en": "FOULAD", "ar": "فولاذ" }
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

## Changing a theme

Merchants change theme and content in the Sedra app, or through an AI assistant with the `storefront_content_update` tool (manager role, dry run supported). Changes show up on the next storefront request; tenant responses are cached privately for 60 seconds.

## Not available yet

There are no theme templates, no uploaded custom CSS, no page builder and no theme marketplace. Logo images, multiple layouts per page and scheduled theme changes (for example for a campaign) are not part of the current contract.
