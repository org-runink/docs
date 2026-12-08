---
type: Quickstart
title: "Apache Kafka"
description: "Connect an Apache Kafka (or Redpanda) broker and an optional Schema Registry. FACE needs SASL over TLS with SCRAM, lists topics and declared schemas without reading records, and reads a bounded tail of records on a fetch."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/kafka/"
---

# Apache Kafka

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Connection type `kafka`. The aliases `redpanda` and `apachekafka` resolve to the same connector. FACE reads from the broker. It never produces to it and never joins a consumer group.

> **Warning:** FACE saves and reads only a secured Kafka connection: SASL over TLS (`sasl_ssl`) with SCRAM. A broker, or a Schema Registry, without encryption and a login is refused. See **What FACE refuses** below.

## Add the connection

1. Open **Settings › Integrations › Data sources** and choose **Apache Kafka** (in the telemetry group).
2. Fill in the form. The settings are ordinary fields on the connection record. The two passwords go into a sealed credential bundle and are never returned.
3. Test the connection, then add it. The topics a broker holds are read when you explore the connection.

| Form field | Name | Notes |
| --- | --- | --- |
| Bootstrap servers | `bootstrap_servers` | One or more broker addresses, for example `kafka-0.example.com:9092`. List several: bootstrap is the one call with no cluster behind it yet, so a single address makes the connection unusable while that one broker is down. |
| Topics | `topics` | Optional. Each entry matches every topic whose name **starts with** it (`runink.coldchain` selects everything under it). Empty reads every topic the broker lists. On Kafka, listing topics costs one call and moves no record. |
| Security protocol | `security_protocol` | `sasl_ssl`. It is the only value the form offers. |
| SASL mechanism | `sasl_mechanism` | `scram-sha-512` (default) or `scram-sha-256`. |
| User | `username` | The SASL login. |
| Password | `password` | Credential. The broker's SASL password. |
| Client ID | `client_id` | Optional. Sent in every request, so the broker's own logs show which connection is talking. Empty means FACE generates one from the connection ID. |
| Schema Registry URL | `schema_registry_url` | Optional. A Confluent-compatible registry. It must be `https://`. |
| Schema Registry user | `schema_registry_username` | Required when a registry URL is set. |
| Schema Registry password | `schema_registry_password` | Credential. Separate from the broker password, because the registry is a separate service. |
| Broker CA certificate (PEM) | `ssl_ca_pem` | Optional. For a broker whose certificate comes from a private CA: paste the CA's certificate, from `-----BEGIN CERTIFICATE-----` to `-----END CERTIFICATE-----`. When set, only these roots are trusted for the broker, the host name is still checked, and TLS 1.2 is the floor. It also applies to the registry's `https://` address. A private key here is refused. Empty means the public roots. |

`insecure_skip_verify` exists on the connection record, but the form never draws it and a connection with it set is refused.

## What FACE refuses

Every write and every later read of the connection runs the same check, and the refusal names the setting to fix. A stored connection that fails is kept as it is. Open it in **Settings › Integrations** and upgrade its security. The sentences you can meet:

- `security_protocol is not set, which means plaintext: set it to sasl_ssl`
- `security_protocol "ssl" encrypts but carries no login: set it to sasl_ssl`
- `sasl_mechanism is not set: set it to scram-sha-512 or scram-sha-256` (PLAIN is refused, and so are OAUTHBEARER and GSSAPI: they are named and refused, never downgraded)
- `username is not set`, `the password credential is missing`
- `schema_registry_username is not set`, `the schema_registry_password credential is missing`

The SCRAM exchange checks the broker's server signature. A mismatch refuses the connection. Client certificates (mTLS) are not offered: a broker that requires them fails the handshake.

## What FACE finds

**Discovery** asks two services two different questions:

- The **broker** (Metadata): which topics exist and how many partitions each has.
- The **Schema Registry**, if you named one: the declared value schema of each topic, read from the subject `<topic>-value`. Fields, types, nullability, enum symbols and the schema's `doc` text come from the schema as declared.

Discovery sends no Fetch, so no record body is read. A topic with no registered schema is reported with **no declared columns**. FACE does not sample records and present what it happened to see as a schema. If the registry cannot be asked, the topic says so, so an unreadable registry is not mistaken for an empty estate.

Two things are read from names only, and are labelled as such. A topic named `<prefix>.by-<key>.v<n>` gets `<key>` as a name-matched partition key. FACE never reports it as declared. No unit is inferred from field names.

## What a fetch reads

A fetch reads the **tail** of the selected topics. The result is a window, not the whole topic.

| Limit | Value |
| --- | --- |
| Records per fetch, default | 500 |
| `max_records` connection property | Raises or lowers it, hard ceiling 20,000 |
| Topics per fetch | At most 10, in name order. Name topics on the connection to choose which. |
| Partitions read per topic | At most 32 |
| Isolation | `read_committed`: records from aborted transactions do not arrive |

When a read is seeded, a partition with a long retained log is read as two windows, the newest records and a window at a seeded offset inside retention. Successive fetches therefore cover the log and not only its end.

Each row carries the envelope columns `kafka_topic`, `kafka_partition`, `kafka_offset`, `kafka_timestamp`, `kafka_key` and `kafka_value_format`, then the value:

| `kafka_value_format` | Meaning |
| --- | --- |
| `json` / `json-scalar` | A JSON object, or a JSON scalar |
| `text` / `binary` | Text, or bytes that are not text |
| `null (tombstone)` | A record with no value |
| `avro` | A value in the Confluent framing, decoded with the **writer's** schema (looked up by the schema ID in the record's own prefix) |
| `confluent-avro` | Confluent framing that was **not** decoded: no registry is configured, the registry would not answer, or the schema or value would not parse. The row keeps its envelope and says which. |

Every bound that is hit and every value that is not read is stated on the response. An empty result from a broker that holds records is never reported as success.

## What it does not do

- No producing, and no consumer groups: nothing is committed to the broker, so FACE leaves no lag.
- No OAUTHBEARER, GSSAPI or client-certificate login.
- Batches compressed with snappy, lz4 or zstd are reported with their codec and record count, not decoded. Uncompressed and gzip batches are read.
- Message formats older than Kafka 0.11 (MessageSet v0/v1) are not read.
- No transaction inspection.

## Event listeners

A **data listener** can follow a Kafka connection and count the records produced to its topics, on the runner the connection is bound to. It reads with the connection's own login and installs nothing in the source. Event-triggered schedules use it. If an instance has no PostgreSQL or Kafka connection, the schedule screen says an event trigger needs one.

See also [Streams](/face/admin-guide/ds-streams) for the other stream connectors, and **Network egress controls** for the address policy every connector dials under.
