---
type: Guide
title: "Console map"
description: "Every rail row, what it holds, and the ?tab= name that links to it. An unknown name opens Overview; a retired name opens the page that now owns its subject."
tags: [tidde, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/docs/user-guide/console-map/"
---

# Console map

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Every rail row, what it holds, and the `?tab=` name that links to it. An unknown name opens
Overview; a retired name opens the page that now owns its subject
(`flutter/lib/core/widgets/nav.dart`, `resolveTabName`).

## The rail groups

The console rail groups pages by the job you are doing: **Overview, Fleet, Intelligence, Swarm, Improve, Build, Govern, Observe**. The account sits in the rail footer: avatar, e-mail, a **Settings** gear and a sign-out button. Settings is a gear next to the account, not a rail row. Its labels and one-sentence purposes are stored as Barn application metadata.

The look: a dark warm-brown rail with orange accents, a "TIDDE / Control plane" header, a breadcrumb such as `TIDDE > Build > Canvas`, a **Studio** badge on Canvas, and the account footer at the bottom.

Pages marked *existing* open a page that is in the console today (on the sub-tab shown). Pages marked *new* have their own page; where the backend that feeds it does not exist yet, the page shows its purpose, what will feed it and the real counts it can already get, or none. It never shows an invented number.

| Group | Row | Opens |
| --- | --- | --- |
| **Overview** | Overview | existing: Overview. An executive summary with one card per domain; each card opens the row that owns it |
| **Fleet** | Cloud tenants | new: tenant instances and control planes with their clusters |
| | Clusters | new: every cluster, down to nodes, namespaces and workloads |
| | Runners | existing: Agent runs › CI runners |
| | Runs | existing: Agent runs |
| | Capacity | new: headroom and quota per cluster, aggregated fleet-wide |
| | DevSecOps | new: code, image and infrastructure findings, runtime threats, signing and provenance |
| | Blueprints | new: reference architectures, decision records, C4 models, golden paths, technology radar |
| | Registry | new: modules and stacks, plans and applies, drift against the estate, OCI, Helm and Kustomize artifacts, packages, mirrors |
| **Intelligence** | Sources | new: a read-only SQL reader for every configured database (see below) |
| | Estate | existing: Intelligence overview |
| | Graph | existing: Intelligence overview, graph tab |
| | Data models | new: operational (OLTP) and analytical (OLAP) models side by side |
| | Data products | new: products with a named owner and stated purpose |
| | Lineage (CRISP-DM) | existing: Intelligence overview, lifecycle strip. See [CRISP-DM, DMBOK and ML](/tidde/user-guide/crisp-dm-dama-and-ml) |
| | DMBOK coverage | new page; the coverage panel is existing today |
| | Catalog | new: glossary, data products, owners and stewards |
| | Quality | new: contracts, checks, freshness, SLAs |
| | Classification | new: PII and sensitivity tags that feed masking policies |
| **Swarm** | Agents | existing: Fleet › Agents |
| | Harnesses | existing: Swarm |
| | Skills | existing: Fleet › Skills |
| | MCPs | existing: Partner agents |
| | Models | existing: Clusters, Nodes & servers section |
| | Knowledge | existing: What TIDDE knows |
| | Prompts | new: the versioned prompts of the roster and the runs that used each version |
| | Guardrails | new: per-agent limits, budget and stop |
| | Memory | new: what the swarm remembers between runs |
| | Sessions | new: goals, their plans and the runs working now |
| | Budgets | new: per-agent token and compute use against limits |
| **Improve** | Findings | existing: Harness |
| | Verdicts | existing: Judge › Verdicts |
| | Model training | new: training rounds, datasets, and the evaluation recorded before any promotion |
| | Proposals | existing: Judge › Harness proposals |
| | Experiments | existing: Loops |
| | Evaluations | existing: Judge › Evaluations |
| | Lessons | existing: Judge › Lessons & routing |
| | Doctor | existing: Agent runs › Doctor |
| | Routing | new: which model answers which task, citing the evaluation behind it |
| | Datasets | new: training and evaluation datasets built from judged runs |
| | Regressions | new: evaluation results compared across releases and model versions |
| | Feedback | existing: Improvements |
| **Build** | Sessions | new: the Studio's saved chats and the canvases they produced |
| | Canvas (badge **Studio**) | existing: the Studio |
| | Data modeling | new: modeling proposals approved in the Studio and the builds they created |
| | Deploy lineage | existing: Agent runs › Deploy lineage |
| | Repos & reviews | existing: Agent runs › Reviews |
| | Pipelines | existing: Ecosystem |
| | Environments | new: what runs in each environment |
| | Templates | new: application and pipeline templates |
| | Releases | new: releases with their commits, checks and deployments |
| **Govern** | Policies | new: the policy library in six families: Access, Network, Data, Crypto and secrets, Workload, Agent |
| | Compliance | new: frameworks, controls and the evidence for each |
| | Ontology | new: the concepts and relations used by the catalog and the graph |
| | Taxonomy | new: the terms applied to resources |
| | Risk | new: risk register and waivers |
| | Identity | new: people, service identities and the access each holds |
| | Secrets | existing: Clusters, Secrets & PKI section |
| | Audit | existing: What TIDDE checked |
| **Observe** | Alerts & incidents | new |
| | Service health | new: live health readings per cluster workload |
| | SLOs | new: objectives with measured value and error budget |
| | Logs, traces & metrics | new |
| | FinOps | new: cost, showback and chargeback, budgets, token spend, rightsizing, commitments, unit cost |
| **Settings** | Settings | existing: Settings; a subscriber's own console opens its Settings page |
| (footer) | Admin | existing: Admin, shown only to an admin of the instance in focus |

Each *new* page states its value proposition in one plain sentence: who cares, the promise, and how it is proved.

Planned for every resource detail page, not built yet: one tab strip, **Overview · Activity · Policies · Compliance & Risk · Lineage · Cost · Settings**, where Policies shows the effective policy inherited from organisation to workspace to resource, with a dry run of "would this be allowed?".

### Intelligence › Sources: the SQL reader

Planned: a read-only SQL reader for every configured database, through the SQL gateway, in the same manner as Barn's. You run a read-only query and see rows; every query leaves an audit entry; the gateway refuses every write. The per-connection **Test SQL access** check already exists.

## The current rail

This is the rail on main today.

| Section | Row | `?tab=` | Holds |
| --- | --- | --- | --- |
| Overview | Overview | `overview` | health header, goal box, KPIs, needs attention, audit verdicts, recent runs |
| AGENTS | Command | `plans` | goal box, working now, goals waiting, plans, developer goals |
| AGENTS | Fleet | `agents` | Agents, Skills, Catalogue |
| AGENTS | Judge | `judgements` | Verdicts, Harness proposals, Evaluations, Lessons & routing |
| AGENTS | Autonomy | `guardrails` | unattended execution, levels, overrides, hard guardrails |
| AGENTS | Swarm | `swarm` | coverage per app and persona, run reports |
| AGENTS | Loops | `loops` | loop levels, runs, handoffs |
| AGENTS | Improvements | `improvements` | what TIDDE changed about itself |
| AGENTS | What TIDDE knows | `selfKnowledge` | facts, capabilities, pitfalls, open questions |
| AGENTS | What TIDDE checked | `conscienceTrace` | the conscience's checks, action by action |
| AGENTS | Partner agents | `partnerAgents` | agents at data partners over A2A, and the approvals pending |
| AGENTS | Ecosystem | `ecosystem` | repositories, pull requests, CI and runner pools (read-only) |
| DEVEX | Clusters | `namespaces` | one page, sections: health, Namespaces, Nodes & servers, Instances, Routing, Secrets & PKI, GitOps |
| DEVEX | Agent runs | `runs` | Runs, Coding sessions, Doctor, CI runners, Reviews, Deploy lineage, Evidence |
| DataEx | Harness | `harness` | findings with actions, access lists, relationship-based access status |
| Intelligence | Intelligence overview | `resolve` | Overview, Experiments & models, Discovery, Lore (the graph), and Storage and Machines where present |
| Studio | New chat | `forgeStudio` | the Studio; earlier chats behind **Chats** |
| Footer | Admin | `admin` | Members and seats, Carrier, platform settings (admins of the instance only) |
| Footer gear | Settings | `userSettings` | Account, Integrations, Personas, Briefs, Chat history, Billing |

A subscriber's own console (someone who uses an instance but does not run the platform) has Overview, Admin when they administer it, and Settings.

## Names that open a section of another row

| `?tab=` | Opens |
| --- | --- |
| `appConsoles`, `metrics`, `instances`, `pmoDashboard`, `routing`, `secrets`, `gitops` | a section of Clusters |
| `doctor`, `reviews`, `deployLineage`, `evidence`, `sessionAdmins` | a tab of Agent runs |
| `agentSchedules`, `modelAgentAudit` | Fleet |
| `policy` | Harness |
| `lineage`, `knowledge` | a tab of Intelligence overview |
| `connections`, `sources`, `runners` | Settings › Integrations |
| `platformAudit` | Overview |

## Retired names

| Retired `?tab=` | Opens |
| --- | --- |
| `forgeApps`, `forgePipelines` | Studio |
| `services`, `placement`, `inference`, `modelCards`, `clusters`, `controlPlanes` | Clusters |
| `security`, `topology` | Clusters (Secrets & PKI) |
| `agentActivity`, `codingSessions`, `codeReview` | Agent runs, or Reviews |
| `measures`, `compliance` | Harness |
| `dataDomains` | Settings › Integrations |

