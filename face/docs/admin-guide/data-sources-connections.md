---
type: Guide
title: "Connections and credentials"
description: "How to add, test, switch off, rotate and delete a data source connection in Settings > Integrations > Data sources, how FACE keeps secrets apart from settings, the security rules every connection must meet, and what a Test result does and does not prove."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/connections/"
---

# Connections and credentials

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

You add a connection once, in **Settings > Integrations > Data sources**. Fetch then
reads it wherever you ask a question: on **Ask**, and per brief on **Briefs**.
FACE refuses any connection that would send data or a credential unencrypted.

**Settings > Integrations** is a row of tabs: **Channels**, **Data sources**,
**Contacts** and **Runners**.

## Who can do what

| Role | On the Data sources tab |
| --- | --- |
| Reader | Can look. Cannot add, change, delete or test a source. |
| Writer, Organisation admin | Can add, edit, rotate credentials, delete and test. |
| Service account | Cannot change or test a source from this page. |

Switching a source on or off for Fetch, and everything on the **Runners** tab, is for an
organisation admin only.

## Add a connection

1. Open **Settings > Integrations > Data sources** and choose **New connection**.
2. **Source.** Pick the type. You can search by product or by system (TMS, ERP, CRM). A card that is unavailable says why.
3. **Details.** Give the connection a name and fill in its settings and credentials. An environment label (for example `dev`, `staging`, `prod`) is free text. For Snowflake and Databricks you can instead paste a connection string.
4. **Runner.** Choose where the source is read from. If the managed runner is the only runner, this step is skipped. See [Runners](/face/admin-guide/data-sources-runners).
5. **Review.** Choose **Test & save**. FACE saves the connection, then opens the source and tells you what it found.

Which types the wizard offers is what this FACE has a connector for. The cards are:
Snowflake, Databricks, PostgreSQL, MySQL, BigQuery, Object Store, Salesforce, SAP,
ServiceNow, Guidewire, Dynamics 365, Shopify, Inventory system (IMS), further logistics
system cards (OMS, WHS, TMS, YMS, Logistics API), Files, Excel workbook, BIM / CAD plans,
Video Stream, Webpage, MQTT Bus, Apache Kafka, RFID Reader, GPS Telematics, Sensor Gateway,
Arlo, Component control and Sniffer. Each type has its own page in this guide.

A connection that an answer on **Ask** proposed opens here too, ready for you to confirm.

On a trial a connection can be added only if it is one of Databricks, Snowflake, Google
Cloud Storage (Object Store or Files with provider `gcs`), PostgreSQL or MySQL, and at most 3 are
connected. See [Access and the trial](/face/admin-guide/access-and-trial).

### Other actions on a connection

| Action | What it does |
| --- | --- |
| **Test** | Opens the source with its stored credential, read-only and time-limited, on its runner. Nothing is read from it. The attempt is audited. |
| Edit | Changes settings or the runner. The stored credential bundle is kept unless you type new values. |
| Rotate credentials | Replaces the whole stored bundle with what you type. A key left blank is absent from the new bundle. Settings stay as they are. |
| **Upgrade security** | Opens a connection that fails the security rules (below) so you can fix it. |
| Delete | Removes the credential bundle first, then the connection. |

## Choose connections in Fetch

| What you want | Where |
| --- | --- |
| Choose sources for a question | **Ask**. Each connection is a card that reads **Included in fetch** or **Not included**. An admin can switch a source active or inactive. An inactive source reads **Switched off: not read by Fetch**. |
| A source that fails the security rules | The card reads **Not secure: not read until it is fixed**, with a link **Fix in Settings > Integrations > Data sources**. |
| Choose sources for a brief | **Briefs**, in the brief's editor. Each run reads the connections ticked there. With all ticked it reads every connection, including ones added later. A brief that reads nothing cannot be saved. |
| Watch a live source | The views on the connection's card on **Ask** (below). |

Switching a connection off keeps it stored and editable. A fetch that names it is refused
with the reason, Fetch does not pre-select it, and its always-on live ingest stops. No
credential is touched.

Live connection types open a view of their own from their card, with that connection
already chosen:

| Connection type | Views on its card |
| --- | --- |
| MQTT, sensor gateway, GPS telematics, RFID reader | **Live sensors**, **Devices** |
| CCTV, video stream, camera | **Surveillance** |
| Flipper Zero field reader | **Field reader**, **Devices** |

A view opened from a card shows only that connection, with **Show all** to widen it.

## The connection record and its credentials

A connection is two things stored apart: a **record**, which holds settings, and a
**credential bundle**, which holds secrets. `Connection` in `face.proto` carries:

| Field | Meaning |
| --- | --- |
| `id` | Server-generated when empty (`conn_<nanoseconds>`). |
| `name` | Display name. It never decides how a connection behaves. |
| `type` | The connector type, for example `snowflake` or `mqtt`. Matching ignores case, spaces, underscores and hyphens. |
| `environment` | Free-form tier label. It is not a statement about what stands behind the source. |
| `runner` | Which runner executes work for this connection. Empty means the managed runner. |
| `config` | One typed configuration message for the type. |
| `properties` | A string map of extra non-secret settings. Connectors read fallbacks from it. |
| `credential_state`, `source_backing`, `active`, `security_ok`, `security_problems` | Filled in by `ListConnections` only. |

### Secrets never stay on the record

When a connection is saved, FACE moves every secret-looking field (a password, client
secret, token, key, service-account JSON, security token) into the credential bundle and
does not write it to the record. A secret-named key in `properties` goes the same way. A
connection you read back has those fields empty. Credentials are stored encrypted and
never returned by the API. Connectors read secrets only from the bundle.

The bundle is stored in FACE's encrypted application store, in the same table as the
record snapshot. Each row is sealed under a key derived for FACE and bound to its full
path, so a bundle copied into another tenant's table does not open. When a fetch runs on a
self-hosted runner, the bundle is sealed to that runner for that one dispatch. See [Runners](/face/admin-guide/data-sources-runners).

### Connection strings

For `snowflake` and `databricks` you can paste a connection string (`connection_string`):

- The settings it names become typed settings. The string wins for every setting it states. A setting it does not state keeps what the form carried.
- The secret in it goes to the credential bundle under the connector's normal key. The raw string is not kept.
- If it cannot be parsed, the save fails, so you find out when you paste.
- For Snowflake, a DSN field that FACE does not carry is refused rather than dropped, and so is an explicit host that disagrees with the account.

While a string is in use, only the string and the connection name are sent. Parsing a
string does not check that it connects.

## Security requirements

Every connection must use encrypted transport with the server's certificate checked, and
a login wherever the protocol has one. You cannot turn this off. FACE enforces it in four
places:

- **Save.** Create and edit refuse an insecure connection before anything is written, with `InvalidArgument`: `this connection cannot be saved without its security settings: <problems>`.
- **Test.** A draft that would be refused dials nothing and answers `nothing was dialled: …`.
- **Every read of a stored connection.** Fetch, Explore, discovery, data listeners, live sensors, document ingest and Test refuse a stored connection that fails the rules, with `FailedPrecondition`: `this connection is not secured: <problems>; open it in Settings › Integrations and upgrade its security`. In a fetch the sentence starts with `connection "<name>":`. The connection is kept as it is.
- **List.** `ListConnections` sets `security_ok` and `security_problems` on each connection.

Each problem is one plain sentence naming the setting or credential to fix.

**Rules for every type:**

- `insecure_skip_verify` is refused.
- A cleartext scheme is refused on every address setting, every Kafka bootstrap server and every value in `properties`: `http`, `ws`, `tcp`, `mqtt`, `rtsp`, `ftp`, `amqp` and `plaintext`. Use `https`, `wss`, `tls`, `mqtts`, `rtsps`, `ftps` or `amqps`.
- An `ssl_mode` of `disable`, `allow` or `prefer` is refused.
- A Kafka `security_protocol` of `plaintext` or `sasl_plaintext` is refused.
- A connector type with no security rule cannot be used.

**Rules per type:**

| Type | What it needs |
| --- | --- |
| Kafka | `security_protocol` `sasl_ssl`, `sasl_mechanism` `scram-sha-512` or `scram-sha-256`, a `username` and a `password` credential. `ssl` alone is refused because it carries no login. A Schema Registry, when set, needs `https` and its own `schema_registry_username` and `schema_registry_password`. |
| PostgreSQL, MySQL | `ssl_mode` stated as `require`, `verify-ca` or `verify-full` (unset is refused), a username and a `password` credential. |
| MQTT | A `tls://`, `ssl://`, `mqtts://` or `wss://` broker, `use_tls` on, a username and a `password` credential. |
| RFID | LLRP over TLS (`use_tls`, or `llrps`). The REST protocol needs an `https` endpoint. |
| GPS telematics | An `https` endpoint. The `nmea` provider is refused: it is a raw TCP stream with no encryption. |
| Sensor gateway | Modbus/TCP over TLS (`use_tls`, port 802), or an `https` endpoint. |
| Object storage (S3, GCS, Azure) | An `https` endpoint. A bare S3 `host:port` needs `use_tls`. A private CA in `ssl_ca_pem` must be a public certificate, never a key. |
| Files | The same as object storage; an `https` SharePoint `site_url`; or for SFTP a pinned `host_key`, a username and a `password` or `private_key` credential. |
| Salesforce, Guidewire, SAP, Dynamics 365, ServiceNow, Shopify, logistics APIs, Flipper and Sniffer agents | `https` addresses. A bare host that the connector would dial as `http` is refused. |
| CCTV and video | `rtsps://` or `https://` feeds. A device capture or a video file on the server dials nothing. |
| Web pages | `https`. A bare address is read as `https`. |
| BigQuery, Snowflake, Databricks | `https` by construction. An explicit `http://` is refused. |
| Excel | No network transport of its own. A location that is a URL is judged by its transport: S3 and GCS as object storage, SFTP as above. |
| Documents | Uploaded into the instance's own storage. Nothing is dialled. |

## Deleting

`DeleteConnection` answers with an explicit `outcome`:

| `outcome` | Meaning |
| --- | --- |
| `DELETE_CONNECTION_OUTCOME_DELETED` | The credential bundle was removed first, then the record. |
| `DELETE_CONNECTION_OUTCOME_NOT_FOUND` | This instance holds no such id. Nothing was deleted. |
| `DELETE_CONNECTION_OUTCOME_FAILED` | The delete was attempted and failed. `message` has the error and the connection may still exist. An empty id gives `no connection id provided`. |

`success` is true only for DELETED. Deleting does not revoke the credential at its issuer
and does not rewrite fetch definitions or lineage that reference the id.

## Credential state

`ListConnections` tells you what this node holds for each connection, without dialling:

| `credential_state` | Meaning |
| --- | --- |
| `CREDENTIAL_STATE_PRESENT` | A bundle was found and opened. An expired password still reads PRESENT. |
| `CREDENTIAL_STATE_NONE_NEEDED` | This type reads no secret, for example Excel. A normal state. |
| `CREDENTIAL_STATE_ABSENT` | No bundle for a type that expects one. |
| `CREDENTIAL_STATE_UNREADABLE` | A bundle exists and could not be opened. |
| `CREDENTIAL_STATE_UNSPECIFIED` | Not computed. Not the same as present or absent. |

Fetch uses the same classifier, so the list and a fetch agree. Opening a present bundle is
recorded in the credential audit trail. The list also returns `warnings`, plain-language
conditions about storage durability; show them as written, they are not failures.

## What a Test proves

**Test** (and **Test & save**) resolves the connector for the type. If it has a live
probe, FACE runs it with the stored credentials. On screen a pass reads: `Tested: the
source answered. It does not mean data has been read.` Read `success` and
`live_check_performed` together, never the message:

| `success` | `live_check_performed` | Meaning | Typical message |
| --- | --- | --- | --- |
| true | true | The connector dialled the source and it accepted the credential. | `Connectivity verified` |
| true | false | The configuration is stored. Nothing was verified: the type has no live probe. | `Configuration saved — a live connectivity check isn't implemented yet for this source type` |
| false | true | The probe ran and failed. The message is the connector's own error. | varies; see [Troubleshooting data sources](/face/admin-guide/data-sources-troubleshooting) |
| false | false | The connection could not be resolved. | `Connection not found`, `Unknown connection type "…"`, `could not read the connection: …` |

A pass establishes reachability and credential acceptance and nothing more. It does not
show that a sensor is publishing, that an antenna is attached, that the credential has
scope for other resources, or that any records exist.

A connection bound to a self-hosted runner is not tested yet: FACE answers that it does not
dispatch connection tests to user runners and that nothing was dialled. After a passing
Test on a stored connection the page asks the source what it holds and shows **What this
connection can see**. See [Explore, sample and profile](/face/admin-guide/data-sources-discovery).

## Source backing

`source_backing` on the list is `SOURCE_BACKING_LIVE` for every connection: nothing FACE
ships stands in for a source, and whatever the connection addresses is what it reads. It
does not say the source exists or is reachable. `SOURCE_BACKING_UNSPECIFIED` means the
field was not computed (every RPC other than `ListConnections`). When a connector fails
FACE reports the failure and never substitutes other rows. `environment` is a label you
set, not a substitute for this field.

## Observed lineage

Every connector is wrapped by a lineage recorder that appends to an append-only log: the
column names, counts and durations, a literal-free query shape with its fingerprint, and
a closed-set error class. A record never holds result values, driver messages or
credentials.
