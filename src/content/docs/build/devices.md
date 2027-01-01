---
title: Vending and POS (preview)
description: The Device API for vending machines and kiosks. Preview, simulated, never controls hardware.
---

:::caution[Preview]
The Device API is a **preview**. It has been exercised by a software simulator only and **has not been tested with real hardware**. The contract may change.
:::

Each machine is a **device** that belongs to one business. It has its own sales channel (which products it sells), its own stock location (what is physically inside it) and a secret `sdr_dev_…` credential.

## Request signing

Use a bearer credential with replay protection. The contract requires no additional request signature. Keep each device secret in secure storage.

Send `Authorization: Bearer sdr_dev_…` with `X-Device-Timestamp` on every request. Use current Unix time in milliseconds. The accepted clock difference is five minutes either way.

For every `POST`, add a unique `X-Device-Nonce` of 16–64 characters (`A–Z a–z 0–9 _ -`). A reused nonce returns `409 conflict`.

## The vend flow

| Step | Endpoint | Effect |
| --- | --- | --- |
| Sync prices and stock | `GET /sedra/devices/catalog` | Products available **in this machine**, with BHD prices |
| Remote configuration | `GET /sedra/devices/config` | Display message and maintenance state |
| Customer selects | `POST /sedra/devices/vends` | Checks stock and reserves it |
| Payment confirmed | `POST /sedra/devices/vends/{id}/payment` | Authorizes payment and creates the order (not captured yet) |
| Item dispensed | `POST /sedra/devices/vends/{id}/dispensed` | Fulfils from the machine's stock, **then** captures payment |
| Dispense failed | `POST /sedra/devices/vends/{id}/failed` | Cancels the order, voids authorization and frees reserved stock |
| Telemetry | `POST /sedra/devices/telemetry` | Temperature, door, power, errors, firmware |
| Stock count | `POST /sedra/devices/reconcile` | Sets stock to the physical count and reports differences |

For a simulated sale, send one to five entries in `items`, each with `variant_id` and `quantity` (1–10). Test both `sandbox_scenario` values, `success` and `decline`. For a payment confirmation supply `payment_reference`. Keep the returned vend ID. If the result is uncertain, reconcile the transaction before starting another sale. A fresh nonce alone cannot prevent duplicate business actions.

## Safety boundary

Sedra **records** what a machine reports and **never actuates** it. No API, capability or MCP tool can dispense, unlock, open doors or drive motors. AI assistants can read device state and change business configuration only (`devices_config_update`). Hardware safety interlocks must stay on the device.

See the [Device API reference](/reference/device/).
