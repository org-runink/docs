---
type: Guide
title: "CRISP-DM / DAMA Intelligence, ML Registry & Tenant Agents"
description: "How TIDDE implements CRISP-DM and DAMA data governance, ML reuse audits, tenant-scoped agents, and the TIDDE orchestration chatbot."
tags: [tidde, crisp-dm, dama, ml, tenant-agents, chatbot]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-order: 16
related:
  - /tidde/user-guide/intelligence-estate-and-graph
  - /tidde/user-guide/dataex-governance-and-trust
---

# CRISP-DM / DAMA Intelligence, ML Registry & Tenant Agents

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

How TIDDE reads the estate against CRISP-DM (analytical delivery) and DAMA-DMBOK (data management), how it tracks models, and how specialist agents run for one customer instance.

## CRISP-DM and DAMA-DMBOK on the Intelligence layer

Both live on **Intelligence overview** (in the regrouped rail: **Intelligence › Lineage (CRISP-DM)** and **DMBOK coverage**), drawn by `flutter/lib/features/intelligence/views/crisp_dm_dama_view.dart`. They create no new data: both read what the console already stores, through a capability table (`grpc/operators/tidde/internal/console/intel_capabilities.go`). A capability answers one of three things: a **count** of stored objects (a never-written store is a measured zero), a measured **property**, or **unmeasured** with the reason it could not look. Nothing is inferred.

### CRISP-DM

`GET /api/intelligence/crisp-dm` returns the six phases per initiative. There is one initiative for the installation (its estate; goals carry no data reference, so they are its evidence) and one per ML registry experiment.

| Phase | Reads |
| --- | --- |
| Business understanding | goals and the plans made for them |
| Data understanding | sources explored, domains on the estate map, the data-governance agent's quality assessments, observed data lineage |
| Data preparation | discovered feature sets (ML discovery) |
| Modeling | training runs in the ML registry |
| Evaluation | registry runs with at least one metric; judge verdicts and agent evaluations (these grade agents, not a model, and say so) |
| Deployment | model versions in Production; plans running or succeeded |

States: **evidenced** (a source it reads holds at least one object), **not started** (every source was read and is empty; the page says what would start it), **unmeasured** (no source could be read), **not available** (its only sources are not in this build). "Complete" does not exist: CRISP-DM is iterative, and evidence says a phase was worked, not that it is done.

**The gate** into a phase is evidence, never a click: it is open when the previous phase is evidenced. A phase can hold evidence behind a closed gate (judge verdicts exist with no model built); it is shown, and the lifecycle is not counted as having moved. An experiment's phases read only what that experiment links; an unlinked phase is not started, never borrowed from the installation.

### DAMA-DMBOK

`GET /api/intelligence/dama` maps eleven knowledge areas to the TIDDE capabilities that serve them. A test fails if an area names a capability or route the console does not have.

| Area | Served by | Stated gap |
| --- | --- | --- |
| Data Governance | data-governance agent (governance axis), access lists | no regulatory framework mapping; no stewardship roster |
| Data Architecture | estate map, observed lineage, connections | no target-state architecture |
| Data Modeling & Design | declared keys, Explore | schemas are observed, not designed |
| Data Storage & Operations | data-access runners, access patterns | TIDDE does not operate the tenant's stores |
| Data Security | access lists, PII and risk axes of the data-governance agent, audit chain | no masking or de-identification enforced |
| Data Integration & Interoperability | connections, runners, observed lineage | TIDDE authors no data movement |
| Document & Content Management | knowledge intake | no retention schedule or legal hold |
| Reference & Master Data | nothing | gap |
| Data Warehousing & BI | nothing | gap |
| Metadata Management | Explore descriptions, estate map, observed lineage | no business glossary |
| Data Quality | data-governance agent (quality axis) | sources are assessed by verdict, never scored; no value is read |

Status per area: **evidenced**, **available** (served, nothing stored yet), **unmeasured**, **gap** (nothing serves it). A gap is never padded with a near-miss.

## ML registry and discovery

Both are tabs of Intelligence overview: **Experiments & models** and **Discovery**.

**Experiments & models** is TIDDE's own experiment tracking and model registry (`internal/console/ml_registry.go`): experiments, runs with parameters, metric values and artifacts, and registered models with versions. A version's stage is **None**, **Staging**, **Production** or **Archived**. **Production is reached only from Staging, and by an Intelligence admin who did not train, register or stage it** (four eyes); entering Production archives the previous Production version. Every transition, refusals included, is audited. The registry stores names, parameters, metrics and files, never a data source's cell values.

**Discovery** runs unsupervised feature and category discovery and AutoML over what the console already knows about the estate: explored sources' descriptions, access-pattern counts and the estate map. It never dials a source and never reads a row, and every discovery states that it was not row-level. Every AutoML trial is recorded as a registry run. Starting one is an Intelligence-admin action, one at a time, with budgets.

## Tenant agents

Two agents, **data governance** and **judge**, can also run for one customer instance (`internal/tenantagent/runnow.go`). On an agent's page (**Fleet**), the per-instance controls let an agent admin pick an instance, switch the agent on, set its schedule and autonomy, **Run now**, and see that instance's runs. The console patches one entry of the instance's agent settings; the instance controller creates the scheduled job, or one Run now job, and the console never creates a job itself (`tenant_agent_controls.go`).

An instance agent reads only connections that carry that instance's property and writes its findings to that instance's own store; the installation-wide store is never read or written. It is a principal in the instance's access policy with editor rights, so a suspended instance takes no findings. A connection with no instance property belongs to no instance and no tenant agent sees it.
