#!/usr/bin/env bash
# Storefront API: read the business, then list three products with prices. Requires cURL and jq.
set -euo pipefail
API="${SEDRA_API_URL:-https://api.sedra.one}"
PK="${SEDRA_PUBLISHABLE_KEY:-pk_ccc8aa9718ae70bac46d4c9172f8cb3a5e8faf0dc521c30248239725d12ca241}" # public storefront key

STORE=$(curl -fsS "$API/store/sedra/tenant" -H "x-publishable-api-key: $PK")
printf '%s\n' "$STORE"
REGION=$(printf '%s' "$STORE" | jq -er '.tenant.region_id | select(type=="string" and length>0)')
curl -fsS --get "$API/store/products" -H "x-publishable-api-key: $PK" \
  --data-urlencode "region_id=$REGION" --data-urlencode 'limit=3' \
  --data-urlencode 'fields=id,title,handle,*variants.calculated_price'
echo
