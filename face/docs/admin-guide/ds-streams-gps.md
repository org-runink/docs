---
type: Quickstart
title: "GPS and telematics"
description: "Connect vehicle and trailer telematics (type gps): Samsara, Geotab or your own REST endpoint; settings, credentials, lookback and limits, what the test proves, and why a raw NMEA feed cannot be saved"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/gps/"
---

# GPS and telematics

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `gps` (`telematics`, `eld`, `nmea` and `tracker` resolve to it). FACE reads the position of vehicles and trailers, and the sensor channels that ride on the same telematics record (reefer setpoint and return-air temperature, humidity, door state, fuel and battery where the provider returns them). One provider record becomes a position reading plus one reading per sensor channel, all carrying the same coordinates, so a temperature breach has a place.

## Settings and credentials

| | Names |
| --- | --- |
| Settings | `provider`, `endpoint`, `asset_ids`, `lookback_minutes`, `collect_seconds`, `include_sensors` |
| Credentials | `token`, `api_key`, `password` (which one depends on the provider) |

| Setting | Meaning |
| --- | --- |
| `provider` | `samsara`, `geotab` or `generic_rest`. An empty provider with an `http(s)` endpoint is read as `generic_rest`; any other empty provider is an error |
| `endpoint` | the REST base URL. Required |
| `asset_ids` | restrict the read to these vehicles, trailers or assets. Empty means the whole fleet the credential can see |
| `lookback_minutes` | only fixes at or after this many minutes ago. 0 means 60; the most is 7 days |
| `collect_seconds` | how long to listen on an `nmea` feed. Not used by the other providers |
| `include_sensors` | also ask the provider for the reefer and cargo sensor channels. The Console selects it for a new connection |

Per provider:

| Provider | Reads | Credential |
| --- | --- | --- |
| `samsara` | `/fleet/vehicles/stats`, following the cursor | an API token (`token`, `api_key` or `bearer_token`), sent as a bearer token |
| `geotab` | MyGeotab `Device` and status data | `database` (the MyGeotab database name), `username`, and a `password` or a `session_id`. `database` and `username` are not secrets and may be stored as properties |
| `generic_rest` | your own endpoint: a JSON array, or an object holding one under `data`, `records`, `results` or `items` | optional: a bearer `token`, else an `api_key` (sent as `X-API-Key`), else a `username` with `password`. An endpoint on a private network may need none |

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** under **Sensors & telemetry**, select **GPS Telematics**.
3. **Details:** give it a **Connection name** and **Environment**, choose the **Provider**, enter the **Endpoint**, and optionally **Asset IDs** and **Look back (minutes)**. **Include sensor readings** is selected by default. Enter the credential under **Credentials**.
4. **Runner**, then **Review**: keep **Test after saving** ticked and select **Test & save**.

## Transport security

- A Samsara or Geotab `endpoint` must be `https`.
- A `generic_rest` endpoint must not be `http://`, and a bare host with no scheme is refused because FACE would dial it unencrypted.
- **`nmea` cannot be saved.** It is a raw TCP stream with no encryption, so FACE cannot secure it. The Console does not offer it. Use the tracker's `https` API (`generic_rest`) instead.

## What FACE reads, and what it will not guess

- **Units are never defaulted.** A reefer reporting 34 is 34 °F (intact) or 34 °C (a total loss), and there is no safe guess. A unit is carried only where the provider states it (in the field name, a sibling `unit` field or Geotab's `unitOfMeasure`); otherwise the unit is left empty and the reading says `unit_source=not_stated_by_provider`. `tempC` and `tempF` keep their own units and are not converted.
- **Alarm bands are never inferred** from an asset being called REEFER. A band is stated only where the provider states one.
- **Samsara** returns the latest sample per vehicle, not a history, so `lookback_minutes` works as a staleness filter (older fixes are dropped and counted in the batch message). `/stats/history`, trailer and reefer-specific resources, and driver data are not read.
- **Geotab:** with more than one asset requested the call is fleet-wide and the filter is applied by FACE. Diagnostics that do not map to a known metric are skipped and counted. Trailer asset-tracking types and groups are not read.
- **generic_rest** makes one request with a `limit` and no pagination. If it returns exactly that many records, the batch says the result may be short.

| Limit | Value |
| --- | --- |
| Readings per fetch | 5000; a truncated batch says so |
| Cursor pages followed | 20 |
| Response size | 8 MiB per call; each call times out at 30 seconds |

## What the test proves

The test makes the smallest authenticated call the provider offers and shows that the endpoint is reachable and the credential is accepted. It does not show that any vehicle is reporting (a fleet with every tracker unplugged passes), that sensors are wired or calibrated, or that the token may read the sensor endpoints. Both providers scope reads per resource, so a token that lists vehicles may still be refused the reefer stats; that failure appears at fetch time.
