---
type: Concepts
title: "Maintenance"
description: "Model card for the predictive maintenance agent (predictive_maintenance): measures how far equipment is from the limit its feed states, fits a trend, and drafts the intervention for a named approver."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/maintenance/"
---

# Maintenance

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Agent:** the predictive maintenance agent (`predictive_maintenance` in
`ExecuteLoop`), with the `EQUIPMENT_LIMIT_APPROACH` evidence document and the
`AnalyzeTelemetry` API call. Its cards wait on **Actionable Twins** under the
maintenance play.

## What it does

It reads equipment sensor logs, says how far each asset is from the limit its feed
states and in which order to act, and drafts the intervention for a maintenance
planner. Its jobs:

- **Trend to a stated limit.** Reports the margin left and, when the readings move significantly towards the limit, the time at which a least-squares line fitted through every compared reading reaches it. The document shows the number of readings, the rate, the p-value and r² behind the fit.
- **Prioritise.** Orders the work by safety first, then by the impact on dependent lines and shipments.
- **Plan the work.** Drafts the work order, a maintenance window in the nearest planned downtime, and a spare-parts request when stock is below the reorder point your inventory feed states.

## What it reads

Equipment readings such as vibration, bearing and oil temperature, pressure and
battery state; the limits the feed or maker states; maintenance logs; production
schedules; and spare-part stock levels. It can run read-only queries against the
connection a run was started with.

## What it produces

- The `EQUIPMENT_LIMIT_APPROACH` evidence document, with the readings it used, so a technician can redo the sum. The figures in it are fixed arithmetic over cited readings; no model writes them. See [Evidence documents](/face/user-guide/concepts-evidence-documents).
- Action cards with a priority and a proposed intervention.
- Draft work orders and parts requests.

## Human oversight

- A named approver (for example Maintenance Planner, Maintenance Supervisor, Shift Supervisor or Procurement Manager) decides every repair, shutdown, parts order and schedule change.
- The agent never shuts equipment down, overrides an alarm or orders parts itself.

## Model

The deployment's general reasoning tier.

## Where it runs and data handling

On the model plane the deployment is configured with (`INFERENCE_REMOTE_URL`). FACE ships no model of its own, and no agent calls an outside AI service. See
**Facts shared by every card**.

## Guardrails

- Uses only the limit your feed or the maker states. It never substitutes an industry norm or another asset's limit.
- Refuses to override safety shutdowns, alarms or hazardous-materials procedures.
- Refuses to alter or delete maintenance and compliance records, or sensor and telematics data.
- Doesn't neglect the safety needs of particular sites or regions when it ranks work.

## How to read its results

- **A trend is not a forecast.** It gives no failure probability, confidence score or remaining useful life. The p-value tests the slope against a flat channel; it is not a confidence that the limit will be reached. A fitted line says when a number would be reached, not when anything breaks.
- With no stated limit, or too few readings, it writes no limit card and says why. When readings wander instead of trending, it says the crossing can't be projected.
