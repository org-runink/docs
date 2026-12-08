---
type: Quickstart
title: "RFID readers"
description: "Connect a dock-door or handheld RFID reader over LLRP with TLS, or through the reader's HTTPS event API. A fetch runs one inventory round and returns the tags seen, collapsed to first seen, last seen and count."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/rfid/"
---

# RFID readers

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Connection type `rfid`. The aliases `epc`, `llrp` and `tagreader` resolve to the same connector. In the connection form the card is **RFID Reader**.

FACE reads tags. It writes nothing to a reader.

## Two transports

| `protocol` | What it is | Endpoint |
| --- | --- | --- |
| `llrp` (default) | EPCglobal LLRP 1.0.1, the binary protocol fixed readers speak, on TCP port 5084. | `host` or `host:5084`. There is no registered port for LLRP over TLS, so a TLS reader on another port must say so in the endpoint. An `llrps://` endpoint means TLS. |
| `http` | The vendor event API newer readers expose. | The reader's base URL. |

## Add the connection

1. Open **Settings › Integrations › Data sources** and choose **RFID Reader**.
2. Fill in the form, then test the connection and add it.

| Form field | Name | Notes |
| --- | --- | --- |
| Protocol | `protocol` | `llrp` or `http`. |
| Endpoint | `endpoint` | See the table above. |
| Use TLS | `use_tls` | Required for LLRP. |
| Reader ID | `reader_id` | The operator-facing name of the reader. It is carried onto every reading so a tag report can be traced to its door. |
| Antenna ports | `antenna_ports` | Optional. Empty enables every antenna the reader reports. |
| Location | `location` | Where the reader physically is, for example `dock_door_3`. No reader knows this, so you state it. |
| Collect for (seconds) | `collect_seconds` | Length of one inventory round. Empty means 10 seconds. Maximum 2 minutes. |
| Report duplicates | `report_duplicates` | Off by default. See below. |
| Token, API key, Password | `token`, `api_key`, `password` | Credentials for the `http` protocol only. |

A cap on tag reports per fetch, `max_reads`, exists on the record but not on the form: the default is 1,000 and the maximum 50,000.

## Security rules

- **LLRP:** `use_tls` must be on (or the endpoint must be `llrps://`). Otherwise the refusal reads `use_tls is off: the reader link must run LLRP over TLS`. LLRP defines no login, so TLS is all the protocol offers. FACE never sends a stored password on this path, and it checks the reader's certificate.
- **HTTP:** the endpoint must be `https://`. A bare host or an `http://` address is refused.

## What a fetch returns

One fetch runs one inventory round. A dock portal re-reads one pallet hundreds of times a minute, and a receiving desk means by "what arrived" the set of tags seen. So by default FACE **collapses** repeated sightings: one row per tag (EPC) with when it was first seen, when it was last seen and how many times.

- Each sighting is a row with metric `rfid_read` and no measured value (a tag was present; nothing was measured).
- Where the reader reports peak signal strength, a second row with metric `rfid_rssi` and unit `dBm` is added.
- Protocol detail with no column of its own (EPC, antenna port, read count, first and last seen) rides in the row's attributes.
- With **Report duplicates** on, the collapse is off and every sighting is returned. Use it for RF tuning, portal commissioning, or arguing about a tag that read once and never again.

Readers are usually on your internal network. For this connector, internal addresses are allowed by default. The address policy still refuses metadata and multicast addresses, ignores environment proxies and does not follow redirects to another host. Set the connection property `allow_internal_network` to `false` to tighten it.

See also [Streams](/face/admin-guide/ds-streams) and **Network egress controls**.
