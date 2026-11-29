#!/usr/bin/env bash
# Storefront API: read the business, then list three products with prices. Needs only curl.
set -euo pipefail
API="${SEDRA_API_URL:-https://api.sedra.one}"
PK="${SEDRA_PUBLISHABLE_KEY:-pk_ccc8aa9718ae70bac46d4c9172f8cb3a5e8faf0dc521c30248239725d12ca241}" # public storefront key (Foulad Store)

curl -fsS "$API/store/sedra/tenant" -H "x-publishable-api-key: $PK"
echo
REGION=$(curl -fsS "$API/store/sedra/tenant" -H "x-publishable-api-key: $PK" | sed -E 's/.*"region_id":"([^"]+)".*/\1/')
curl -fsS "$API/store/products?limit=3&region_id=$REGION&fields=id,title,handle,*variants.calculated_price" -H "x-publishable-api-key: $PK"
echo
