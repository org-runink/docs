---
type: Guide
title: "Intelligence overview"
description: "The tabs of Intelligence overview: functional lineage, BI modelling proposals, CRISP-DM and DAMA coverage, experiments and models, discovery, Lore, Storage and Machines."
tags: [tidde, user, intelligence]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Intelligence"
x-runink-order: 55
resource: "https://docs.runink.org/tidde/docs/user-guide/intelligence/overview/"
---

# Intelligence overview

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**Intelligence overview** (`?tab=resolve`) is the one Intelligence row. The older `?tab=lineage` link opens its Overview tab and `?tab=knowledge` opens its Lore tab (`flutter/lib/core/widgets/nav.dart`).

## Overview

| Section | What it shows | What you can do |
| --- | --- | --- |
| **Functional Lineage** | every object from its source to where it is read, in five layers (Source, Staging / raw, Transformed / views, Marts / domains, Presentation), drawn only from lineage edges TIDDE has stored. A link is marked Observed, Declared or Inferred, and its width is a counted quantity (rows, movements or accesses); a link with no count is drawn at one equal width and said to be unmeasured | select an object to see what it is and which stored edge places it; **Refresh lineage** |
| **Data modelling** | decision-support models proposed from what TIDDE already knows about the estate | **Propose a Kimball model**, **Propose a Data Vault**, **Open canvas**; an approved model is sent to the studio with **Approve and send to FORGE** |
| **CRISP-DM lifecycle** | each phase decided from stored evidence; the gate into a phase is the previous phase's evidence, never a click, and nothing is marked complete by hand | read only |
| **DAMA-DMBOK coverage** | the eleven DAMA knowledge areas, each mapped to the TIDDE capabilities that serve it, with what is stored and what TIDDE does not serve | open the page that serves an area |

A gap in the lineage is named, not hidden: for example "No lineage edge is stored yet" until a source has been explored, the estate mapped, or an app has published its movements (see [Data audit & lineage](/tidde/user-guide/intelligence-audits-lineage) lineage](/tidde/user-guide/intelligence-audits-lineage)).

A proposal is approved by a **different admin** from whoever generated the proposal or wrote that version. Approving hands the model to the studio as one project with a pipeline lane holding its SQL; the studio builds it only when its owner approves that lane (`flutter/lib/l10n/app_en.arb`, `modellingApproveBody`; `grpc/operators/tidde/internal/console/modelling.go`).

## Experiments & models

Experiment runs, the models registered from them, and each model version's stage. Reading is open to any signed-in platform user. Moving a model version's stage is an Intelligence-admin action, audited on every attempt, and moving one to **Production** is only possible from Staging, and never by the run's creator, the version's registrant or whoever moved it to Staging (four eyes) (`grpc/operators/tidde/internal/console/ml_registry.go`). The registry stores names, parameters, metric values, model files and the identities that acted, never a data source's cell values.

## Discovery

**Run discovery**, then **Start** (Intelligence admins; one discovery at a time), finds categories of columns and datasets in the estate TIDDE has already explored, optimises each category's feature set and tunes the clustering with AutoML. Every trial is a run in the model registry. Discovery reads stored structure and counts only: it never dials a source and never reads a row value, and each discovery states that it did not learn from row values (`grpc/operators/tidde/internal/console/ml_discovery.go`).

## Lore

The knowledge graph of the estate. See [Knowledge graph](/tidde/user-guide/intelligence-knowledge-graph).

## Storage and Machines

Both tabs are drawn only for a platform admin who administers the instance in focus (`flutter/lib/features/main/views/main_scaffold.dart`).

- **Storage** shows what Barn, the application metastore, is doing, read from its gateway: Status, Cluster nodes, Tables, a table's Commit log, Events, Recent errors by code, Trace, Buckets and Connect. A part the server does not provide is shown as absent, never as a placeholder. **Data sources (SQL access)** lists registered SQL connections: **Test SQL access** runs a read-only check (connect and `SELECT 1`, list databases, confirm writes are refused, confirm values are masked), and **Create client token** issues a 15-minute, single-connection, read-only token whose values are masked and which is shown once (`flutter/lib/features/barn/barn_source.dart`).
- **Machines** (Enrolment) lists River nodes enrolled with this TIDDE and lets an admin revoke one (`flutter/lib/features/enrol/enrol_view.dart`).
