---
type: Guide
title: "Flipper edge reader"
description: "Connect FACE to a handheld Flipper Zero reader (the Arlo card) and a WiFi sensing device (the Sniffer card) through their device agents, and what the Component control card is: an approval-gated command path to a component's own API."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/edge-flipper/"
---

# Flipper edge reader

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Two cards in **Settings > Integrations > Data sources** read a device that someone
carries or places on site, and a third sends approved commands:

| Card | Connection type | What it is |
| --- | --- | --- |
| **Arlo** | `flipper` | A handheld Flipper Zero reader, carried on a yard walk, a dock inspection or a cold-store sweep |
| **Sniffer** | `pineapple` | A WiFi sensing device that reports the access points and devices seen near it |
| **Component control** | `control` | Sends an approved command to a component's own control API (see the last section) |

All three sit in the group **Sensors & telemetry**. Arlo and Sniffer use the same
relay pattern, described next.

## How the relay works

FACE never talks to the device directly. It makes HTTPS requests to a **device
agent** that runs next to the device and owns its link to it. Replugs, flat
batteries and reboots are handled locally by the agent. The connection holds the
agent's address and a token, never the device's own login.

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| Device agent URL | `agent_url` | The agent's `https://` address, for example `https://arlo-agent.example:8137`. `http://` is refused, and so is an address with no scheme. Also read from `endpoint`, `url`, `base_url` or `host`. |
| Reader ID | `reader_id` | A label for this reader, passed to the agent and carried onto readings. |
| Location | `location` | Where the device is used, passed to the agent. |
| Agent token | `token` | Credential, sent as `Authorization: Bearer`. |

These settings are stored as connection properties. The agent is usually on a local
network, so internal addresses are allowed by default. Set `allow_internal_network`
to `false` to forbid them. See [Networking and address policy](/face/admin-guide/data-sources-networking).

Both connectors:

- **Test** calls the agent's `/healthz` and succeeds only when the agent reports a
  connected device. Otherwise the message says which layer failed: the agent is
  running with no device, or the link is open but the device does not answer.
- **Fetch** calls `/readings` with the settings above and returns
  **`SensorReading`** rows exactly as the agent reported them (the columns are on
  **Telemetry: MQTT, RFID, GPS, sensors**). Responses are capped at 1 MiB. An agent
  answer with `success: false` is passed through as a failure, and an empty answer
  is never reported as success.
- After a passing Test, the page lists the subsystems the agent's `/capabilities`
  catalogue says it can read. Subsystems the agent lists but cannot yet read are
  named in the reason, not offered as data.

## Arlo: the handheld reader

Arlo is for places fixed telemetry does not reach, such as a third-party crossdock,
a trailer from a carrier who shares no feed, or an uninstrumented freezer room.

- Type spellings: `flipper`, `flipperzero`, `handheld`, `fieldreader`.
- The agent can pass further sweep context to the reader when you set these
  properties: `reference` (or `shipment_reference`), `carrier`, `threshold_source`,
  `threshold_min`, `threshold_max` and `max_excursion_minutes`. The wizard does not
  draw them; add them under Advanced properties.
- On **Ask**, an Arlo connection's card offers **Field reader**, the live stream,
  and **Devices**, with that connection already chosen.

Readings from a handheld are sparse and hand-initiated. A gap between two readings
means nobody was standing there, not that a feed dropped. FACE states a cadence only
when a sweep was configured with one.

### What it will not fabricate

A Flipper Zero has **no cargo thermometer**. Its only onboard temperature is the
battery fuel gauge inside its own case. The agent reports that value as
`reader_enclosure_temperature`, and FACE never renames, rescales or reinterprets a
metric. A reading that measures the reader keeps saying so. Thresholds and their
`*_stated` flags are copied verbatim from what the operator stated for the sweep.

## Sniffer: the WiFi sensing device

Sniffer is a different device on the same relay. Where Arlo reads tags (NFC, RFID,
infrared and similar), Sniffer reports which WiFi access points and which wireless
devices are seen near it.

- Type: `pineapple` (the card is named Sniffer; `sniffer` is accepted as a spelling).
- Example agent address: `https://sniffer-agent.example:8730`.
- Only **Reader ID** and **Location** are passed to the agent as sweep context.
- Sightings come back as readings, one row per access point or device seen, with
  the metrics the agent names (`wifi_ap_sighting`, `wifi_client_sighting`). FACE
  does not interpret them, grade them or add thresholds.
- Whether a sighting carries a signal figure is the agent's decision, copied
  through. A row with no numeric value has `value_stated` false.
- The connector only reads presence sightings. It never runs an active wireless
  action. A subsystem the agent lists but this connector does not exercise is named
  in the reason and not offered as data.
- A Sniffer connection has no live view on **Ask**. Its data reaches analysis
  through fetches.

## Component control

The **Component control** card is different from every other card: it does not
read a source. It is the destination for a command that FACE has drafted from
evidence and that a person has approved.

How the command path works, from the code:

- **Approval first.** A command never runs without a current human approval of the
  card that holds it. There is no setting that bypasses this. The approval is
  re-checked against the card's content at the moment of sending.
- **Fail closed.** With no control connection, a missing endpoint or a missing
  credential, nothing is sent and the command stays a draft for download.
- **API control plane only.** FACE sends to the component's own documented control
  API. It does not use a radio path.
- **Grounded, not invented.** A command is composed deterministically from evidence
  (the component's identity from a connector sighting, SKUs and fleet from
  inventory or knowledge). A parameter with no evidence is left empty. A command is
  never parsed out of a model's free text.
- **Dry run.** A dry run renders and validates the exact bytes that would be sent
  and sends nothing.
- **Once only.** A command id that was already sent or acknowledged is not sent
  again.
- **Acknowledgement.** Success means the component acknowledged. The
  acknowledgement is recorded as the component returned it. An empty or failed
  acknowledgement is a failure.

| Transport | What FACE does |
| --- | --- |
| `http` | `POST`s a JSON command (`runink.fleet_command.v1`: `command_id`, `component`, `verb`, and where stated `fleet_id`, `skus`, `quantities`, `params`, `summary`) to the endpoint. Any 2xx is an acknowledgement; the body is kept, capped at 64 KiB. |
| `mqtt` | Publishes the same JSON at QoS 1 to the command topic on the broker, and waits for the broker's acknowledgement. |

Wizard fields: **Transport**, **Endpoint** (http), **Broker URL** and **Command
topic** (mqtt), **Use TLS**, **Allow internal addresses**, and one credential:
**Token**, **API key** or **Password**. A user name for basic authentication is a
property. Every request has a 20 second limit.

> **Note:** In the current build the connection-type list the server offers to the
> wizard contains only types that have a reading connector, and Component control
> has none. As a result the card is not offered for saving on this server yet,
> and the generic connection security check has no rule for the type. The command
> path above is what runs once such a connection exists.
