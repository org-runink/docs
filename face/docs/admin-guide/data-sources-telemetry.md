---
type: Guide
title: "Telemetry: MQTT, RFID, GPS, sensors"
description: "Connect FACE to an MQTT broker, an RFID reader, a GPS or telematics provider and a Modbus or HTTP sensor gateway over encrypted links: the cards, settings and limits, what Test proves, and the SensorReading row all four return."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/telemetry/"
---

# Telemetry: MQTT, RFID, GPS and sensor gateways

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Four connectors read physical telemetry: a message bus, a tag reader, a fleet
tracker and a fixed probe gateway. Each speaks its protocol natively: MQTT 3.1.1
packets, LLRP inventory rounds and Modbus-TCP register reads are written in FACE,
with no third-party protocol library. All four return one row type,
**`SensorReading`**.

You add them in **Settings > Integrations > Data sources**, under the group
**Sensors & telemetry**, with these cards: **MQTT Bus**, **RFID Reader**,
**GPS Telematics** and **Sensor Gateway**. A connection must be saved before it
can be tested. Select **Test** on its row, or use **Test & save** in the wizard.

On **Ask**, each connection's card then offers **Live sensors** and **Devices**,
with that connection already chosen.

Every link must be encrypted. See each section below and **Security requirements**.

Plant equipment normally sits on private networks, so these four connectors accept
internal addresses by default. Set `allow_internal_network` to `false` on a
connection to forbid them. The cloud instance-metadata address is always refused.
See [Networking and address policy](/face/admin-guide/data-sources-networking).

## Rules every connector follows

- **An empty batch is not a success.** A connector that connected and received
  nothing returns a failure with `<type> connector reached <what> and received no readings`.
  A silent reader is reported as silent, never as "no excursions".
- **Zero means "use the default"** for every window and cap below. It never means
  "collect nothing". A value above a maximum is reduced to the maximum.
- **Readings are sorted** by observed time, then asset, then metric.
- **What Test does not establish.** A passing Test does not show that a sensor is
  publishing, that an antenna is attached or aimed, that a probe is calibrated, or
  that any reading exists.
- **None of the four has a catalogue.** There is nothing to list on the page that
  follows a passing Test, and it says so.

## MQTT Bus

| | |
| --- | --- |
| Type spellings | `mqtt`, `mqtts`, `iot`, `iothub`, `sensorbus`, `messagebus`, `iottelemetry` |
| Protocol | MQTT 3.1.1 only (protocol level 4) |

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| Broker URL | `broker_url` | `tls://host:8883`. `ssl://` and `mqtts://` also work. `tcp://`, `mqtt://`, `ws://` and `wss://` are not usable: the first three are cleartext and are refused, and MQTT over WebSocket is not implemented. A bare `host:port` is refused by the security rule. The default port is 8883 with TLS. |
| Topics | `topics` | Topic filters. **Required.** An empty list is an error, and FACE never subscribes to `#` by default. A fetch can override the list with comma-separated filters. |
| QoS | `qos` | FACE always subscribes at QoS 1. `0` is read as the default, `1`. `2` is refused. |
| Client ID | `client_id` | The default is a stable id derived from the connection. |
| User | `username` | Required. |
| Password | `password` | Required credential. |
| Use TLS | `use_tls` | Must be on. |
| | `collect_seconds` | The listening window: default 15 s, maximum 5 minutes. |
| | `max_messages` | Default 500, maximum 20,000. |
| | `protocol_version` | `4`, or `0` for the default. `5` and `3` are refused with an explanation. |
| | property `asset_topic_segment` | The index of the topic segment that holds the asset id. |

The broker's certificate is always checked. `insecure_skip_verify` is refused.

- **Test** dials the broker and completes the MQTT connect handshake within 10
  seconds, then disconnects. It does not subscribe, so it cannot tell you that a
  topic filter is allowed.
- **Fetch** subscribes, listens for the window, and decodes each message into
  readings:
  - JSON objects, arrays, numbers, booleans and numeric strings become readings.
  - When a JSON value names no metric, the metric comes from the last segment of the
    topic.
  - Payloads that are not JSON are kept as rows with `payload_kind` and a short
    sample.
  - Topic, QoS and the retained flag go into `attributes`.
- A session is clean on every connect. A legacy `iot` connection that declares
  another protocol, such as AMQP, is refused by name.

## RFID Reader

| | |
| --- | --- |
| Type spellings | `rfid`, `epc`, `llrp`, `tagreader` |

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| Protocol | `protocol` | `llrp` (the default; `llrps` also works) or `http` (also `https`, `rest`). |
| Endpoint | `endpoint` | LLRP: `host` or `host:5084`. HTTP: the reader's event API base URL, which must be `https://`. |
| Reader ID | `reader_id` | Carried onto every reading. It defaults to the endpoint. |
| Location | `location` | Where the reader physically is, carried onto every reading. |
| Antenna ports | `antenna_ports` | Antennas to enable (1 and up). Empty means all. A port the reader does not report is an error. |
| Collect for (seconds) | `collect_seconds` | The inventory round: default 10 s, maximum 2 minutes. |
| | `max_reads` | Default 1,000, maximum 50,000. |
| Report duplicates | `report_duplicates` | Report every sighting instead of first and last seen per EPC. |
| Use TLS | `use_tls` | Implied by `https://` or `llrps://`. **Required for LLRP**: LLRP has no login of its own, so TLS is all it offers, and a link without it is refused. |
| | property `api_key_header` | The header for an API key. The default is `X-API-Key`. |

There is no registered port for LLRP over TLS. A TLS reader on a non-standard port
must say so in the endpoint.

Credentials apply to **HTTP readers only**, tried in this order:

1. **Token**, sent as `Authorization: Bearer`.
2. **API key**, sent in the API-key header.
3. **Password** with the `username` property, sent as HTTP Basic.

- **Test** for LLRP connects and waits for the reader's connection-attempt event
  (8 seconds). For HTTP it makes one `GET` to the event API.
- **Fetch** runs an inventory round and returns one reading per tag sighting. EPC,
  antenna, RSSI and read count go into `attributes` when the reader states them.
  HTTP event bodies are capped at 16 MiB, and an over-cap stream is refused rather
  than reported as a short round.

## GPS Telematics

| | |
| --- | --- |
| Type spellings | `gps`, `telematics`, `eld`, `tracker` |

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| Provider | `provider` | `samsara`, `geotab` or `generic_rest` (also `generic`, `rest`, `http`, `https`). If it is empty and the endpoint is `http(s)://`, `generic_rest` is used. |
| Endpoint | `endpoint` | The provider's REST base URL, `https://`. Required. |
| Asset IDs | `asset_ids` | Restrict to these vehicles or assets. A fetch may narrow further, only within this set. |
| Look back (minutes) | `lookback_minutes` | Default 60, maximum 7 days. |
| Include sensor readings | `include_sensors` | Also request reefer and cargo sensor channels where the provider has them. |
| | property `carrier` or `fleet` | Carried onto readings. |

A raw NMEA feed (the `nmea` provider and type) is refused: it is an unencrypted TCP
stream. Use the tracker's https API instead.

Credentials by provider:

| Provider | Credentials |
| --- | --- |
| Samsara | `api_key`, `token` or `bearer_token` |
| Geotab | `database`, `username`, and `password` or `session_id` |
| Generic REST | `token` or `bearer_token`, or `api_key`, or `username` and `password` |

- **Test** makes one request: Samsara `GET /fleet/vehicles/stats?types=gps&limit=1`,
  Geotab a `Get` of one `Device`, generic REST one request to the endpoint.
- **Fetch** returns position fixes as readings (metric `gps_fix`, with `latitude`,
  `longitude` and `geo_stated`), with speed and heading in `attributes`, and sensor
  channels where requested.
  - At most 5,000 readings and 20 pages. Truncation is stated in the message.
  - REST bodies are capped at 8 MiB.
  - Units come from the provider, never assumed.

## Sensor Gateway

| | |
| --- | --- |
| Type spellings | `sensorgateway`, `sensor`, `modbus`, `temperature`, `infrared`, `thermal`, `probe` |

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| Transport | `transport` | `modbus_tcp` (the default) or `http`. `mqtt` is refused here: use an MQTT Bus connection, which returns the same rows. |
| Endpoint | `endpoint` | Modbus: `host` or `host:802`. HTTP: an `https://` base URL. A Modbus host with no port gets 802 with TLS. |
| Unit ID | `unit_id` | The Modbus unit (slave) id. |
| Channels | `channels` | **Required.** There is no safe default register. A JSON list of channels (below). |
| Collect for (seconds) | `collect_seconds` | The sampling pass: default 15 s, maximum 5 minutes. |
| Poll every (seconds) | `poll_interval_seconds` | Default 5 s. It is carried on readings as `sampling_interval_seconds`. |
| Use TLS | `use_tls` | **Required for Modbus.** Modbus has no login of its own, so a gateway without TLS (Modbus/TCP Security, port 802) is refused. |

HTTP credentials: `token`, `api_key`, or `username` and `password`.

Each channel states its own mapping:

| Field | Meaning |
| --- | --- |
| `asset_id` | What is measured. Required. |
| `device_id` | What measures it. |
| `metric` | Required, and written to the reading verbatim, for example `temperature`, `humidity` or `door`. FACE never invents one. |
| `address` | Modbus: the zero-based starting register (0 to 65535). HTTP: the JSON path of the value. Required. |
| `register_type` | `holding` (default), `input`, `coil` or `discrete`. |
| `data_type` | `int16` (default), `uint16`, `int32`, `uint32` or `float32`. Word-swapped variants of the 32-bit types are accepted. |
| `scale`, `offset` | `value = raw * scale + offset`. A `scale` of 0 means 1. |
| `unit` | Written to the reading's `unit`. |
| `threshold_min`, `threshold_max`, their `_stated` flags, `threshold_source` | The band the product spec states, and where it is stated. Leave unset when nobody stated one. |

- **Test** connects and **reads the first channel**. A failure names the channel,
  register and unit. A Modbus exception is reported as the device's own refusal.
- **Fetch** polls every channel at the interval for the whole pass. The raw
  register value goes into `attributes`. HTTP responses are capped at 8 MiB.
- The channel list you configure is the schema, because Modbus has no register map.

## The SensorReading row

Every telemetry connector, and the device-agent connectors on **Flipper edge reader**, returns rows with these columns, in this order:

| Column | Meaning |
| --- | --- |
| `asset_id` | The thing measured, for example `REEFER-12` |
| `device_id` | The thing measuring |
| `reading_id`, `window_id` | The reading id, and the monitoring run it belongs to |
| `reference`, `carrier` | Shipment or monitoring reference and carrier, **only when the source states them** |
| `observed_at` | RFC 3339, UTC |
| `observed_at_source` | Whose clock: `device`, `gateway`, or `received` (receipt time, used when the wire carries no timestamp) |
| `metric`, `value`, `value_stated`, `unit` | The measurement. `value_stated=false` marks a row with no numeric payload (a heartbeat, a door event, a tag sighting). Such rows are kept, because a gap in a feed is evidence too. |
| `threshold_min`, `threshold_min_stated`, `threshold_max`, `threshold_max_stated`, `threshold_source` | The band **the source stated**, and where |
| `sampling_interval_seconds` | The configured cadence. `0` means the source did not say. |
| `max_excursion_minutes`, `max_excursion_minutes_stated` | The excursion allowance stated by the spec |
| `load_reference`, `load_value`, `load_value_stated`, `load_value_currency` | The load on the asset, where named. `load_value` is money only with an ISO 4217 `load_value_currency` stated by the source. A load's weight never fills it and is kept in `attributes` as `load_weight`, `load_weight_field` and `load_weight_unit`. |
| `location`, `latitude`, `longitude`, `geo_stated` | Where the reading was taken |
| `source`, `transport` | The connection type and the protocol actually spoken |
| `quality` | The **source's own** quality flag. FACE never computes it. |
| `attributes` | Everything else the protocol knew, such as EPC and antenna, speed and heading, register and raw count, or topic |

### The stated flags

In a bare numeric field, "the probe read 0 degrees" and "the row has no reading"
look the same, and in a cold chain they are opposite facts. So every connector sets
each `*_stated` flag from whether the source carried the field, never from whether
the value is non-zero:

- A threshold is never assumed. FACE does not assume 2 to 8 degrees Celsius because
  an asset is called REEFER. A band that no one stated stays unstated, and analysis
  reports that the threshold was not stated.
- A unit that is absent stays absent. FACE never assumes Celsius.
- A position without `geo_stated` is not a position.

Read a value only when its `*_stated` flag is true.
