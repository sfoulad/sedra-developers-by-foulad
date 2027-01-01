---
title: Machine-readable documentation
description: Find English documentation exports, API schemas and the reviewed MCP catalog for coding assistants.
---

| Resource | What to use it for |
| --- | --- |
| [`/llms.txt`](/llms.txt) | Find the relevant English guide. |
| [`/llms-full.txt`](/llms-full.txt) | Read included English guides in one Markdown export. |
| [`/llms-small.txt`](/llms-small.txt) | Get a compact version. Check the full guide for warnings and limitations. |
| [`/openapi/index.json`](/openapi/index.json) | Find public JSON and YAML contracts, versions and reference pages. |
| [`/mcp/tools.json`](/mcp/tools.json) | Inspect published tool inputs and permission metadata. |
| [Change history](/platform/changelog/) | Review contract and guide updates. |

Generate requests from the matching OpenAPI document. A [merchant tool call](/ai/mcp/) uses direct arguments even when its REST counterpart requires an `input` object. Confirm the live tool schema and permissions before calling it. Never put private credentials or real customer records into prompts, sample data or generated code.
