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
      title: { en: "Sedra Developers", ar: "سيدرا للمطورين" },
      description: "Build storefronts, apps, integrations and AI assistants on Sedra, the multi-business commerce platform.",
      logo: { src: "./src/assets/sedra-icon.png", alt: "Sedra" },
      favicon: "/favicon.png",
      customCss: ["./src/styles/sedra.css"],
      components: { Header: "./src/components/Header.astro", Footer: "./src/components/Footer.astro" },
      defaultLocale: "root",
      locales: { root: { label: "English", lang: "en" }, ar: { label: "العربية", lang: "ar", dir: "rtl" } },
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
        { label: "Start here", translations: { ar: "ابدأ هنا" }, items: [
          { label: "Overview", translations: { ar: "الرئيسية" }, slug: "index" },
          "start/getting-started", "start/authentication", "start/multi-tenancy", "start/pagination",
          "start/conventions", "platform/environments", "platform/status",
        ] },
        { label: "Merchant help", translations: { ar: "مساعدة التاجر" }, items: [
          "help", "help/products", "help/inventory", "help/customers", "help/orders",
          "help/bookings", "help/website", "help/accounting",
        ], collapsed: true },
        { label: "API reference", translations: { ar: "مرجع الواجهات" }, items: [
          "reference/operations",
          { label: "Storefront API", translations: { ar: "واجهة المتجر" }, link: "/reference/storefront/" },
          { label: "Merchant Agent API", translations: { ar: "واجهة تكاملات التاجر" }, link: "/reference/agent/" },
          { label: "Sedra App API", translations: { ar: "واجهة تطبيق سيدرا" }, link: "/reference/app/" },
          { label: "Device API (preview)", translations: { ar: "واجهة الأجهزة (معاينة)" }, link: "/reference/device/" },
          "reference/downloads",
        ] },
        { label: "Build", translations: { ar: "أدلة التكامل" }, collapsed: true, items: [
          "build/examples", "build/storefronts", "build/customer-accounts", "build/payments", "build/bookings",
          "build/themes", "build/reports", "build/webhooks", "build/apple", "build/devices",
        ] },
        { label: "AI and MCP", translations: { ar: "الذكاء الاصطناعي وMCP" }, collapsed: true, items: [
          "ai/chatgpt", "ai/claude", "ai/merchant-guide", "ai/mcp", "ai/mcp-tools", "ai/agentic-commerce", "ai/llms",
        ] },
        { label: "Platform", translations: { ar: "المنصة" }, collapsed: true, items: [
          "platform/changelog", "platform/contracts", "platform/security", "platform/standards",
        ] },
      ],
      plugins: [
        starlightLlmsTxt({
          projectName: "Sedra",
          description: "Sedra (سيدرا) is a multi-business headless commerce platform, operated through a native Apple app, public APIs and an MCP server for AI assistants. Use a designated test business. Check permissions and feature availability before making changes.",
          details: "Machine-readable contracts: https://developers.sedra.one/openapi/index.json (OpenAPI 3.1) and https://developers.sedra.one/mcp/tools.json (MCP tools). Never send privileged credentials to shopping agents; they use the Storefront API with a publishable key only.",
          promote: ["index*", "start/**"],
          exclude: ["platform/standards"],
        }),
      ],
    }),
  ],
})
