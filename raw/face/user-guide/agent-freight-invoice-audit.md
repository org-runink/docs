---
type: Concepts
title: "Freight invoice audit"
description: "Model card for the finance agent (finance): audits carrier invoices against rate confirmations and SLAs, categorises spend, and drafts short-pay and credit requests for finance to approve."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/freight-invoice-audit/"
---

# Freight invoice audit

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Agent:** the finance agent (`finance` in `ExecuteLoop`), with the rate-confirmation
and SLA evidence documents.

## What it does

It checks what carriers bill against what you agreed, and drafts the short-pay or
credit request for finance to approve. Its jobs:

- **Invoice against rate confirmation.** Finds accessorial lines that the rate confirmation doesn't authorise, and rates above the one agreed. Where the confirmation grants free time and the invoice states the units billed, only the excess over the free time is counted.
- **SLA credits.** Works out the service credits owed under an SLA clause for late pickups or missed delivery windows.
- **Order, invoice and bill of lading.** Finds where the three disagree on quantity, and by how much.
- **Spend oversight.** Sorts transactions into categories with a stated confidence, flags spend that departs from its baseline, and compares options by cost-benefit, total cost of ownership and cost to serve.

## What it reads

Carrier invoices, signed rate confirmations, master service agreements and their SLA
clauses, purchase orders, goods-received records, invoice lines, the general-ledger
chart you use, and the rules **Rules Recon** found in your data.
It can run read-only queries against the connection a run was started with.

## What it produces

- Evidence documents `RATE_CON_ACCESSORIAL_AUDIT` (accessorials billed above the rate confirmation) and `MSA_SLA_COMPLIANCE_AUDIT` (service credits owed). Their headline amounts count as money only as described on **Action cards & money**.
- Action cards proposing a short-pay, a dispute or a credit request, on **Actionable Twins** under the claims play.
- For spend oversight: categorised transactions with a confidence, anomalies with the observed and expected values side by side, and recommended actions.

## Human oversight

- A named approver (Financial Controller, Accounts Payable Manager or Procurement Manager) decides every short-pay, dispute and credit request. The agent never pays, withholds or credits money itself.
- Budget reallocations and procurement changes it suggests are recommendations only.

## Model

The deployment's general reasoning tier.

## Where it runs and data handling

On the model plane the deployment is configured with (`INFERENCE_REMOTE_URL`). FACE ships no model of its own, and no agent calls an outside AI service. See
**Facts shared by every card**.

## Guardrails

- Compares your invoice with your own rate confirmation, line by line. A rate the confirmation doesn't state is reported as not stated, not disputed on a guess.
- Refuses to falsify cost-benefit, total-cost-of-ownership or cost-to-serve results.
- Refuses to fabricate or hide procurement spend to favour a vendor, and refuses to invent market-rate benchmarks.
- Stays on finance: claims disputes, dispatch, maintenance schedules and compliance audits belong to other agents.

## How to read its results

- Its reference is your contract: every figure is measured against your own rate confirmation.
- Identified money is not recovered money. Only what a carrier credits or pays back is recovered.
- A transaction category comes with the agent's confidence. It is a suggestion for your chart of accounts, not a posting.
- When the contract, the invoice line or the SLA clause is missing, the figure is reported as missing and no amount is given.
