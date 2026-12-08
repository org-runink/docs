---
type: Guide
title: "Networking and address policy"
description: "How FACE connectors dial the addresses you type: IPv6 and IPv4 together, how to write addresses and ports, which addresses are always refused, the allow_internal_network setting and its per-connector defaults, redirects, proxies, body caps, and what leaves the platform."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/networking/"
---

# Networking and address policy

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

## IPv6 and IPv4 together

Many data platforms are reachable only over IPv4, and the Runink platform runs on
IPv6. No connector pins an address family.

- Connector TCP dials use Go's standard dialer, which tries IPv6 and IPv4 addresses
  together (Happy Eyeballs, RFC 8305) when a name resolves to both. This covers the
  HTTP-based connectors, the raw-socket protocols (MQTT, LLRP, Modbus, Kafka, RTSP),
  and the PostgreSQL and MySQL drivers.
- Reaching an IPv4-only service from an IPv6-only network needs NAT64 or an
  equivalent egress path. That is a deployment concern, not a connector setting.
  FACE checks an address in the NAT64 prefix (`64:ff9b::/96`) as the IPv4 address it
  translates to, so the policy below cannot be bypassed that way.

## Writing addresses

- **IPv6 literals need brackets when a port is given:** `[2001:db8::10]:5432`,
  `rtsps://[2001:db8::20]:322/stream`, `tls://[2001:db8::30]:8883`.
- **A bare IPv6 literal without a port is also accepted** where a connector applies a
  default port. FACE decides whether a port is present by parsing, not by looking
  for a colon, so `2001:db8::10` gets the default port added and is bracketed
  correctly.
- **Default ports used when none is written:**

  | Protocol | Default port |
  | --- | --- |
  | PostgreSQL | 5432 |
  | MySQL | 3306 |
  | MQTT over TLS | 8883 (1883 without TLS, which is refused) |
  | LLRP | 5084 |
  | Modbus-TCP over TLS | 802 (502 without TLS, which is refused) |
  | Kafka | 9092 |
  | RTSPS | 322 when describing a camera. Test dials 554, so write the port in the URL. |

- Every address must use an encrypted transport. These schemes are refused
  wherever an address appears, in a setting or a property: `http://`, `ws://`,
  `tcp://`, `mqtt://`, `rtsp://`, `ftp://`, `amqp://` and `plaintext://`. See
  **Security requirements**.
- An address must not contain credentials (`user:pass@`). Store the credential on
  the connection instead.

## The address policy

Connectors dial addresses that people type into a form. To stop those addresses
from reaching the platform's own internals, every outbound connection is checked on
**the address actually being connected to, after DNS resolution**, for every dial,
including each hop of a redirect.

**Always refused, on every connector, with no setting to allow them:**

- the unspecified address (`0.0.0.0`, `::`)
- multicast addresses
- the cloud instance-metadata addresses (`169.254.169.254` and `fd00:ec2::254`). The
  instance-metadata service is never a data source.

**Governed by `allow_internal_network`:** loopback, private ranges, link-local,
carrier-grade NAT (`100.64.0.0/10`) and IPv6 unique-local addresses.

### The default depends on the connector

The default reflects where that kind of source normally lives.

| Default | Connectors |
| --- | --- |
| Internal addresses **allowed** | MQTT, RFID, GPS, sensor gateway, CCTV and video, Kafka, the Arlo and Sniffer device agents, logistics APIs, PostgreSQL, MySQL |
| Internal addresses **refused** | Web pages and cloud services: Salesforce, ServiceNow, SharePoint, Dynamics 365, Shopify, SAP, BigQuery |

A dock-door reader, a cold-room gateway and a plant broker are internal by
construction, so refusing internal addresses by default would break them. A public
web page is the opposite.

Where the default is "allowed", the policy still blocks the metadata, multicast and
unspecified addresses, removes proxies and locks redirects. It does not ban private
networks. The real control there is that the person who configured the connection
is authenticated and audited.

### Changing it on a connection

Set the property `allow_internal_network` (also accepted: `allow_private_network`,
`allow_internal`) to `true` or `false`. It overrides the default in either
direction, and it is stored with the connection. When an address is refused, the
message names the property:

```text
refusing to reach 10.1.2.3: it resolves to a private address, which is inside this deployment's own network rather than on the public internet. If that is genuinely the source you mean, set `allow_internal_network=true` on this connection
```

The **Component control** card has its own **Allow internal addresses** field.

### Redirects and proxies

- **Redirects.** HTTP connectors follow at most 5 redirects, and only to the **same
  host**. A redirect to another host is refused, so a credential sent to the source
  you named is never replayed to a different one:
  `refusing to follow a redirect from … to …`.
- **Proxies.** Connector HTTP clients use **no proxy**, so the address that is
  checked is the address that is connected to.

### What the policy does not cover

A public address that fronts an internal service, such as a load balancer, is
allowed. Address policy cannot see through it.

## Timeouts and body caps

Every connector bounds its dial, its handshake and its response body. A response
over its cap is refused rather than read short. See each connector page for its
figures. When a body exceeds its cap, the message is:

```text
… returned more than N bytes: refusing to report a partially-read answer as a complete one — narrow the request (a shorter collection window, a smaller page size, a single resource) or point the connection at an endpoint that pages
```

## What leaves the platform

Connectors only reach the sources you configure. Separately, when FACE looks
something up outside the cluster (a web metasearch for context), it sends only text
that names one of the tenant's own confirmed public names, trimmed to 120
characters. If no tenant policy was resolved for the run, or the lookup was not
chosen for it, no query is sent, and the result says so: `No external sources were
consulted`.
