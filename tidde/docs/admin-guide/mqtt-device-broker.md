---
type: Guide
title: "MQTT device broker"
description: "Issue certificates for devices and gateways that connect to the Runink Server's MQTT broker, understand the per-device topic rule, and watch the broker's backlog."
tags: [tidde, admin, administration, mqtt, devices]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 60
resource: "https://docs.runink.org/tidde/docs/admin-guide/mqtt-device-broker/"
---

# MQTT device broker

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

> **Next Server release.** The broker ships in the next Runink Server release; it is not in the images released before it (`river-payload/docs/MQTT-BROKER.md`).

The Runink Server runs an MQTT broker (Eclipse Mosquitto, built from source) as a workload in its cluster. Devices and gateways connect to it over **mutual TLS**, and each device may use only its own topics. This page is about issuing device certificates and watching the broker. It is the TIDDE side; the broker's internals are in `river-payload/docs/MQTT-BROKER.md`.

## How a device is identified

- A device connects to port **8883** of the edge node with a client certificate.
- The certificate's **CN becomes the MQTT username**. The password file is not used for devices.
- The access-control list lets every device read and write under `devices/<CN>/#` and nowhere else. A device named `dock3-probe-17` may use `devices/dock3-probe-17/#` only.
- An anonymous client, a client with no certificate, and a client with a certificate from another CA are all refused at the TLS handshake.

Plaintext port 1883 is **off**. An operator who must accept a device that cannot do TLS can opt in with a ConfigMap, and the firewall then has to open 1883 from the device network only. It is not recommended: the device's username and password cross the network in clear text.

## Issue a device certificate

Run on the Server, as root (the command reads the cluster's administrator credentials):

```sh
sudo tidde mqtt device-cert --cn dock3-probe-17 --out ./dock3-probe-17
sudo tidde mqtt device-cert --cn gw-north --csr gw-north.csr --out ./gw-north --days 730
```

| Flag | Meaning |
| --- | --- |
| `--cn` | the device id: the certificate CN and the MQTT username (required) |
| `--out` | directory to write into, created with mode 0700 (required) |
| `--days` | validity in days; default 365, at most 825 |
| `--csr` | a PEM certificate request from the device: certify its own key instead of generating one |
| `--mode` | the cluster access mode; with no `--mode` and no `TIDDE_MODE` the command works on this node's cluster |

Without `--csr` the command generates the device key. It writes `ca.crt`, `<cn>.crt` and `<cn>.key`, all mode 0600. With `--csr` no `<cn>.key` is written, because the key is the device's own. The command prints the expiry time and the connection summary, and never prints key material. It will not overwrite an existing device certificate or key: move it away first (`grpc/internal/cli/mqtt.go`).

Hand the files to the device and keep no copy of the key. The device connects to `mqtts://<edge-node>:8883` with the certificate and no password.

### Rules for the device id

The CN is also a topic segment, so it is validated (`grpc/operators/placement/mqttauth/certs.go`):

- not empty, at most 64 bytes, printable ASCII, no spaces;
- must not contain `/`, `+` or `#`, and must not start with `$`;
- must not start with `runink-`, in any case. That prefix is reserved for the broker's own users: a device holding one would inherit that user's access.

A device key must be ECDSA P-256 or P-384, or RSA of at least 2048 bits.

### What the command needs

It reads the **device CA** from a cluster Secret and holds it in memory only. The CA is created once by the tidde-operator when the broker is installed, and never replaced. If the Secret does not exist yet, the command says so. **Back the device CA up off the machine:** losing it means re-issuing every device certificate, and replacing it invalidates every certificate issued from it. The broker never receives the CA's private key.

The command also checks that the broker trusts the CA it just used. If the broker's own certificate Secret was supplied by hand and trusts a different CA, the command prints a warning: the broker will refuse these certificates until that Secret is replaced.

## Credentials the operator keeps

The tidde-operator creates the broker's Secrets when the broker exists, and writes nothing on a cluster without it. You never hash a password or mint a certificate by hand:

| Secret | Holds |
| --- | --- |
| device CA | the CA used by `tidde mqtt device-cert` |
| broker certificate | the server certificate for port 8883, re-issued when the edge addresses change or fewer than 30 days remain |
| broker auth | the password file and ACL, plus the passwords of the two in-cluster users |

The in-cluster users start with `runink-`: one for FACE's ingest (it may read `devices/#`) and one for the metrics reader (it may read only `$SYS/#`). Their passwords are generated and never rotated.

## Broker statistics

A small program, `mqttstats` (`grpc/cmd/mqttstats`), runs beside the broker and exports its backlog as Prometheus metrics on port 9884, for in-cluster readers only. It exists because the broker has one limit, the global `memory_limit`, past which it refuses new messages; the backlog must be visible hours before that.

| Metric | Meaning |
| --- | --- |
| `runink_mqtt_backlog_ratio` | heap over `memory_limit`: warn at 0.5, critical at 0.8; at 1 the broker refuses |
| `runink_mqtt_heap_bytes`, `runink_mqtt_memory_limit_bytes` | the two numbers behind the ratio |
| `runink_mqtt_store_messages`, `runink_mqtt_store_bytes` | messages and bytes held (queued and retained) |
| `runink_mqtt_refused_messages_total` | uplinks lost at the broker: connections cut because it could not allocate at `memory_limit` |
| `runink_mqtt_messages_dropped_total` | messages not queued for a session (QoS 0 to an offline session, by design) |
| `runink_mqtt_clients_connected`, `runink_mqtt_clients_disconnected` | connected clients, and persistent sessions whose client is offline |
| `runink_mqtt_up`, `runink_mqtt_sys_age_seconds` | whether the numbers are fresh |

A value the broker has not reported yet is left out, never shown as 0: an unknown backlog is not an empty one. `/healthz` answers 503 when no fresh data has arrived.

Settings (environment): `MQTTSTATS_SOCKET`, `MQTTSTATS_USERNAME`, `MQTTSTATS_PASSWORD_FILE`, `MQTTSTATS_CONF`, `MQTTSTATS_LISTEN` (default `:9884`), `MQTTSTATS_STALE` (default 60 seconds) and `MQTTSTATS_BROKER_LOG`. It reads the limits from the same `mosquitto.conf` the broker loads, and refuses to start if a per-session cap could bind before `memory_limit`.

### Where the alert appears

The Server runs no separate alerting stack. TIDDE reads these metrics itself each time the **Trust › Measures** page loads (`GET /api/measures`) and judges them as the category **MQTT broker backlog** (`grpc/operators/tidde/internal/console/measures_mqtt.go`):

| Condition | Verdict |
| --- | --- |
| ratio below 0.5 | ok |
| ratio 0.5 or more | warn |
| ratio 0.8 or more | fail, high severity |
| refusals increased since the previous scrape | fail, high severity: uplinks were lost; held for 24 hours |
| metrics unreachable, or no backlog reported yet | warn, "unavailable": never ok |
| the broker is not installed | the category is not shown |

The metrics address can be overridden with `TIDDE_MQTT_METRICS_URL` on the tidde-operator.

## If the cluster is down

The broker is a cluster workload. While the cluster, its node agent or its container runtime is down, **nothing listens on 8883**, and anything devices send in that window is lost unless the device or its gateway buffers it. Choose devices and gateways with store-and-forward if an outage must not lose data.

## Not included

A LoRaWAN network server is not part of the broker: it needs a database and a cache that the platform rules do not allow without a decision, and it is not deployed.
