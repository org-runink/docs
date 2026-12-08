---
type: Guide
title: "Streaming: Kafka"
description: "Connect FACE to Kafka or Redpanda over SASL SCRAM and TLS only: the card's settings, what Test proves, how topics and Schema Registry structure are listed, and how a fetch reads the tail of your topics."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/streaming-kafka/"
---

# Streaming: Kafka

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE connects to Kafka, and to Redpanda, which speaks the same protocol. It can
list the topics a broker holds, read each topic's declared structure from a
Confluent-compatible **Schema Registry**, and read the most recent records of
your topics during a fetch. FACE implements the Kafka wire protocol itself
(`ApiVersions`, `Metadata`, the SASL exchange, `ListOffsets`, `Fetch`). No Kafka
client library is used.

You add the connection in **Settings > Integrations > Data sources**, with the
**Apache Kafka** card (group **Sensors & telemetry**).

## What is accepted

Kafka connections must use **SASL over TLS**, with a SCRAM mechanism. FACE refuses
to save anything else, and refuses to use a stored connection that does not meet
the rule, until you upgrade it. See [Security requirements](/face/admin-guide/data-sources-connections#security-requirements).

- Type spellings: `kafka`, `redpanda`, `apachekafka`.
- Azure Event Hubs and Amazon MSK are not aliased. They need SASL mechanisms
  (or client certificates) this connector does not speak.

## Settings

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| Bootstrap servers | `bootstrap_servers` | One or more `host:port` values. A value with no port gets `9092`. Required: there is no default broker. |
| Topics | `topics` | Optional **prefix** filters. `runink.coldchain` selects every topic whose name starts with it. Empty means every topic the login may see. |
| Security protocol | `security_protocol` | `sasl_ssl`. This is the only value the form offers. Unset (which would mean plaintext), `plaintext`, `sasl_plaintext` and `ssl` are refused. |
| SASL mechanism | `sasl_mechanism` | `scram-sha-512` (the default in the form) or `scram-sha-256`. Required. |
| User | `username` | The SASL user name. Required. |
| Password | `password` | The SASL password, kept as a credential. Required. |
| Client ID | `client_id` | Sent in every request. The default is `runink-face-<connection id>`. |
| Schema Registry URL | `schema_registry_url` | Optional. An `https://` base URL with no credentials in it. |
| Schema Registry user | `schema_registry_username` | Required when a registry URL is set. |
| Schema Registry password | `schema_registry_password` | A separate credential, required when a registry URL is set. |
| Broker CA certificate (PEM) | `ssl_ca_pem` | For a broker whose certificate comes from a private CA. Paste the CA's public certificate, from `-----BEGIN CERTIFICATE-----` to `-----END CERTIFICATE-----`. Empty means the public roots. A value that holds a private key is refused. |

Notes:

- `insecure_skip_verify` is refused and the form never draws it. The broker's
  and the registry's certificates are always checked, host name included.
- `ssl_ca_pem` is used for both the broker and the Schema Registry. When it is
  set, only those certificates are trusted.
- A SCRAM exchange verifies the broker's server signature and fails if it does
  not match. The connector can also speak SASL PLAIN, but the security rule does
  not allow it, so a saved connection cannot use it. `OAUTHBEARER` and `GSSAPI`
  are refused by name.
- By default a connection may reach internal addresses. Set
  `allow_internal_network` to `false` to forbid it. See **Networking and address
  policy**.

## Test

Select **Test** on the connection's row. A connection must be saved before it can
be tested. Test tries the bootstrap servers in order: dial, TLS handshake,
`ApiVersions`, then the SASL exchange. It succeeds on the first broker that
completes all of it. If none does, the message is
`no bootstrap server answered: …` followed by each broker's error.

A passing Test does **not** establish:

- that the login may list topics, because Kafka authorises each topic separately
- that the Schema Registry exists or answers, because Test never contacts it
- that any topic holds a record

After a passing Test, the page shows **What this connection can see**, which asks
the broker for its topic list (below).

## What the topic list shows

The list reads the broker's topic catalogue (up to 5,000 topics). Internal topics
(names starting `__`, and `_schemas`) are left out, and so are topics that do not
match your **Topics** prefixes. No record is read.

| Case | What you see |
| --- | --- |
| Topic with a registered value schema | The schema's fields, from the subject `<topic>-value`: the Avro type as written, nullability from the union, enum symbols, and each `doc` as a description. This is declared structure. |
| Topic with no registered schema | No columns. FACE never infers fields from sampled messages. |
| Registry not configured, or not answering | No columns. The schemas aspect says it was not asked, or was not readable, so you can tell this apart from "no schema". |

A topic that the broker reports an error for (usually a missing permission) is
named as existing but not described.

A topic name ending in `.by-<key>.v<n>`, for example `acme.orders.events.by-order_id.v1`,
is read as having a partition key. It is marked as a name match, never as declared
by the source. Key subjects and offsets are not requested, and the aspects say so.

## How a fetch reads records

A fetch that uses a Kafka connection reads the **tail** of the selected topics,
the most recent records, not the beginning of the log. The result is a window, and
the message says which one. It is never "the topic".

| Limit | Value |
| --- | --- |
| Topics read per fetch | 10, in name order. Name topics on the connection to choose which. |
| Partitions read per topic | 32 |
| Records per fetch | 500 by default. Set the connection property `max_records` to change it, up to 20,000. |
| Isolation | Committed records only; aborted transactional records are left out |

Each row carries `kafka_topic`, `kafka_partition`, `kafka_offset`, `kafka_timestamp`
(RFC 3339, UTC), `kafka_key` and `kafka_value_format`, followed by the record's own
fields.

- JSON object values become columns. A field named like one of the reserved
  `kafka_*` columns is kept as `record_<name>` and the rename is stated.
- Confluent-framed Avro values are decoded with the writer's schema from the
  Schema Registry, which must be configured. If the body cannot be decoded, the row
  keeps its envelope and `kafka_schema_id`, and the message says why.
- Text, scalar JSON and binary values are labelled by `kafka_value_format`. A null
  value is a tombstone.
- Compressed batches other than `gzip` (snappy, lz4, zstd) are named in the
  message, not silently skipped.
- Reading uses no consumer group and commits no offset, so it leaves no lag behind.
- FACE only reads. It never produces to a topic.

If nothing could be read, the fetch fails with `no Kafka record could be read` or
`no Kafka partition was readable`, and says why. An empty answer is not reported
as success.

## Listening for new records

A Kafka connection can also feed briefs that run when data changes. See [Event listeners](/face/admin-guide/data-sources-event-listeners).
