---
type: Quickstart
title: "Streams"
description: "The stream and telemetry connectors: Kafka, MQTT, RFID readers, sensor gateways, GPS and telematics, IoT and CCTV. What each needs to be accepted, and how a fetch reads a stream as a bounded window."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/"
---

# Streams

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

A stream has no end of result set, so FACE reads it as a **window**. A fetch listens for a bounded time, or reads a bounded number of records, and returns what it collected. The window and the caps are settings on the connection, with defaults and ceilings. Whatever a bound cuts off is stated on the result, not dropped in silence.

You add all of these in **Settings › Integrations › Data sources**. They appear in the telemetry group of the connection form.

| Connector | Form card | Connection type | Reads |
| --- | --- | --- | --- |
| **Apache Kafka** | Apache Kafka | `kafka` | Topic list and declared schemas (no record read); the tail of selected topics on a fetch |
| **MQTT** | MQTT Bus | `mqtt` | Messages on the topics you list, for a window |
| **RFID readers** | RFID Reader | `rfid` | One inventory round from a reader, LLRP or HTTP |
| **Sensor gateway** | Sensor Gateway | `sensorgateway` | Declared Modbus/TCP or HTTP channels, polled for a window |
| **GPS and telematics** | GPS Telematics | `gps` | Fleet position, from the provider's API |
| **IoT** | | `iot` | The older IoT type. It resolves to the MQTT connector. |
| **CCTV cameras** | | `cctv` | Camera and video feeds |

## What every connector here requires

No connector may be used without its security settings, and there is no plaintext option. The same check runs when a connection is created and again before every read of a stored connection. A connection that fails is refused with a sentence naming the setting to fix, and it is kept as it is: open it in **Settings › Integrations** and upgrade it.

| Connector | What it must have |
| --- | --- |
| Kafka | `security_protocol` `sasl_ssl`, `sasl_mechanism` `scram-sha-512` or `scram-sha-256`, a username and its `password`. A Schema Registry, when named, over `https://` with its own user and password. |
| MQTT | A `tls://`, `ssl://` or `mqtts://` broker, `use_tls` on, a username and its `password`. |
| RFID | LLRP over TLS, or an `https://` event API. |
| Sensor gateway | Modbus/TCP over TLS, or an `https://` endpoint. |
| GPS | An `https://` provider API. A raw NMEA tracker feed is refused: it is a plain TCP stream FACE cannot secure, so use the tracker's HTTPS API (`generic_rest`). |
| All | `insecure_skip_verify` is refused, and so is any cleartext scheme on an address setting. |

Passwords, tokens and API keys are never part of the connection record. They are lifted into a sealed credential bundle on the way in and never returned.

Where a source is internal by nature, such as a dock-door reader or a cold-room gateway, the connector's network policy allows internal addresses by default. Every connection can set `allow_internal_network` to `false`. See [Network egress controls](/face/admin-guide/sec-network-egress).

## The readings FACE does not invent

The MQTT, RFID and sensor-gateway connectors share one reading shape: asset, device, observed time and where that clock came from, metric, value and whether it was stated, unit, stated limits, source and transport. They keep one rule: absence stays absence. No unit is defaulted, no limit is assumed, and a failed channel is a row saying so, never a 0. See each connector's page for the details.

The pages for **GPS and telematics**, **IoT** and **CCTV cameras** describe those connectors.
