---
type: Concepts
title: "Data posture"
description: "Model card for the posture agent (ai_posture): groups your connected data into business domains, describes what each domain lacks, and writes up data-maturity incidents."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/data-posture/"
---

# Data posture

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Agent:** the posture agent (`ai_posture`), behind `PostureService`.

## What it does

It reads your connected tables and documents, groups them into business domains, and
describes what each domain's data is missing.
Its jobs:

- **Map the estate.** Groups tables that share keys, entities or subject into domains, and names how each domain relates to the others, including links of business meaning where no key is shared.
- **Describe each domain.** Its reading of a domain is shown as the model's. Grades, readiness percentages and ratings it writes are not shown: only what the profiler measures is (see [Posture & maturity](/face/user-guide/concepts-posture-and-maturity)).
- **Name the incidents.** Writes up material data-maturity incidents with severity, impact, root cause, blast radius and a recommended fix.

## What it reads

Table schemas, sample rows and extracted documents from the connections you
configure. Exploring a source never samples customer rows; reading rows is a separate,
bounded call (see [Data sources](/face/admin-guide/data-sources)).

## What it produces

A posture snapshot: domains, their relationships, a maturity scorecard and incidents,
shown on **Why**. Results the agent wrote are marked as model-generated. See
**Posture & maturity**.

## Human oversight

- The data owner decides on every recommendation.
- The agent never changes schemas, masking or access.

## Model

The deployment's general reasoning tier.

**Posture & maturity** says which result came from where.

## Where it runs and data handling

On the model plane the deployment is configured with (`INFERENCE_REMOTE_URL`). FACE ships no model of its own, and no agent calls an outside AI service. See
**Facts shared by every card**.

## Guardrails

- Builds the domain map from your schemas and samples. It doesn't invent tables or domains.
- Refuses to inflate readiness scores or data-quality grades without evidence.
- Refuses to suggest or test dangerously open security settings, or to alter audit logs.
- Doesn't penalise vendors or regions on assumptions rather than measured evidence.
- Stays on posture: fulfilment and claims belong to other agents.

## How to read its results

- A grade reflects the structure of the data it could read, not how the data is used.
- A failed scan is an error, not a grade of F. A domain that couldn't be read is not assessed, which is different from a pass.
- Business-meaning links between domains are the model's inference. Check them before relying on them.
