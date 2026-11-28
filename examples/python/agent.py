"""Merchant Agent API (server-side only). SEDRA_API_KEY=sdr_int_… SEDRA_TENANT=midad-store python3 agent.py"""
import json
import os
import urllib.error
import urllib.request
import uuid

API = os.environ.get("SEDRA_API_URL", "https://api.sedra.one")
KEY = os.environ["SEDRA_API_KEY"]
TENANT = os.environ["SEDRA_TENANT"]


def invoke(capability: str, body: "dict | None" = None) -> dict:
    req = urllib.request.Request(
        f"{API}/foulad/agent/invoke/{capability}",
        data=json.dumps(body or {}).encode(),
        headers={"authorization": f"Bearer {KEY}", "content-type": "application/json", "user-agent": "sedra-example/1"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        err = json.load(e)["error"]
        raise RuntimeError(f"{err['code']}: {err['message']}") from None


me = invoke("platform.whoami")
print("acting as", me["data"].get("name"))
for p in invoke("catalog.products.search", {"tenant": TENANT, "input": {"limit": 3}})["data"]["products"]:
    print("-", p["title"])

# Writes need an idempotency key; dry_run previews without changing anything:
# invoke("catalog.products.update", {"tenant": TENANT, "idempotency_key": str(uuid.uuid4()), "dry_run": True, "input": {"id": "prod_…", "title": "New"}})
_ = uuid
