---
type: Guide
title: "Audit chain and lineage"
description: "The audit chain is the console's audit log: who did what, and whether the record is intact. This page also covers deploy lineage, evidence, reviews and the session-admin list."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/audit-chain/"
---

# Audit chain and lineage

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The **audit chain** is the console's audit **log**: who did what, and whether the record is intact.
There is no rail row for it. A run's audit records are in its panel on **Agent runs**, and the whole
chain, the session-admin list and the sign-in log are on the **All audit events** page that the panel
opens. Deploy lineage, Evidence and Reviews are tabs of Agent runs (`flutter/lib/features/agents/runs/run_audit_section.dart`).
The audit *verdicts* are a different thing: the Platform audit and the other verdicts on the **Overview page**.

> **Regrouped rail:** Deploy lineage and Reviews get their own rows: **Build › Deploy lineage** and
> **Build › Repos & reviews**.

## Audit chain

- `GET /api/audit` returns a newest-first page and the chain's verdict. Filters: `actor`, `action`, `outcome` (`success`, `denied` or `failure`), `since` (RFC 3339 or a duration such as `24h`), `limit` (default 50, at most 200), `before` (a chain sequence number).
- `GET /api/audit/{seq}` returns one record in full, with its neighbours' hashes.
- `GET /api/audit/verify` walks the persisted chain and names the first record that was edited, removed, inserted or reordered. Every signed-in operator can read this verdict; it answers 503 when there is no persisted chain to check.

The chain is persisted in the console's encrypted root and continues across restarts. Every string in a record is passed through credential-format patterns before it leaves the console, and the record says how many were replaced; the hash is over the original bytes, so a redacted record still verifies (`grpc/operators/tidde/internal/console/auditread.go`).

**Only session admins may read the records**, and the check fails closed: the trail holds sign-ins, refused sign-ins, revocations, and who armed which agent. Refused reads are themselves audited. A run's panel on Agent runs says when it cannot show records for that reason.

## Deploy lineage

"Did my commit ship?" Enter a commit SHA (`?sha=`, `GET /api/lineage`). Per image, the stage strip
shows merged → agents → built → registry → rolled → running. A stage the store cannot answer is drawn as a hole, and a commit absent from the store is
unmeasured, never "did not ship". It reads the same record as the **GitOps** section of
**Clusters** and links to it.

## Evidence

TIDDE testing a deployment and showing the evidence: **Run harness** runs a registered harness as a Job, TIDDE validates the document it writes, and **Publish…** is a separate, deliberate step with a preview and a confirm.

## Reviews

What the review agents found, per review type, with a drill-down to each run. See
**Reviews**.

## Session admins

`GET`/`PUT /api/session-admins`: who may read the audit trail and end another person's sessions. The list is on the **All audit events** page.

- the session-admin list in the console's Secret only **seeds** the list on first boot. After that, the list lives in the installation's metastore and is edited here.
- Unset means **nobody**, unlike the other admin lists.
- A save refuses an empty list, and one that drops you unless someone else remains. Every attempt is audited before the list is written; if that record cannot be made durable, nothing changes (`grpc/operators/tidde/internal/console/sessionadmins.go`).
