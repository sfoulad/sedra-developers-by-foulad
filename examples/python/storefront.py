"""Storefront API with the Python standard library (3.8+). No SDK required."""
import json
import os
import urllib.request

API = os.environ.get("SEDRA_API_URL", "https://api.sedra.one")
PK = os.environ.get("SEDRA_PUBLISHABLE_KEY", "pk_ccc8aa9718ae70bac46d4c9172f8cb3a5e8faf0dc521c30248239725d12ca241")  # public storefront key


def store(path: str) -> dict:
    req = urllib.request.Request(API + path, headers={"x-publishable-api-key": PK, "user-agent": "sedra-example/1"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


tenant = store("/store/sedra/tenant")["tenant"]
if not tenant.get("region_id"):
    raise ValueError("Missing pricing region")
products = store(f"/store/products?limit=3&region_id={tenant['region_id']}&fields=id,title,handle,*variants.calculated_price")["products"]
print(tenant["name"])
for p in products:
    variant = (p.get("variants") or [{}])[0]
    amount = (variant.get("calculated_price") or {}).get("calculated_amount")
    price = "Price unavailable" if amount is None else f"{amount:.3f} {tenant['currency_code'].upper()}"
    print(f"- {p['title']}: {price}")
