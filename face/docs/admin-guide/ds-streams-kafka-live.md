---
type: Quickstart
title: "Apache Kafka, live estate"
description: "Connect a live Kafka cluster (type kafka) over SASL_SSL and read or follow it: settings, credentials, topic filter, Schema Registry, what discovery, a fetch and the data listener read, and what is not supported"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/kafka-live/"
---

# Apache Kafka, live estate

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `kafka` (`redpanda` and `apachekafka` resolve to it). FACE reads a Kafka cluster that is still receiving events, so you can see what is happening now instead of a recording. It is a read-only client: it never produces, joins no consumer group and commits no offset, so it has no lag and leaves no cursor.

Azure Event Hubs and Amazon MSK are not aliased on purpose. Both require a SASL mechanism or mutual TLS that this connector does not speak, and a refusal would read as a broker fault.

## Settings and credentials

| | Names |
| --- | --- |
| Settings | `bootstrap_servers`, `topics`, `client_id`, `security_protocol`, `sasl_mechanism`, `username`, `schema_registry_url`, `schema_registry_username`, `ssl_ca_pem` |
| Credentials | `password` (the broker's SASL password), `schema_registry_password` |

- `bootstrap_servers` is a list. Give several brokers, so the connection survives one being down. There is no default address.
- `topics` is a **filter by name prefix**, not a subscription. Each entry matches topics whose name starts with it, so `acme.coldchain` selects everything under it. Empty means every topic: discovery then enumerates the catalogue and reads no record.
- `client_id` is what the broker logs and meters. Empty means `runink-face-<connection id>`.
- `ssl_ca_pem` is the broker's private CA certificate, public only. Empty means the public roots. It needs `ssl` or `sasl_ssl`, and a private key in it is refused.
- The broker password and the Schema Registry password are two credentials for two services. They are never interchangeable.

## Transport security

FACE connects to Kafka only over `sasl_ssl`.

- `security_protocol` must be `sasl_ssl`. `plaintext` and `sasl_plaintext` are unencrypted and refused; `ssl` encrypts but has no login and is refused; an empty value means plaintext and is refused.
- `sasl_mechanism` must be `scram-sha-512` or `scram-sha-256`. `PLAIN` is not accepted by the security rule. `OAUTHBEARER` and `GSSAPI` are refused by name, never downgraded.
- A `username` and the `password` credential are required. The broker's server signature is verified during SCRAM, and a mismatch refuses the connection.
- If you name a Schema Registry, it must be `https` and needs its own `schema_registry_username` and `schema_registry_password`. A credential inside the URL is refused.
- Certificate checks cannot be turned off.

In the Console, the form offers only these secure choices and holds **Save** until each missing piece is in, with one line per piece.

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** under **Sensors & telemetry**, select **Apache Kafka**.
3. **Details:** give it a **Connection name** and **Environment**, then **Bootstrap servers**, **Topics** (optional), **Security protocol**, **SASL mechanism**, **User** and **Client ID**, and the **Broker CA certificate (PEM)** if your CA is private. Add the **Schema Registry URL** and **Schema Registry user** if you have one. Enter the **Password** and **Schema Registry password** under **Credentials**.
4. **Runner**, then **Review**: keep **Test after saving** ticked and select **Test & save**.

The wizard has no live topic picker. Topics are read after the connection exists, so use the **Topics** prefixes to narrow, and look at the topics on the connection afterwards.

## What FACE reads

### Discovery: the catalogue

A broker's metadata names topics and partition counts, and stops there. Structure comes from a separate Schema Registry, or it does not exist.

| Topic | What FACE reports |
| --- | --- |
| has a registered value schema | the schema's fields as columns, with the Avro type as written, nullability, enum symbols and each `doc` as a description |
| has none | no columns. FACE does not infer a schema from a sample of messages, because a sample describes the sample |
| the registry could not be asked | no columns, and it says the registry could not be asked, which is a different fact |

The broker's own plumbing (`__consumer_offsets`, the registry's `_schemas` topic) is left out. A partition key is read only from a topic-name convention of the form `<domain>.<payload>.by-<key>.v<n>` and is labelled as a name match, the weakest basis: Kafka declares no partition key anywhere. FACE states no record count and no units.

### A fetch: the tail

A fetch reads the **end** of each selected partition, not the beginning. The question is "what is happening", and starting at the oldest record would spend the whole budget on the records least likely to answer it. The window is stated on every response; nothing in it is the topic, so do not sum it as a total.

| Limit | Value |
| --- | --- |
| Records per fetch | 500 by default. Raise it with the connection property `max_records`, at most 20,000 |
| Topics | 10, in name order. Name topics on the connection to choose which |
| Partitions | 32 |
| Per partition per request | 1 MiB |
| Isolation | read committed: aborted transactional records do not arrive |

Each row carries the record's envelope (`kafka_topic`, `kafka_partition`, `kafka_offset`, `kafka_timestamp`, `kafka_key`, `kafka_value_format`, `kafka_schema_id`, `kafka_value_bytes`) and `value`, or the value's fields.

A value in the Confluent Avro framing is decoded with the **writer's** schema, fetched from the registry by the id in the record. If there is no registry, it will not answer, the schema will not parse, or the datum will not decode, the row stays with its envelope and says which of the four it was. A registry schema that is not Avro is not decoded.

Not supported, and reported by name rather than skipped in silence: compression other than none and gzip (snappy, lz4 and zstd batches are reported with their codec and record count), message sets from brokers before 0.11, consumer groups, producing, `OAUTHBEARER`/`GSSAPI`, mutual TLS client certificates and transaction inspection.

### Following it live: the data listener

A **data listener** on a Kafka connection reads every partition of the connection's topics from the **latest** offsets (no consumer group, nothing to install) and counts what is produced while it runs, not the topic's history. It resumes from the position it last reported. If a partition's offset falls out of range it realigns and says so. It is switched on from a brief that runs when data changes, and it reads only each record's coordinates. See [Event listeners](/face/admin-guide/data-sources-event-listeners).

## What the test proves

The test is a handshake: it dials a bootstrap server, completes TLS and the SASL login, and stops at the first broker that answers. It does not show that the login may list or read topics (that is authorised per topic), that the Schema Registry exists or answers (the test never touches it), or that any topic holds a record.
