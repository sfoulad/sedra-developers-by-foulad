#!/usr/bin/env bash
# Merchant Agent API (server-side only). Needs SEDRA_API_KEY (sdr_int_… or sdr_ai_…) and SEDRA_TENANT.
set -euo pipefail
API="${SEDRA_API_URL:-https://api.sedra.one}"
: "${SEDRA_API_KEY:?set SEDRA_API_KEY}" "${SEDRA_TENANT:?set SEDRA_TENANT, e.g. midad-store}"

curl -fsS -X POST "$API/foulad/agent/invoke/platform.whoami" \
  -H "Authorization: Bearer $SEDRA_API_KEY" -H "content-type: application/json" -d '{}'
echo
curl -fsS -X POST "$API/foulad/agent/invoke/catalog.products.search" \
  -H "Authorization: Bearer $SEDRA_API_KEY" -H "content-type: application/json" \
  -d "{\"tenant\":\"$SEDRA_TENANT\",\"input\":{\"limit\":3}}"
echo
