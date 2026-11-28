"""Storefront API with the Python standard library (3.8+). No SDK required."""
import json
import os
import urllib.request

API = os.environ.get("SEDRA_API_URL", "https://api.sedra.one")
PK = os.environ.get("SEDRA_PUBLISHABLE_KEY", "pk_7228499889dc4775b091c98dfcd9703734b05a3dbd98a913745ae95db545c40e")  # public demo key


def store(path: str) -> dict:
    req = urllib.request.Request(API + path, headers={"x-publishable-api-key": PK, "user-agent": "sedra-example/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


tenant = store("/store/sedra/tenant")["tenant"]
products = store(f"/store/products?limit=3&region_id={tenant['region_id']}&fields=id,title,handle,*variants.calculated_price")["products"]
print(tenant["name"])
for p in products:
    amount = p["variants"][0]["calculated_price"]["calculated_amount"]
    print(f"- {p['title']}: {amount:.3f} {tenant['currency_code'].upper()}")
