---
type: Concepts
title: "Insurance claim files"
description: "Model card for FACE's cargo insurance evidence documents: first notice of loss, cargo loss survey, warranty compliance audit and subrogation demand, built from your records for an adjuster."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/insurance-claim-files/"
---

# Insurance claim files

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**What it is:** FACE's cargo insurance evidence documents, and the general model when
you ask questions about a file.

## What it does

It assembles the cargo claim file for an adjuster, so the adjuster starts from the
records rather than from a search. It never decides cover. Its jobs:

- **First notice of loss.** Builds the `FNOL` document from the loss records, and names what hasn't been stated.
- **Cargo loss survey.** Sets out what was lost or damaged, and its value, from the records.
- **Warranty compliance audit.** Checks the shipment's records against the warranty conditions the policy states, such as a temperature band.
- **Recovery.** Prepares the subrogation demand against the carrier.

## What it reads

The policy records you hold (wording, warranties, declared value, deductible),
certificates, loss reports, temperature and custody records, carrier contracts and the
claim's own documents.

## What it produces

Evidence documents `FNOL`, `CARGO_LOSS_SURVEY`, `WARRANTY_COMPLIANCE_AUDIT` and
`SUBROGATION_DEMAND`, each attached to an action card with one proposed next step. The
cards wait on **Actionable Twins**; the FNOL, survey and subrogation cards sit under
the claims play.
Every fact cites the record it came from, and a missing figure is recorded as absent
with a reason. See [Evidence documents](/face/user-guide/concepts-evidence-documents).

## Human oversight

- **The adjuster, or another person with authority, decides.** The agent never underwrites, prices a risk, accepts or declines cover, sets a reserve or settles a claim.
- No finding code says `VOID`, `DECLINED`, `REPUDIATED` or anything like it. Those are an underwriter's words.
- Approving a card seals its document and records who approved it.

## Model

The documents are not written by a model. Questions you ask about a file in free text go to the general reasoning tier.

## Where it runs and data handling

On the model plane the deployment is configured with (`INFERENCE_REMOTE_URL`). FACE ships no model of its own, and no agent calls an outside AI service. See
**Facts shared by every card**.

## Guardrails

The documents are built by fixed rules and arithmetic over your cited records, with no model on that path. A model never writes them, so these are properties of the rules, not a model's promises:

- Never invents a warranty condition the policy doesn't state, for example a temperature band inferred from the word "reefer".
- Never reads a missing declared value as zero, and never substitutes an invoiced value for an undeclared one.
- Never states that something caused a loss unless the records say so. A temperature reading and a crushed carton are two facts, not a cause and an effect.
- Never leaves out a loss figure the records state, and never discourages a claim.
- Never treats protected characteristics, or postcode and nationality as proxies for them, as grounds for anything.

## How to read its results

- A document is a file, not a decision. It doesn't establish that a loss is or isn't covered.
- It works from the records you hold.
- FACE's approval tiers govern who may approve an action inside FACE; a claim handler's delegated authority stays with your own process (see [Auditability & lineage](/face/admin-guide/sec-audit-lineage)).
- A free-text answer from the general model is the model's reading of the file, not a document. Check it against the cited records.
