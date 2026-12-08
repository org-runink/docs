---
type: Concepts
title: "Options & approvals"
description: "How Options scores what you could do about a run's findings, and how FACE's decision-authority policy decides who must approve each action."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/options-and-approvals/"
---

# Options & approvals

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**What it is:** what you use on **Simulate › Options** to see what you could do about a
run's findings and what each option is worth, and FACE's decision-authority policy,
which decides who must approve each action on **Actionable Twins**.

## What it does

It lays out the choices before anyone commits money, and makes sure the decision to act
is taken by the right number of named people. Its jobs:

- **Options.** For a decision behind the selected run's checks, it scores each option on one measure with a 95% range. Three decisions carry options today: cold-chain excursion per shipment (the share of temperature readings past a limit their own row states), route optimisation over mode (replenishment lead time in hours, estimated from the shipments that took each mode) and replenishment from distribution centres to branches (lead time for do nothing, air expedite and internal transfer). It marks one **Recommended** only when that option's range sits wholly below the next one's and below the range of the figure as measured, which leaving things as they are always supplies. Otherwise it says **No clear winner on this data**, and why.
- **Scenarios.** It generates scenarios from your estate's domains, links and rules, and tests them against your data. Options lists them under "What FACE tested", with a **Graph** view and a **New Simulation** action.
- **Cost and benefit.** For strategic what-if scenarios the scenario agent is asked to work out net present value (at 8 % when no discount rate is given), payback and a sensitivity test of optimistic, base and pessimistic cases (plus and minus 20 %).
- **Approval tier.** For each proposed action, the decision-authority policy names the tier: advisory (never executed), guarded (one named approver, the default when no rule matches), dual (two different named approvers), autonomous (no approver; only an explicit policy rule grants it) or denied. The default policy makes an action dual when it is worth 10,000 or more in the card's own currency, or when it is flagged safety or regulatory. A replacement policy file can be named with `FACE_AUTHORITY_POLICY_FILE`; a file that cannot be read or parsed denies every action until it is fixed.

## What it reads

The selected run's checks and the figures it measured, your estate's domains and
rules, the scenario parameters you set in **New Simulation**, time series and
operational records, and the output of the statistics engine. The approval policy
reads an action's type, value and safety or regulatory flags.

## What it produces

- **Option cards on Options.** Each shows the lever and the change, what it was measured to do over the run's rows with its range, and whether it was recommended. An option the data cannot score is **Not measured**, with the data it needs, and is never ranked.
- **Scenario results on Options**: what each scenario tested and how it ended. The status counts, what went to the twins and the run step by step are in the folded **How FACE knows this**. See **Simulate** and **Simulation & twins**.
- **A card on Actionable Twins** when you press **Send for approval**. It lands in **Waiting for you** and shows the person approving it what they are approving. See [Action cards & money](/face/user-guide/concepts-action-cards-and-money).
- For each card, its approval tier and the rule that set it.

## Human oversight

- Options executes nothing and changes nothing in your systems. Sending an option for approval is a separate act by a person, and approving it records the decision; it runs nothing by itself.
- An option sent for approval is never automatic. It needs one named person, or two different named people, as the policy answers it.
- Safety and regulatory actions always need a person, and a dual approval needs two different people.
- Every decision is recorded on the decision log. See [Auditability & lineage](/face/admin-guide/sec-audit-lineage).

## Model

- Comparing options is computed from the rows the run stored.
- Scenarios and their explanation: the general reasoning tier.
- Causal and Bayesian analysis runs in the statistics engine, not in the language model. See [Statistics & ML](/face/user-guide/concepts-statistics-and-ml).

## Where it runs and data handling

On the model plane the deployment is configured with (`INFERENCE_REMOTE_URL`). FACE ships no model of its own, and no agent calls an outside AI service. See
**Facts shared by every card**.

## Guardrails

- Comparing options reads only what the run stored. It never re-reads a source.
- Every scenario figure is worked out from the assumptions you state. When a discount rate isn't stated, the default is shown.
- Refuses scenarios that assume one demographic group is superior to another, or that attribute failures to protected groups.
- Refuses scenarios aimed at price fixing, predatory or discriminatory pricing, market cornering or sabotage.
- Refuses to skew forecasts to influence orders or budgets, or to hide anomalies.
- Stays on analysis: booking freight or writing rules belong elsewhere.

## How to read its results

- **An option's figure covers the rows the run read.** A fetch reads a bounded sample of each table, and the card says so when it did.
- **Read whether an effect was estimated or assumed.** A lead-time option's effect is estimated from the shipments that took it. A temperature option's effect is an assumption, and the card says it is not estimated.
- **"No clear winner" is an answer.** It means the ranges overlap on this data, not that FACE failed.
- A scenario result is your own assumptions written out formally. It isn't a prediction of what will happen. The scenarios in a run cover only what was simulated: read the counts before treating the results as covering the whole estate.
- The approval tier says who must approve. A recorded approval shows who approved, not how carefully they reviewed.
