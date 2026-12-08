---
type: Quickstart
title: "Sensor gateway"
description: "Connect a fixed probe gateway over Modbus/TCP with TLS, or over HTTPS. You state each channel's register, scale and unit; FACE polls them for a window and returns readings, never a default unit or limit."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/sensorgateway/"
---

# Sensor gateway

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Connection type `sensorgateway`. The aliases `sensor`, `modbus`, `temperature`, `infrared`, `thermal` and `probe` resolve to the same connector. In the connection form the card is **Sensor Gateway**.

It reads fixed probes: the temperature stems in a cold room, an infrared spot sensor over a dock door, humidity, shock, door and battery channels on the same gateway. It only reads. No Modbus write function is implemented or reachable.

## Transports

| `transport` | Endpoint | Notes |
| --- | --- | --- |
| `modbus_tcp` (default) | `host` or `host:port` | Port 502 for cleartext. With TLS on, the default port is 802, the one registered for Modbus/TCP Security. |
| `http` | A base URL | FACE reads a value out of the JSON body at each channel's address. |
| `mqtt` | | Refused. Create an **MQTT Bus** connection instead: it emits the same reading shape. |

## Add the connection

1. Open **Settings › Integrations › Data sources** and choose **Sensor Gateway**.
2. Fill in the form, then test the connection and add it.

| Form field | Name | Notes |
| --- | --- | --- |
| Transport | `transport` | `modbus_tcp` or `http`. |
| Endpoint | `endpoint` | See the table above. |
| Unit ID | `unit_id` | The Modbus unit (slave) ID. |
| Channels | `channels` | A JSON list, one entry per measurement. A gateway with no channels is a configuration error: there is no safe default register to read. |
| Poll every (seconds) | `poll_interval_seconds` | Empty means 5 seconds. |
| Collect for (seconds) | `collect_seconds` | Length of one sampling pass. Empty means 15 seconds. Maximum 5 minutes. |
| Use TLS | `use_tls` | Required for Modbus/TCP. |
| Token, API key, Password | `token`, `api_key`, `password` | For the `http` transport only. Modbus has no login. |

### A channel

| Field | Meaning |
| --- | --- |
| `asset_id`, `device_id` | What the channel measures, and the stable identity of the probe. A register number names neither, so you state them. |
| `metric` | `temperature`, `infrared`, `humidity`, `shock`, `door` or `battery`. Written onto the reading as it is. |
| `address` | Modbus: the starting register, **zero-based** (Modicon `40001` style is not translated: holding register 0 is address `0`). HTTP: a path into the JSON body, either a JSON pointer (`/sensors/0/tempC`) or dotted (`sensors.0.tempC`). |
| `register_type` | `holding` (default), `input`, `coil` or `discrete`. |
| `data_type` | `int16` (default), `uint16`, `int32`, `uint32` or `float32`; add `_wordswap` to a 32-bit type for a gateway that sends the low word first. The 32-bit forms read two registers. |
| `scale`, `offset` | `value = raw * scale + offset`. A scale of 0 means 1. |
| `unit` | `C`, `F`, `%RH`, `g` and so on. |
| `threshold_min`, `threshold_max` and their `_stated` flags, `threshold_source` | The band your product specification states, and where it is stated. |

## Security rules

- **Modbus/TCP:** `use_tls` must be on. Otherwise: `use_tls is off: Modbus/TCP must run over TLS (port 802)`. Modbus has no login of its own, so TLS is all the protocol offers. The gateway's certificate is checked and TLS 1.2 is the floor.
- **HTTP:** the endpoint must be `https://`.

## What FACE does not guess

- **Unit:** a channel that states none produces a reading with an empty unit. Defaulting to Celsius would relabel a Fahrenheit probe.
- **Limits:** a band is carried exactly as you stated it, with a flag saying whether you stated it. 0 is an ordinary band edge, so a zero is never read as "not stated". When nobody stated a band, FACE reports that it was not stated and does not assume one because the asset is called a reefer.
- **Failures:** a channel that fails produces a row with the value marked as not stated and the error class in its attributes, never a 0. One dead probe among six shows up as itself.
- **Time:** Modbus carries no timestamp, so each row's observed time is when FACE heard it, marked `gateway`. Every row carries the effective poll interval, so a gap can be told from a sensor with nothing to say.
- **Byte order:** high word first unless the channel's `data_type` says `_wordswap`. FACE does not try the other order when a value looks implausible.

Modbus function codes 0x01 to 0x04 are read, one request per channel per pass, so a channel with an unmapped register fails alone.

Gateways are usually internal. For this connector internal addresses are allowed by default, and the address policy still applies. Set `allow_internal_network` to `false` on the connection to tighten it.

See also [Streams](/face/admin-guide/ds-streams), **MQTT** and **Network egress controls**.
