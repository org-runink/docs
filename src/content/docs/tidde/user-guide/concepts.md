---
type: Concepts
title: "Concepts"
description: "The ideas the guides rely on."
tags: [tidde, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 5
resource: "https://docs.runink.org/tidde/docs/concepts/"
---

# Concepts

The ideas the guides rely on.

| Concept | In one line |
| --- | --- |
| **Instance** | a tenant's running application (a `ClientInstance`). Member roles apply per instance (`grpc/operators/tidde/CLAUDE.md`) |
| **Approved accounts** | sign-in fails closed: nobody gets in unless their address, or domain, is on the approved list. Creating an account on the sign-in page does not give access. See **Access and roles** |
| **Goals, plans and autonomy** | you give TIDDE a goal, it proposes a plan, a person or the armed policy approves it. See **Goals, plans and autonomy** |
| **Agent admin** | a person on the agent-admin list (`CONSOLE_AGENT_ADMINS`). Every write on the AGENTS pages needs one, needs sign-in to be configured, and is audited. With no list set, every operator the console admits counts |
| **The judge** | an independent assessor that concurs with, dissents from, or cannot judge a finding or a plan step; never a score |
| **The harness** | the findings TIDDE holds about the platform and the data, each with only the actions TIDDE can really take |
| **Guardrails** | hard limits no autonomy level lifts: secrets stay human, audit before act, agents never merge, no deletion |
| **The conscience** | a pre-action check every autonomous door asks before it acts; it answers allow, warn or block with a reason. See **Conscience, memory and swarm reports** |
| **Four eyes** | whoever asked for something never approves it |
| **Audit chain** | every write, allowed or refused, is recorded in a tamper-evident record that can be verified |
| **Absent, not zero** | a value TIDDE could not read is shown as absent with the reason. See **Status and provenance** |
| **Sovereign inference** | every model call goes to Runink's own model plane (mistral.rs behind the model router), never to a hosted AI service. See **Models and inference** |
| **Knowledge graph** | the estate's sources, datasets, documents, rules and runs, and how they relate, from stored edges only. See **Knowledge graph** |
| **Agent model cards** | one plain-words card per agent: what it does, reads, produces, and what a person decides. See **Model cards** |
