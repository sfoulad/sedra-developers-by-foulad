---
title: Docs for AI (llms.txt)
description: Machine-readable versions of these docs for coding assistants and AI agents.
---

| Resource | URL | Use it for |
| --- | --- | --- |
| llms.txt | [`/llms.txt`](/llms.txt) | Index of the docs, following the [llms.txt](https://llmstxt.org) convention |
| Full text | [`/llms-full.txt`](/llms-full.txt) | All guides in one Markdown file |
| Short text | [`/llms-small.txt`](/llms-small.txt) | A compact version for small context windows |
| OpenAPI index | [`/openapi/index.json`](/openapi/index.json) | Every public API with JSON and YAML contract links |
| MCP tools | [`/mcp/tools.json`](/mcp/tools.json) | Tool names, input schemas and governance flags |
| Changelog | [Changelog](/platform/changelog/) | What changed and when |

Tips for coding assistants:

- Generate code from the OpenAPI contracts, not from memory. Contracts are versioned and validated on every change.
- The Storefront API is safe for client code. The Merchant Agent API and MCP need a server-side credential.
- Never place real credentials in prompts, generated code or examples. Read them from environment variables.

The portal itself has no AI chat and sends no data to AI services.
