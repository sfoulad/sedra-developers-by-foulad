// @ts-check
import { defineConfig } from "astro/config"
import starlight from "@astrojs/starlight"
import starlightLlmsTxt from "starlight-llms-txt"

const FONTS = "https://fonts.bunny.net/css?family=figtree:400,500,600,700,800|tajawal:400,500,700,800&display=swap"

export default defineConfig({
  site: "https://developers.sedra.one",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    starlight({
      title: "Sedra Developers",
      description: "Build storefronts, apps, integrations and AI assistants on Sedra, the multi-business commerce platform.",
      logo: { src: "./src/assets/sedra-icon.png", alt: "Sedra" },
      favicon: "/favicon.png",
      customCss: ["./src/styles/sedra.css"],
      components: { Footer: "./src/components/Footer.astro" },
      // English today. The layout is RTL-ready: add `ar: { label: "العربية", lang: "ar", dir: "rtl" }` when Arabic docs exist.
      defaultLocale: "root",
      locales: { root: { label: "English", lang: "en" } },
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/sfoulad/sedra-developers-by-foulad" }],
      editLink: { baseUrl: "https://github.com/sfoulad/sedra-developers-by-foulad/edit/main/" },
      lastUpdated: true,
      credits: false,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      head: [
        { tag: "link", attrs: { rel: "preconnect", href: "https://fonts.bunny.net" } },
        { tag: "link", attrs: { rel: "stylesheet", href: FONTS } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://developers.sedra.one/sedra-icon-512.png" } },
        { tag: "link", attrs: { rel: "alternate", type: "text/plain", title: "llms.txt", href: "/llms.txt" } },
      ],
      sidebar: [
        { label: "Start here", items: [
          { label: "Overview", link: "/" },
          { label: "Getting started", slug: "start/getting-started" },
          { label: "Authentication", slug: "start/authentication" },
          { label: "Businesses and multi-tenancy", slug: "start/multi-tenancy" },
          { label: "Errors, limits and idempotency", slug: "start/conventions" },
          { label: "Environments", slug: "platform/environments" },
        ] },
        { label: "API reference", items: [
          { label: "Storefront API", link: "/reference/storefront/" },
          { label: "Merchant Agent API", link: "/reference/agent/" },
          { label: "Sedra App API", link: "/reference/app/" },
          { label: "Device API (preview)", link: "/reference/device/" },
          { label: "Download OpenAPI", slug: "reference/downloads" },
        ] },
        { label: "Build", items: [
          { label: "Storefronts", slug: "build/storefronts" },
          { label: "Bookings and reservations", slug: "build/bookings" },
          { label: "Themes, websites and domains", slug: "build/themes" },
          { label: "Apple apps (Swift)", slug: "build/apple" },
          { label: "Code examples", slug: "build/examples" },
          { label: "Customer accounts", slug: "build/customer-accounts" },
          { label: "Payments (sandbox)", slug: "build/payments" },
          { label: "Sales reports", slug: "build/reports" },
          { label: "Webhooks and events", slug: "build/webhooks" },
          { label: "Vending and POS (preview)", slug: "build/devices" },
        ] },
        { label: "AI", items: [
          { label: "Connect Claude", slug: "ai/claude" },
          { label: "Connect ChatGPT", slug: "ai/chatgpt" },
          { label: "Sedra MCP for merchants", slug: "ai/merchant-guide" },
          { label: "Sedra MCP", slug: "ai/mcp" },
          { label: "MCP tool catalog", slug: "ai/mcp-tools" },
          { label: "Agentic commerce", slug: "ai/agentic-commerce" },
          { label: "Docs for AI (llms.txt)", slug: "ai/llms" },
        ] },
        { label: "Platform", items: [
          { label: "API contracts", slug: "platform/contracts" },
          { label: "Security model", slug: "platform/security" },
          { label: "Status and limitations", slug: "platform/status" },
          { label: "Changelog", slug: "platform/changelog" },
          { label: "Documentation standards", slug: "platform/standards" },
        ] },
      ],
      plugins: [
        starlightLlmsTxt({
          projectName: "Sedra",
          description: "Sedra (سيدرا) is a multi-business headless commerce platform, operated through a native Apple app, public APIs and an MCP server for AI assistants. Development environment only: demo data and sandbox payments.",
          details: "Machine-readable contracts: https://developers.sedra.one/openapi/index.json (OpenAPI 3.1) and https://developers.sedra.one/mcp/tools.json (MCP tools). Never send privileged credentials to shopping agents; they use the Storefront API with a publishable key only.",
          promote: ["index*", "start/**"],
          exclude: ["platform/standards"],
        }),
      ],
    }),
  ],
})
