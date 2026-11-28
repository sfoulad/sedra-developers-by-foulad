---
title: Themes and branding
description: What a business can customize today, and how a storefront should read it.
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

## Changing a theme

Merchants change theme and content in the Sedra app, or through an AI assistant with the `storefront_content_update` tool (manager role, dry run supported). Changes show up on the next storefront request; tenant responses are cached privately for 60 seconds.

## Not available yet

There are no theme templates, no uploaded custom CSS, no page builder and no theme marketplace. Logo images, multiple layouts per page and scheduled theme changes (for example for a campaign) are not part of the current contract.
