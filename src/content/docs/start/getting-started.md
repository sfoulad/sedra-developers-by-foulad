---
title: Getting started
description: Identify your store and read its first three products.
---

## 1. Identify the store

Use Bash and cURL. Set `SEDRA_PUBLISHABLE_KEY` to the publishable key of an authorized test store. A merchant secret will not work here.

```bash
set -eu
: "${SEDRA_PUBLISHABLE_KEY:?Set the store publishable key}"
curl -fsS https://api.sedra.one/store/sedra/tenant \
  -H "x-publishable-api-key: $SEDRA_PUBLISHABLE_KEY"
```

Check `tenant.handle` and `tenant.currency_code` before continuing. Set `REGION_ID` to `tenant.region_id`. If it is missing, call `GET /store/regions` with the same header and verify the appropriate region with the merchant.

## 2. Read products

```bash
: "${REGION_ID:?Set the region ID returned for this store}"
curl -fsS --get https://api.sedra.one/store/products \
  -H "x-publishable-api-key: $SEDRA_PUBLISHABLE_KEY" \
  --data-urlencode "region_id=$REGION_ID" --data-urlencode 'limit=3' \
  --data-urlencode 'fields=id,title,handle,*variants.calculated_price'
```

The response has a `products` array. An empty array can be valid. If a variant has no calculated price, check the region and currency. Never show a missing price as zero.

## 3. Choose a next step

- [Build a storefront](/build/storefronts/) or [page through a catalog](/start/pagination/).
- For a server integration, [verify identity and permissions](/start/authentication/) before reading merchant records.
- [Connect an assistant](/ai/merchant-guide/) or [start as a merchant](/help/).
- Explore [code examples](/build/examples/) and the [API index](/reference/operations/).
