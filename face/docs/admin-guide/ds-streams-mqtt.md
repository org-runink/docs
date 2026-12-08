---
type: Quickstart
title: "MQTT"
description: "Connect an MQTT 3.1.1 broker over TLS with a login. FACE subscribes to the topics you list for a bounded window, then turns each message into a sensor reading row without guessing units, assets or limits."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/mqtt/"
---

# MQTT

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Connection type `mqtt`. The aliases `mqtts`, `iothub`, `sensorbus` and `messagebus` resolve to the same connector, and so does the older `iot` type. In the connection form the card is **MQTT Bus**.

FACE is a reader. It subscribes and listens. It never publishes, sets no Last Will, and always starts a clean session, so nothing queues for it between fetches. A fetch sees the messages that arrive in its window, plus whatever the broker has retained.

## Add the connection

1. Open **Settings › Integrations › Data sources** and choose **MQTT Bus**.
2. Fill in the form. The password goes into a sealed credential bundle and is never returned.
3. Test the connection, then add it.

| Form field | Name | Notes |
| --- | --- | --- |
| Broker URL | `broker_url` | `tls://host:8883`. `ssl://` and `mqtts://` mean the same. A bare `host:port` is dialled as the other settings say, but a secured connection needs a TLS scheme (see below). |
| Topics | `topics` | Topic filters to subscribe to. The broker honours `+` and `#`. **Empty is a configuration error, never "everything"**: subscribing to `#` would pull a whole plant. |
| QoS | `qos` | 0 or 1. Unset and 0 both mean 1 (at least once). QoS 2 is refused: its handshake is not implemented. |
| Client ID | `client_id` | Optional. Empty means FACE derives a stable one from the connection ID, so a reconnect resumes and does not fan out sessions. |
| User | `username` | Required. |
| Password | `password` | Credential. Required. |
| Collect for (seconds) | `collect_seconds` | How long a fetch listens. Empty means 15 seconds. Maximum 5 minutes. A bus has no end of result set, so the window is the query. |
| Use TLS | `use_tls` | Must be on. |

Two more settings exist on the connection record but not on the form: `max_messages` (messages kept per fetch; default 500, maximum 20,000) and `protocol_version`. `insecure_skip_verify` is refused when set.

## Security rules

FACE refuses an MQTT connection unless all of these hold, and each refusal names the setting:

- The broker URL has a TLS scheme: `tls://`, `ssl://` or `mqtts://`. A `tcp://` or `mqtt://` address is cleartext and is refused. `broker_url has no TLS scheme: write it as tls://host:8883`
- `use_tls` is on.
- `insecure_skip_verify` is off. The broker's certificate is always checked.
- A username is set and the `password` credential is present.

`ws://` and `wss://` addresses are not usable: MQTT over WebSocket is not implemented, and FACE says so rather than dialling a port and failing on framing. Use `tls://`.

## Protocol limits

Only MQTT 3.1.1 is spoken. `protocol_version` 5 and 3 are refused by name, never downgraded. Not implemented: MQTT 5, MQTT 3.1, WebSocket transport, publishing, QoS 2 delivery, persistent sessions and Last Will. A message larger than 1 MiB is refused.

## What a message becomes

Each message is one row in FACE's sensor-reading shape (asset, device, observed time, metric, value, unit, stated limits, source, transport `mqtt-3.1.1`). FACE reads what the message states and fills in nothing:

- **Unit** is set only when the payload states one, or when the key names it: `temp_c` is Celsius, `temp_f` is Fahrenheit, `temperature` states nothing and gets no unit.
- **Limits** (`threshold_min` and `threshold_max`) come only from the payload. A setpoint is recorded as an attribute and never becomes a limit.
- **Asset** is read from payload keys such as `asset_id`, `trailer_id` or `pallet_id`. It is not guessed from the topic layout. The full topic always rides in the row's attributes. If you know which topic segment names the asset, set the connection property `asset_topic_segment` to its index.
- A message that cannot be read as a number is still a row, with the value marked as not stated. A message that arrived is evidence even when it is not a measurement.

A fetch can also take a comma-separated topic filter as its query, which replaces the connection's topics for that fetch.

See also [Sensor gateway](/face/admin-guide/ds-streams-sensorgateway) and **RFID** for fixed probes and readers, and **Network egress controls** for the address policy.
