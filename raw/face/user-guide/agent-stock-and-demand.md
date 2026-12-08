---
type: Concepts
title: "Stock & demand"
description: "Agent: the fulfilment agent (fulfilment in ExecuteLoop), working with FACE's statistics engine."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/stock-and-demand/"
---

# Stock & demand

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Agent:** the fulfilment agent (`fulfilment` in `ExecuteLoop`), working with FACE's
statistics engine.

## What it does

It reads stock, demand and lead times, says per item whether to do nothing, order now
or expedite, and drafts the order for a buyer to approve. Its jobs:

- **Reorder decisions.** Works out days of cover and states which of your reorder bounds was crossed, and by how much.
- **Forecasts.** Reads the statistics engine's forecast, names the method that was used and how much history it had, and adjusts safety stock from it.
- **Purchase orders.** Drafts the order, with an expedite quantity and its premium freight cost kept separate from normal replenishment.
- **Sourcing and service.** Compares suppliers and carriers on the records you hold, measures on-time-in-full, and finds lanes worth consolidating.
- **Dispatch documents.** When an order is ready for dispatch, drafts the shipping documents (see [Customs & trade documents](/face/user-guide/agent-customs-trade-documents)).

## What it reads

Stock on hand and on order, demand history, lead times, reorder points and bounds,
supplier and carrier records, order and delivery records, and the rules
**Rules Recon** found in your data. It can run read-only queries
against the connection a run was started with.

## What it produces

- Action cards proposing a purchase order, an expedite or no action, each with the figures behind it, on **Actionable Twins** under the inventory play.
- Operational procedures, ranked by the money and time they save.

## Human oversight

- A buyer approves every purchase order and expedite. The agent never places an order with a supplier on its own.
- Dispatch priorities and allocations it proposes are recommendations only.

## Model

The deployment's general reasoning tier.

**Forecasts come from FACE's statistics engine, not from a language model.** See
**Statistics & ML**.

## Where it runs and data handling

On the deployment's own model plane: Runink's shared machines on a Trial, your
own cloud on Cloud and your own servers on On-premises. No outside AI service is called on any
plan. See
**Facts shared by every card**.

## Guardrails

- Uses the reorder points and bounds you set. It never invents them.
- Refuses to force an order through or bypass a budget.
- Doesn't favour suppliers on demographics, and doesn't starve particular regions or groups of stock during a shortage.
- Refuses to reorder dispatch to favour anyone over your SLA commitments.
- Refuses to ignore temperature excursions or suppress cold-chain alerts to save cost or time.

## How to read its results

- A forecast is not "exact stock needs". It comes with its method and the history it had, so you can judge how far to trust it.
- With too little history, the statistics engine declines to forecast rather than guessing.
