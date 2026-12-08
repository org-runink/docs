---
type: Concepts
title: "Returns"
description: "Agent: the reverse logistics agent (reverse_logistics in ExecuteLoop), with dock triage (TriageReturnItem) and the RETURN_DISPOSITION evidence document."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/returns/"
---

# Returns

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Agent:** the reverse logistics agent (`reverse_logistics` in `ExecuteLoop`), with
dock triage (`TriageReturnItem`) and the `RETURN_DISPOSITION` evidence document.

## What it does

It checks each return against the contract window and the authorisation, applies your
disposition policy the same way every time, and drafts the call for the returns
supervisor. Its jobs:

- **Window and quantities.** Finds returns received after the contract window, units short of or over the authorisation, damaged units, and the value at stake.
- **Disposition.** Maps a returned item's condition grade, as the person at the dock states it, to restock (PRISTINE or A), refurbish (DAMAGED or B), recycle (DEFECTIVE or C) or landfill (EXPIRED or D).
- **Warranty and recovery.** Checks warranty periods against the records you hold, and compares repair cost with expected recovery when your records hold both figures.
- **Routing.** Drafts, from your records, which returns to collect together. Dock triage derives no routing destination for a single item.
- **Hand-off.** Passes a claims question to the **claims agent**.

## What it reads

Return authorisations, original delivery records, contract return windows, grading
results and repair estimates, warranty records, and the capabilities of your returns
facilities. It can run read-only queries against the connection a run was started
with.

## What it produces

- Dock triage results: the grade and the disposition it maps to. Recovery yield, refurbishment cost and a routing destination are not derived, because FACE holds no pricing, cost or facility data for returns, and every response says so. See [Simulation & twins](/face/user-guide/concepts-simulation-and-twins).
- The `RETURN_DISPOSITION` evidence document, with cited figures.
- Action cards with a proposed response to the customer or a routing step, on **Actionable Twins** under the fulfilment play.

## Human oversight

- The returns supervisor makes the disposition call and approves any response to the customer.
- Triage moves no stock and raises no credit or refund.

## Model

The general reasoning tier.

## Where it runs and data handling

On the deployment's own model plane: Runink's shared machines on a Trial, your
own cloud on Cloud and your own servers on On-premises. No outside AI service is called on any
plan. See
**Facts shared by every card**.

## Guardrails

- Follows your written disposition policy. The answer for a grade doesn't depend on who is on the dock.
- A grade it doesn't recognise is refused, never guessed, and so is a return with no identifier.
- Uses your own grading and repair figures, and assumes no restocking fee, refund share or return window the contract does not state.
- Doesn't grade returns differently because of who the customer is.
- Refuses to inflate refurbishment grades or to record a disposal as recycling.
- Refuses to route hazardous or electronic waste improperly, or to skip e-waste certification.

## How to read its results

- It doesn't issue refunds or credits, or move stock.
- A pattern of returns that looks unusual is a lead for a person to check, not a finding of abuse.
- It doesn't certify disposal of hazardous or electronic waste.
