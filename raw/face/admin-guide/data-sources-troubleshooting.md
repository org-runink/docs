---
type: Troubleshooting
title: "Troubleshooting data-source connections"
description: "The messages FACE connectors return, grouped by where you see them (security refusals, credentials, fetch, network, SQL, SaaS and ERP, files, streaming, cameras), with the cause and the fix for each."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/troubleshooting/"
---

# Troubleshooting data-source connections

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

These are the messages FACE connectors return, grouped by where you see them. An ellipsis (…) stands for a value the message fills in.

## Test says "Configuration saved", with no green tick

`Configuration saved — a live connectivity check isn't implemented yet for this source type`

This is not a failure. The configuration is stored, and `live_check_performed` is false, because nothing was dialled. It happens for a type with no live probe (BIM / CAD plans), and for a connection that cannot be probed: a device-capture camera (the client's own camera pushes frames when a fetch runs), or a SAP connection that enumerates a Gateway's service catalogue with `sap_gateway_url`. For SAP, use **Explore**, which reaches the service. See [Connections and credentials](/face/admin-guide/data-sources-connections).

## Security refusals

| Message | Cause | What to do |
| --- | --- | --- |
| `this connection cannot be saved without its security settings: …` | The connection would send data or a credential unencrypted, skip the certificate check, or lacks a required login. Each problem after the colon names the setting or credential. | Set what each problem names. See [Connector security](/face/developer-guide/api-connections#connector-security). |
| `this connection is not secured: …; open it in Settings › Integrations and upgrade its security` | A stored connection fails the policy, so every read of it is refused | Open it in **Settings › Integrations › Data sources** and use **Upgrade security** |
| `nothing was dialled: …` | Test on a draft that would be refused | Fix the settings it names, then Test again |
| `FACE has no security rule for connector type "…", so it cannot be used` | The type has no security rule | Use a supported connector type |

## Connection and credentials

| Message | Cause | What to do |
| --- | --- | --- |
| `Unknown connection type "…"` | The type matches no connector after lowercasing and removing spaces, underscores and hyphens | Pick a type from the add-connection screen. Types FACE has no connector for (Redshift, GitHub) are not offered. |
| `Connection not found` | The id is no longer stored, for example after a stale list | Refresh the list |
| `snowflake connection "…" has no password (or programmatic access token) in its credential store: …` | The credential bundle has no `password`, `pat` or `token` | Re-enter the password in the connection form. A password on the record itself is never read. |
| `databricks connection "…" has no personal access token in its credential store: …` | No `personal_access_token` in the bundle | Re-enter the token |
| `databricks connection "…" names no HTTP path: …` | `http_path` is empty | Copy the `/sql/1.0/warehouses/…` path from the warehouse's connection details |
| `ssl_mode … can send data unencrypted` or `ssl_mode is not set` | `disable`, `prefer` and `allow` can send data without TLS, and an unset mode cannot be audited | Set `require`, `verify-ca` or `verify-full` |
| **No credential here** on the list (`CREDENTIAL_STATE_ABSENT`) | This server holds no credential bundle for the connection | Re-enter the credential. The state cannot tell "never entered" from "not on this server". |
| **Credential unreadable** on the list (`CREDENTIAL_STATE_UNREADABLE`) | A bundle exists but cannot be opened | This is a key or storage problem on the instance, and re-entering the credential will not fix it. See [Deployment](/face/admin-guide/deployment). |

## Fetch

| Message | Cause | What to do |
| --- | --- | --- |
| `No data source was selected. Choose at least one configured source … before running a fetch.` | The fetch named no connection. FACE reads only the sources you select and never fills in other data. | Include at least one connection on **Ask** (or tick one in the brief), or name one in the request |
| `None of the … selected data source(s) could be processed.` | Every selected connection was skipped or failed. The message lists each reason after `Errors encountered:`. | Fix the reason given for each connection, for example a missing credential or a connection with no runner |

## Network

| Message | Cause | What to do |
| --- | --- | --- |
| `refusing to reach …: it resolves to a … address, which is inside this deployment's own network …` | The connection is not allowed to reach internal addresses. Web pages, Salesforce, ServiceNow, Dynamics 365, SharePoint and SAP over OAuth2 refuse them by default. | If the source really is internal, set `allow_internal_network=true` on the connection |
| `refusing to dial …: that is the cloud instance-metadata service, not a data source. This refusal has no opt-in` | The address is the metadata service | Correct the address. There is no override. |
| `refusing to dial multicast address … — a data source has one server` | Multicast target | Use the source's unicast address |
| `refusing to follow a redirect from … to …: …` | The source redirected to a different host | Point the connection at the final host directly |
| `stopped after 5 redirects` | Redirect loop | Use the final URL |
| `… returned more than N bytes: refusing to report a partially-read answer as a complete one — …` | The response exceeded the connector's cap | Narrow the request: a shorter window, a smaller `page_size`, one resource |

## SQL

| Message | Cause | What to do |
| --- | --- | --- |
| `only read-only queries (…) are allowed` | The statement is not a read | Send a read-only statement |
| `query contains restricted keywords` | The statement could change data | Remove the write or DDL clause |
| `this query is a batch of N statements and M bound parameter(s) were supplied: …` | Parameters were sent with a multi-statement query | Send one statement with its parameters |
| `… read N row(s): K of M statement(s) were refused by the engine and their rows are NOT in this result; …` | Some statements in the batch failed, usually on grants | Grant the role access, or drop those statements |

## SaaS and ERP

| Message | Cause | What to do |
| --- | --- | --- |
| `salesforce authentication failed: token endpoint returned 400: …` | The OAuth username–password flow was rejected | Check `client_id`, `client_secret`, the password plus `security_token`, and whether the connected app allows this flow |
| `no SOQL to run. …` | A fetch reached Salesforce with no `soql` property | Set `soql` on the connection |
| `` `api_version` must look like v60.0; got "…" … `` | Malformed `api_version` | Use `vNN.N` |
| `no Guidewire resource to read. …` | No route configured | Set `resource`. Explore lists every route the installation declares. |
| `this connection carries a Guidewire username but no password. …` | The bundle has no password | Re-enter it |
| `this SAP connection does not say where its OData service is, …` | No OData service URL | Set **OData service URL** (`base_url`) to the service root, or `sap_gateway_url` to enumerate the Gateway's catalogue |
| `no SAP entity set to read. …` | A fetch reached SAP with no entity set | Set `entity_set` on the connection, or pass the entity set's name as the query. Explore lists the service's entity sets. |
| `TRUNCATED: stopped at N rows of SAP entity set …` | The entity set is bigger than `max_rows` (default 1,000, at most 50,000) | Raise `max_rows`, or narrow the read |
| `invalid ServiceNow connection parameters (systemUrl required)` | No instance URL | Set **Instance URL** (`instance_url`) |
| `invalid D365 connection parameters (base_url, tenant_id, client_id and a client_secret …)` | The app registration is incomplete | Set `base_url`, `tenant_id`, `client_id` and enter the client secret |

## Files and object storage

| Message | Cause | What to do |
| --- | --- | --- |
| `missing S3 credentials: provide access_key and secret_key` | Incomplete bundle | Add both keys |
| `bucket "…" does not exist at …, or these credentials cannot see it` | Wrong bucket, or no list permission | Check the name and the policy |
| `listing and reading Azure Blob objects is not wired: …` | An Azure Blob connection. FACE can test the container but does not read it. | Use an S3-compatible store or Google Cloud Storage for object reads |
| `no object key given: pass the key to read as the query` | Execute was called without a key | Pass the object key as the query |
| `"…" is not an .xlsx/.xlsm workbook — a delimited or parquet file is read by a Files connection` | Excel connection pointed at another format | Use a **Files** connection for delimited text |

## Streaming and telemetry

| Message | Cause | What to do |
| --- | --- | --- |
| `kafka extraction …` | A fetch was run against a Kafka connection. Kafka connections serve the topic catalogue. | Use Explore for the topic catalogue |
| `no bootstrap server answered: …` | No broker completed the handshake | Check addresses, `security_protocol` and SASL settings |
| `sasl_mechanism "…" is not allowed: set it to scram-sha-512 or scram-sha-256` | Only SCRAM is accepted | Use `scram-sha-512` or `scram-sha-256` over `sasl_ssl`, on a listener that offers it |
| `SCRAM server signature does not verify: …` | The broker accepted the proof but could not prove it holds the credential | The peer is not the broker the credential was created on: check `bootstrap_servers` and the listener |
| `TLS handshake with broker … failed: x509: …` | The broker's certificate is not trusted, for example one from a private CA | Paste that CA's certificate into `ssl_ca_pem` |
| `no topics configured for broker …: …` | The MQTT `topics` list is empty | List the topic filters to read. FACE never defaults to `#`. |
| `broker_url has no TLS scheme: …` or `broker_url uses …://, which is unencrypted` | The MQTT broker address is not TLS | Use the broker's `tls://`, `ssl://`, `mqtts://` or `wss://` listener, with `use_tls` on |
| `qos 2 is configured but …: set qos to 0 or 1` | QoS 2 is configured. The connector delivers at QoS 0 and 1. | Use QoS 0 or 1 |
| `<type> connector reached … and received no readings` | Connected, but nothing arrived in the window | Check that devices are publishing, and lengthen `collect_seconds` |
| `rfid: no endpoint configured: …` | Reader address missing | Set `endpoint` |
| `gps connection has no provider: expected one of samsara, geotab, generic_rest, nmea` | No provider set on a non-URL endpoint | Set `provider` to `samsara`, `geotab` or `generic_rest`. `nmea` is refused (next row). |
| `provider nmea is a raw TCP stream with no encryption, so FACE cannot secure it: …` | An NMEA connection | Use the tracker's https API (`generic_rest`) instead |
| `sensor gateway transport is "mqtt", which this connector does not serve: …` | MQTT configured on a gateway connection | Create an `mqtt` connection instead |
| `gateway at … accepted the connection but reading channel "…" (asset …, register … on unit …) failed: …` | Wrong register, unit id or register type | Check the channel's `address`, `register_type` and `unit_id` against the gateway's register map |
| `… connection is configured for API-key auth but no key is stored: …` | Logistics API with no `api_key` credential | Add the key, or change `auth_mode` |

## Cameras and edge

| Message | Cause | What to do |
| --- | --- | --- |
| `cannot reach RTSP feed at …: …` | The camera did not accept a TCP connection | Check the host, the `rtsps://` port and the network path |
| `feed rejected the credentials (HTTP 401)` | Wrong camera credentials | Re-enter the username and password |
| `device_capture is set but endpoint_url is also "…": choose one — …` | Both push and pull are configured | Clear one of them |
| `unsupported image format "…" (only jpeg/png accepted)` | A pushed frame is not JPEG or PNG | Send JPEG or PNG |
| `the Flipper agent at … is running but has no device: …` | The agent is up with no Flipper attached | Connect and power on the device |
