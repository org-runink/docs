---
type: Quickstart
title: "Action cards & money"
description: "An action card (ActionCard) is a recommended action waiting for a person to approve or reject it. You decide cards on Actionable Twins, where they sit in three lanes"
tags: [face, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 10
resource: "https://docs.runink.org/face/user-guide/concepts-action-cards-and-money/"
---

# Action cards & money

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

An **action card** (`ActionCard`) is a recommended action waiting for a person to
approve or reject it. You decide cards on **Actionable Twins**, where they sit in three
lanes:

- **Waiting for you**: cards that still need a decision.
- **In flight**: approved, with no final outcome recorded yet.
- **Back**: a final outcome is recorded (recovered in full or in part, or denied).

Each lane's heading counts its items and adds up the money its cards state. Cards that
state no amount are counted apart. The same cards appear at their place on
the page's **Map** view. Play chips filter the list (claims, disruptions, routes,
fulfilment and the other plays).

Cards come from three places:

- FACE's analysis of the tenant's own records, which produces the twin cards and the evidence documents.
- The twins agent.
- An option a person sent for approval from **Options** (see **Options sent for approval**).

Every card is served through `TwinsService`.

## Anatomy of a card

| Field | Meaning |
| --- | --- |
| `type` | The business domain and routing key. The derivers and handlers emit `Compliance`, `Finance`, `Operations`, `Procurement` and `S&OP`. Model-produced cards may carry another string, which clients treat as uncategorised. |
| `priority`, `impact`, `status` | `status` is `Approved` or `Rejected` once decided. Empty means pending. |
| `transaction_value` | The card's contribution to the dollar headline (see below). |
| Artifact fields | One typed payload per artifact family: `route_card`, `email_draft`, `calendar_invite`, `erp_update`, `claims_card`, `cold_chain_card`, `customs_clearance_card`, and others. |
| `evidence_document` | One field for the whole evidence-document family. See [Evidence documents](/face/user-guide/concepts-evidence-documents). |
| `origin` (`ActionOrigin`) | Which stage produced the card, as the wire spells it (`reconcile`, `fetch` or `simulate`), with a `run_id` and a label. If it's absent, the stage wasn't recorded. |
| `judgement` | The reviewer's verdict, reached before the card was accepted. See [Agents & oversight](/face/user-guide/concepts-agents-and-oversight). |
| `authority` (`ActionAuthority`) | The approval the decision-authority policy requires: its tier, how many distinct named approvals, the rule that decided it and why. See [Auditability & lineage](/face/admin-guide/sec-audit-lineage). |
| `execution` (`ActionExecution`) | What approving will do on this instance, step by step, before anyone approves. `records_only=true` means approving records the decision and nothing else runs. |
| `decision_option` | Set on a card that is an option sent for approval from Options (see below). |
| `decision_trail` | Who decided the card, when, which way and why (see below). |
| `recovery_trail`, `latest_outcome` | What happened after the approval, as named people recorded it, and the last recorded outcome. These move a card from In flight to Back. |

`GetActionQueue` returns the pending queue by default. Pass
`status="Approved"` or `status="Rejected"` to read back decided cards, and use
`workflow_type` to filter on `type`.

## Options sent for approval

On **Options**, FACE compares the what-if options for one decision behind the selected
run's checks (`HypothesisService.CompareOptions`). Options are compared on one shared measure. FACE marks one **Recommended** only when it is clearly better on this data. Otherwise it says **No clear winner on this data** and why. An option with no baseline is **Not measured** and is not ranked.

**Send for approval** calls `SendToTwins` with the decision, the option and the run. The
server compares the options again and queues the option with the figures it computed
itself. The card lands in **Waiting for you** on Actionable Twins and carries
`decision_option`: the decision, the option's lever and change, what it was measured to
do, the figure as measured, and whether it was the recommended one. The response names
the approval it needs: one named person, or two different named people.

Approving it records the decision and changes nothing by itself. It is never
automatic.

**Estimated and assumed effects are labelled apart.** Each card says whether an option's effect was estimated from your records or is the option's own assumption. An option your data never exercised is **Not measured**, naming the data it needs.

## Money headline

The money a lane's heading shows on Actionable Twins is a sum of what its cards state.
Rejected cards do not count, and a card that states no dollar amount (an emissions card, for example) contributes nothing. Each dollar is counted once. Documents that state a figure they do not add to the headline still show that figure to the reader, in `claimed_amount` (what the document asks for) or `exposure_amount` (value at risk, not yet lost).

## Value ledger

`TwinsService.GetValueLedger` returns, for the tenant and a period, the money FACE
identified, what people approved and filed, what was recovered, and what expired
unfiled. Recovered money is kept in two figures: what people entered, and what the
operator's own claims system states. Every figure names its basis. The ledger bills nothing.

Where you see it: the line above the lanes on **Actionable Twins** (what was recovered
this quarter and, when fees have been billed, what FACE billed for it, with the full
ledger folded under **How FACE counts this**), and the **Recovered this quarter** tile of
the money line on the **Overview**.

The money line is on the Overview, not on Ask or Why. Its tiles are **At risk**, **Owed to
you**, **Claim windows closing in 14 days**, **Waiting for your approval**, **Recovered
this quarter**, **Shipments at risk** and **OTIF fines**, led by what the persona of the
selected run reads first. Only Recovered this quarter reads the ledger. Waiting for your
approval reads the run's pending decisions (`TwinsService.GetActionQueue`), and the board
tiles come from the selected run's operations board (`FetchService.GetOperationsBoard`),
computed from the rows that run read. A tile with no basis says **Not measured**. The
board tiles open **Why**, where the checks behind them are; the other two open Actionable
Twins.

## Savings summary

`GetSavingsSummary` returns two separate figures:

- `total_savings_usd`: the pipeline. It counts savings on cards nobody has rejected.
- `approved_savings_usd`: the subset the operator has committed to. It's always less than or equal to the total.

**Neither figure is "realised."** These figures do not record whether an approved
action was carried out in the world, so no client may label either figure that way.
What a person recorded after an approval is in the card's `recovery_trail` and shows in
the **Back** lane. The FACE app does not display `GetSavingsSummary` today; it is an API
call.

## Deciding a card

`ExecuteAction` is the one place a person decides a card:

1. **The decider is identified from the verified session.** An **approval** is refused unless the session token's subject can be verified. A rejection is recorded whatever the attribution says.
2. **A reason is required on rejection** and optional on approval. Whitespace-only counts as empty. The limit is 2000 characters, and a longer reason is refused rather than truncated.
3. **On approval**, the evidence document is sealed (see **Sealing**), and each step the card asks for runs if this instance has a channel for it. A step that cannot run is not a dead end: the card carries a **draft** of it (the letter, the order lines as CSV, the ERP change as JSON, the invite as iCalendar) that you download and take to the system FACE cannot reach.
4. **The response reports what happened:**
  - `decision_recorded`: the decision was durably written.
  - `success`: false only when an approval executed nothing.
  - `transaction_id`: minted only on success.
  - `not_executed`: one `<artifact>:<reason>` token for each step that didn't run, for example `email:no_mailbox`, `calendar:no_calendar_connector`, `erp:no_writable_connection`, `shipment:no_carrier_connection`, `route:no_executor`, `maintenance:no_executor`, `<artifact>:no_recipient`, `<artifact>:no_channel`, `<artifact>:send_failed` or `<artifact>:unverified`. On a card that needs two approvals, the first approval reports `authority:awaiting_second_approver`.

Before anyone approves, each card already says what approving will do on this instance
(`execution`): its steps, the channel that carries each (the instance's own mailbox on
**Settings › Integrations › Channels**, the Google connector's Gmail, SMS or a
call to a contact), the address it reaches, and the token it will report if a step cannot
run. A step reaches only a recipient your own data names: the email draft's address, or
the contact-list entry for the counterparty. A contact with no verified record is never
sent a claim notice or an order; that step stays a draft.

**How a client should read the response.** `decision_recorded=true` with
`success=false` means the card is decided but nothing was executable. The client
should stop, and must not retry. Genuine failures arrive as gRPC status errors
instead.

### The decision trail

`ActionCard.decision_trail` is a list of `ActionDecision` entries, and the last entry
is the current decision. Each entry records:

- `decision`: `Approved` or `Rejected`.
- `decided_at`: the server's clock when the decision was recorded.
- `decided_by`: the **verified** `sub` claim of the deciding session, never a value the caller supplied.
- `attribution` (`DeciderAttribution`): how well the decider could be named.
- `decided_by_role`: the verified role.
- `reason`.

A retried decision with the same content doesn't add a new entry. The original entry
is kept, including its original time. An operator who changes their mind gets a
second entry.

## Reading the results

- **The headline is a sum of claims about money, not money received.** It's only as good as the cited records behind each card.
- **`decided_by` doesn't prove a human pressed a button.** A person's token driven by a script looks the same. `decided_by_role` separates a service account from a person's session.
- **The trail is a verified attribution, not a signature.** It is written by the instance into a store the instance owns.
- **A required reason proves someone typed something,** not that it's true or complete.
- **An approval is not an execution receipt.** Read `transaction_id` and `not_executed`.
- **A recommended option is the clear winner on the rows read**, not a guarantee. Read whether its effect was estimated or assumed before approving it.
