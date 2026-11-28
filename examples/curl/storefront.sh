#!/usr/bin/env bash
# Storefront API: read the business, then list three products with prices. Needs only curl.
set -euo pipefail
API="${SEDRA_API_URL:-https://api.sedra.one}"
PK="${SEDRA_PUBLISHABLE_KEY:-pk_7228499889dc4775b091c98dfcd9703734b05a3dbd98a913745ae95db545c40e}" # public demo key

curl -fsS "$API/store/sedra/tenant" -H "x-publishable-api-key: $PK"
echo
REGION=$(curl -fsS "$API/store/sedra/tenant" -H "x-publishable-api-key: $PK" | sed -E 's/.*"region_id":"([^"]+)".*/\1/')
curl -fsS "$API/store/products?limit=3&region_id=$REGION&fields=id,title,handle,*variants.calculated_price" -H "x-publishable-api-key: $PK"
echo
