---
type: Security
title: "Auditability & lineage"
description: "FACE keeps two different records. The audit log records security-relevant events: who did what, and which control refused what. The lineage log records data movement: which source."
tags: [face, admin, security-trust]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Security & Trust"
x-runink-order: 60
resource: "https://docs.runink.org/face/docs/architecture/security/audit-lineage/"
---

# Auditability & lineage

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE keeps two different records. The **audit log** records security-relevant
events: who did what, and which control refused what. The **lineage log** records
data movement: which source was read, what shape came back and where it went.
Neither record contains the data itself.

## Audit logging

### Always on

Audit logging is **always on**. The environment variable `ENFORCE_AUDIT_LOGGING` gates nothing (see
**Compliance posture**). Records are not dropped silently.

### What a record contains

Each audit record is structured JSON with a timestamp, an event type, an actor
ID, a target ID and a details map.

- **Actor and target identifiers are hashed** with SHA-256 before they are written. The hash is deterministic, so an assessor can still group events by actor without the log exposing the raw identifier. The system actor `SYSTEM` is recorded as is.
- **Refusals are recorded.** Guardrail refusals include the rule ID, severity, category, compliance tags and the action `PROMPT_REJECTED`. Voice-line refusals record the reason and the control that fired, but never the caller's words. An agent email downgraded to a draft records the recipient only as a hash.

### Where records go

FACE writes audit records to its standard output as structured JSON, beside its
OpenTelemetry-shaped application logs. The platform's log pipeline collects them
from there.

### Request logging

The unary request interceptor logs only the method name and the request size in
bytes. **Request bodies are never logged**, because they carry prompts, data rows
and document content. Personal data is masked before it is written to logs and
audit records.

## Decision authority and the decision log

### How much authority an action needs

Before an approved action runs, FACE checks how much authority it needs. Depending on the
kind of action, its value and its risk, a card asks for one named approver, two different
named approvers, or can only be advice that is rejected rather than approved.
**Actionable Twins** shows each card's tier, the rule IDs that decided it and why. A card that needs two approvals shows "1 of 2 approvals" and who approved, and a card that
cannot be approved shows no approve control. The server enforces this whatever the client shows.

A deployment can set its own approval policy. Nothing a model proposes leaves the platform
without a person approving it, and mail the agent composes is drafted in the operator's mailbox for a person to read and send.

### The decision log

Every decision is recorded in a **decision log**, with who decided, the card, the
policy that applied and the outcome. Admins can read the log, and check its integrity,
on the Admin page opened from **Settings › Account**. If a decision cannot be recorded,
the action does not run.

## Observed data lineage

The lineage recorder captures **observed** data movement, one immutable record
per event. It does not describe lineage from a schema. It records reads that
actually happened.

### Where it is captured

- **Every tabular connector.** `extractors.ConnectorForType` returns every connector wrapped in a lineage decorator. All connectors are covered with no per-connector code.
- **Camera ingests.** Frames pushed by a camera do not pass through the connector seam, so the ingest path records them itself: one record per ingest on every return path, failures included.
- **Deliveries.** The connector does not know where its result will go, so the calling pipeline attaches the destination afterwards. It does so only on the branch where the rows actually landed.

### What a record contains

A lineage record carries **structure only**. Every field is an identifier, a
structural name, a count, a duration or a fingerprint:

| Field group | Contents |
| --- | --- |
| Kind | `extraction` (a source was read), `delivery` (a result landed somewhere) or `discovery` (a source described its own catalogue, and no business data moved) |
| Source identity | Connection ID, connection name, connector type, environment, runner. Taken from the connection's labels only, never from its configuration or credentials. |
| What was asked | A **literal-free query shape** plus its fingerprint |
| What came back | **Column names** and a row count |
| Outcome | `ok`, `empty` or `error`. An error is kept as a closed-set **error class** plus a SHA-256 fingerprint of the driver message. The message itself is never stored. |
| Destination | Kind, ID and name of the sink (delivery records only) |
| Correlation | Record ID, reference to the originating extraction, trace ID, timestamp, duration |

**Never recorded:** cell values, sample rows, result bodies, driver error text,
credentials or connection configuration.

### Where it is stored

Lineage records are **append-only** Avro files in the object store, partitioned
by UTC day. The object store seals every object it writes (see
**Encryption at rest**). `LineageService.GetSourceActivity` reads
this log. The FACE app does not show it today; it is an API call.

> **Warning:** **Scope of these controls**
> 
> - **Timestamps are the server's clock.**
> - **Retention belongs to the log pipeline.** FACE emits audit records to standard output. How long they are kept, who can read them and how they are protected once written are properties of the log pipeline your deployment runs.
> - **Hashing is pseudonymisation, not anonymisation.** Anyone who already knows an identifier can compute its hash and find that identifier's events.
> - **A camera ingest records zero rows.** A camera sends frames, not rows. The record therefore calls the ingest an extraction with a row count of zero, and carries no frame count.
> - **A query fingerprint is not the query.** It proves two reads had the same shape. It cannot reconstruct the values that were used.
