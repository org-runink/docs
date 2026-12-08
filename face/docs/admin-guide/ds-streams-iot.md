---
type: Quickstart
title: "IoT"
description: "The older iot connection type (an endpoint plus a protocol): it is read by the MQTT connector, speaks MQTT 3.1.1 only, and must meet the same TLS and login rules; use MQTT for new connections"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/iot/"
---

# IoT

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `iot`. This is the older shape for a sensor bus: a bare `endpoint` and a `protocol`. It cannot express a subscription, so its topics are a property. FACE reads it with the **MQTT** connector, which is also what `iottelemetry`, `iothub`, `sensorbus` and `messagebus` resolve to.

For a new sensor bus use the **MQTT Bus** card (type `mqtt`), which has real settings for topics, QoS, the collection window and TLS. See [MQTT](/face/admin-guide/ds-streams-mqtt).

## Settings and credentials

| | Names |
| --- | --- |
| Settings | `endpoint`, `protocol` |
| Properties the connector also reads | `topics` (a comma-separated list), `username`, `client_id`, `use_tls`, `collect_seconds`, `max_messages` |
| Credentials | `api_key` is the catalogue's name. The connector also reads `password`, `mqtt_password` and `token` |

- `endpoint` is the broker: `tls://host:8883` (or `ssl://`, `mqtts://`), or a bare `host:port`.
- `protocol` must be empty or one of `mqtt`, `mqtts`, `tcp`, `tls`, `ssl`. Anything else, `amqp` included, is refused with a message saying the connector speaks MQTT only.
- `topics` is required. An empty list is a configuration error, never "everything": subscribing a claims platform to `#` would pull a customer's whole plant.

## Transport security

FACE saves and tests only a secured connection. For `iot` that means:

- the broker address uses `tls://`, `ssl://` or `mqtts://`. A `tcp://`, `mqtt://` or `ws://` address is refused, and a bare `host:port` is flagged because FACE would dial it unencrypted. (`wss://` passes this rule, but the connector does not speak WebSocket and refuses it when it connects);
- the `use_tls` property is on;
- a username is set (the `username` property);
- the `password` credential is stored. A credential stored only under the name `api_key` does not satisfy this rule;
- certificate checks stay on. `insecure_skip_verify` is refused.

This is the main reason to prefer the **MQTT Bus** card: its form asks for these directly.

## What FACE reads

FACE is a read-only consumer. It connects, subscribes at QoS 1 for a collection window (15 seconds by default, at most 5 minutes) and keeps up to 500 messages (at most 20,000). The session is clean, so nothing queues between fetches: a fetch sees the window it listened in, plus anything the broker had retained.

Not spoken, and refused by name rather than approximated: MQTT 5, MQTT 3.1, MQTT over WebSocket, publishing, QoS 2 delivery, persistent sessions and last-will.

FACE decodes what the payload states and does not guess the rest:

- A **unit** is set only where the payload states one or its key names one (`temp_c`). It is never defaulted.
- A **threshold band** comes only from the payload. A setpoint is recorded as an attribute and is not turned into a band.
- The **asset** is not reverse-engineered from the topic layout. The full topic is kept on each row. If you know which topic segment names the asset, set the property `asset_topic_segment` to its index.
- A message that cannot be decoded into a number is still kept as a row, marked as not a stated value. A message that arrived is evidence even when it is not a measurement.

A single packet over 1 MiB is refused.

## What the test proves

The test performs a real MQTT `CONNECT` and `CONNACK` and disconnects. It shows that the host resolves, the port accepts, TLS completes, the broker speaks MQTT 3.1.1, and it accepted this client id and credentials. It does not subscribe. It does not show that any sensor is publishing, that the topics exist, that this login may read them (topic permissions are enforced at subscribe), or that anything on the bus is in a decodable shape. Only a fetch shows that.

## Discovery

MQTT has no catalogue call, and FACE does not default to `#` to build one, so discovery returns no catalogue. You need to know your topic tree.
