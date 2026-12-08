---
type: Guide
title: "The Admin page"
description: "The Admin page (/admin): external web search names, market-data thresholds, the decision log, standing rules and the grounding gate. It does not manage people."
tags: [face, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/face/docs/admin-guide/admin-page/"
---

# The Admin page

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Admin** (`/admin`) holds the settings that govern FACE itself for your organisation:
what may be searched outside, the thresholds the market agents apply, the decision log,
the standing rules and FACE's own guard rules. It does not manage people: who may sign
in, and with which role, is set on the deployment (see [Access and the trial](/face/admin-guide/access-and-trial)).

Open your **Profile** page. An **Admin** card with an **Admin** button is drawn there
only when your session role is organisation admin. The button is a convenience: the
server checks your role again on every call, so a card that changes policy cannot be
used without the role.

The page opens with **Administrators are set by the platform, not on this page. Ask
Runink to add an administrator.** There is no members list, invitation form, seat roster
or role editor in FACE, and no page promotes anyone.

The cards below appear in this order. The first two are shown to every signed-in person
but only an admin can save them. The last three are shown only to an admin.

## External web search

**External web search** is always on; there is no switch. Only a query a person types,
or one of the confirmed public names listed here, is sent to public search engines.
Schema, table, column and row content never is. Each result says which external source
was consulted.

- **Confirmed public names, one per line**: carriers, ports or competitors that are public. A derived query is built only from these names, and only when the text mentions them.
- **Save** stores the list. The server normalises it and the card shows what was stored. **Saved. Every change is audited with its author.**

## Public registries and market data

**Public registries & market data** is always on. The market and due-diligence agents
contact public registries and statistics (the card names FMCSA, SAM.gov, GLEIF, SEC EDGAR,
Companies House, sanctions lists, EIA and BTS) with the identifiers a person types, and
nothing from your records. Each result names its sources. A deployment can turn live
public data off entirely with `FACE_PUBLIC_DATA=off`; each source then says it was not
checked.

**Thresholds for this organisation** override the deployment's values. Leave a field
empty to use the deployment value shown as its hint. A field that neither the deployment
nor your organisation has set reads **No target set**, and the agents show that figure as
measured and flag nothing on it. FACE has no built-in limits. The fields are:

- Lane above its own baseline by more than (%)
- Tender rejection share (0–1), and the fewest tenders before a rejection share counts
- New authority or company, in days
- High-value load (in the load's currency)
- OTIF below (0–1)
- Days to pay above
- One account's revenue share above (0–1)
- Counterparty claims per load in your records above (0–1)
- Counterparty on-time share in your records below (0–1)
- Fuel surcharge beyond the EIA diesel average by more than (points)
- Lanes with fewer loads per 30 days than
- Recent orders at or below this share of the prior window (0–1)
- OTIF drop of at least (points)
- Account claim rate above (0–1)
- Days since the last order above this multiple of the median gap
- Disputed share of recent orders at or above (0–1)
- Cycle-service level a site's safety stock is sized for (0.5–0.9999)

A value that is not a number is refused before it is sent. With no cycle-service level
set, the site page computes no safety stock or reorder point and says the level is not set.

**Sources that need a key on this deployment** lists which public sources have the key
or contact they need (for example `sam_exclusions: configured`). It never shows the key.

Every change to the public names or the thresholds is audited with its author.

## Decision log

**Decision log** lists every approval, rejection, refusal and outcome, hash-chained and
written before anything runs. Each record shows the card, who decided, the outcome or
attempt, the model and prompt template used, the cited inputs, and its hash and the
previous hash. **Refresh** reads it again.

- **Chain verified ✓ ({count} records)** confirms the log is intact; **Chain broken at record {seq}** names where it is not.
- **No decisions recorded yet.** means the log is empty. A failed read says the log could not be read, so it is unknown, not empty.

## Standing rules

**Standing rules** lists decisions made into policy: **Decisions made into policy. Each
takes effect only after a second, different admin approves the exact text; any admin can
revoke it.**

A rule is proposed from a card on **Actionable Twins** with **Make this a standing
rule** (any Writer can propose). The dialog **Propose a standing rule** shows the
conditions a later card must match, lets you choose the tier, and asks **Why (shown to
the approver)**.

- Each rule shows its conditions, its tier (**Guarded — one named approver** or **Autonomous — runs with no approver**), who proposed it and its state: **Awaiting second approval**, **Active** or **Revoked**.
- **Approve rule** approves the exact text. The proposer cannot approve their own rule.
- **Revoke** ends a rule. Any admin can revoke one.
- **No standing rule has been proposed.** means the list is empty. **Standing rules cannot be read, so none is in effect** means the read failed; then no standing rule applies and the instance policy alone decides.

Where the instance policy and a standing rule both match, the stricter one wins.

## Grounding gate

**GROUNDING GATE** holds FACE's own guard rules: the OpenBias rules every agent call is
checked against. They govern the application, not your business.

- **Show the {count} rules** lists the rule inventory with each rule's **CATEGORY**, **RULE** and **SEVERITY**. **Hide rules** folds it away.
- Type a term or hypothesis and select **Check this text**. It is checked against the same rules that guard the agent call. Nothing is sent and nothing is logged. The result reads **No rule fired** or **Would be refused**, with how many rules were evaluated. **Not checked yet** means nothing was checked; **The check couldn't run** means it failed.

There is no "percent grounded": a rule fires or it does not. Only an admin can use the gate.

## RPCs behind this page

| Card | RPCs | Who may call |
| --- | --- | --- |
| External web search | `MetasearchService.GetExternalSearchPolicy`, `SetExternalSearchPolicy` | Get: anyone signed in. Set: admin |
| Public registries and market data | `MarketDiligenceService.GetMarketDiligencePolicy`, `SetMarketDiligencePolicy` | Get: anyone signed in. Set: admin |
| Decision log | `TwinsService.ListDecisionLog` | Admin |
| Standing rules | `ListStandingRules` (anyone signed in), `ProposeStandingRule` (Writer), `ApproveStandingRule`, `RevokeStandingRule` (admin), all on `TwinsService` | as listed |
| Grounding gate | `MetasearchService.EvaluateBias`, `ListBiasRules` | Admin |

See the **API reference**.
