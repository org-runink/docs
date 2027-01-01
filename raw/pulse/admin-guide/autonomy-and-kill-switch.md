---
type: Guide
title: "Autonomy levels and the kill switch"
description: "Administrator page for Settings › Autonomy: how an account sets how much PULSE may do on its own, what it may never do, and how to stop the acts of the CRM and marketing service at once. Needs a server that serves pulse.crm.v1."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/admin-guide/autonomy-and-kill-switch/"
---

# Autonomy levels and the kill switch

**Settings › Autonomy** (`/settings?tab=autonomy`, titled **Autonomy and
approvals**) is where an account decides how much PULSE may do on its own, what
it may never do, and how to stop it. "Autonomous" means PULSE decides and
prepares. Every act the newer CRM and marketing service governs (journeys,
channel messages and spend) still passes the same gate, in this order: the kill
switch, the level, the brand and legal guardrails, consent, the daily caps, and
an audit record.

> **Warning:** **Scope.** The account kill switch, the levels L0 to L3 and the
> caps are enforced by that CRM and marketing service only. Posts, mail and
> calls sent by the existing backend workers are **not** halted by **Stop
> outward acts**. They are governed by `PULSE_APPLY_ENABLED`, the
> `PULSE_PUBLISH_<CHANNEL>` switches, the loop's pause and approvals. To stop
> posts, mail and calls, turn off `PULSE_APPLY_ENABLED` (everything) or the
> channel's `PULSE_PUBLISH_<CHANNEL>` switch (one channel). See **Switches and
> arming order**.

> **Status: built in the app; it needs a server that serves package `pulse.crm.v1`.** The
> Autonomy tab and the service behind it (`pulse.crm.v1.AutonomyService`) are on
> `main`, but not every server serves package `pulse.crm.v1`.
> On a server that does not serve it, the tab shows **Autonomy is not available
> on this server yet. Nothing here is changed or approved until it is.** Nothing
> on this page is in force on a deployment that shows that message. Your
> publishing and sending switches are unchanged either way; see **Switches and
> arming order**.

## Who can do what

| Action | Role |
| --- | --- |
| Read the settings, the kill switches, the audit trail and the weekly reports; run the guardrail check | Anyone who can sign in |
| **Stop outward acts** (engage a kill switch) | Editor or administrator. Stopping is safe, so editors may. |
| Save levels, caps and the spending cap; **Let acts resume**; approve or dismiss the weekly report's email draft | Administrator only |

## Defaults

A new account starts safe, and nothing is spent unless the account says so:

- Every outward act waits for a person (**L2**).
- No spending cap, so **no spend**.
- Nothing is halted.

The tab says **These are the defaults. Nothing has been saved for this account.**
until an administrator saves.

## Levels

| Level | Meaning |
| --- | --- |
| **L0 Draft** | PULSE only drafts. Nothing is prepared to go out. |
| **L1 Report only** | PULSE reports what it would do. Nothing goes out. |
| **L2 Assisted** | PULSE prepares each act and a person approves it before it goes out. |
| **L3 Unattended** | PULSE acts on its own inside the guardrails, the caps and the kill switch. |

The levels are the platform's loop levels. An account setting can only **lower**
what a function allows: each function's own ceiling is set in code and cannot
be raised on this screen. Spending has a ceiling of L2 in the code, so spend
always waits for a person.

**Autonomy levels and caps** has three parts:

- **Level when no rule matches**: the account-wide default (L2 unless set).
- **Rules by channel and kind of act**: one level per channel (or every
  channel) and kind of act: Suggest, Draft, Schedule, Send, Post, Call or
  Spend.
- **Most acts a day**: a cap per channel and kind of act, counted per UTC day.

## The kill switch

The **Kill switch** card stops the acts of the CRM and marketing service
(journeys, channel messages and spend) at once, for the whole account or for one
channel. It does not stop posts, mail or calls sent by the existing backend
workers (see the scope note above). It lists what is halted, since when, and who stopped it.

- **Stop outward acts** asks for a reason in words and, optionally, a channel
  name (empty means the whole account).
- **Let acts resume** (administrators) lets acts go out again, still behind
  approval, guardrails and consent. The release is recorded in the audit trail.
- A switch that belongs to the operator of the server (the deployment-wide
  one) is shown as **Halted for the whole deployment** and **cannot be released
  here**.

The gate reads the kill switch first, and again right before the message leaves.
The first check includes the master switch `PULSE_APPLY_ENABLED` and the
loop's pause. A switch that cannot be read counts as halted.

## Guardrails

The **Guardrail check** card asks the brand and legal guardrails what they say
about a text before anyone tries to send it. Nothing is sent. It names every
finding with the reason and a fix, not only the first. The rules are:

| Finding | Meaning |
| --- | --- |
| Brand voice | The text reads as a sales pitch, not the account's value-first voice (hype words or a hard-sell line). |
| Weakness not disclosed | The text describes a weakness or limitation of PULSE's own product, which customer-facing text never does. |
| Banned phrase | A phrase the account's brand profile bans. |
| Regulated claim | A guarantee or an absolute claim ("guaranteed", "risk-free", "number one") that cannot be substantiated, or a regulated claim missing its required disclaimer. |
| Outcome claim without evidence | A result stated as a figure (a percentage gained or saved) with no measured result attached. |
| Missing AI disclosure | A required disclosure is missing from the text. |
| Price in the text | The text states a price, and this kind of copy never carries one unless the brand profile allows it. |

The check is lexical and blunt on purpose: a false positive costs one rewrite.
A text the check lets through is still subject to consent, caps and the level at
send time.

## Audit trail

**Audit trail** lists every autonomous act of the recent days and what the gate
decided: the channel, the kind of act, the level, the verdict, the codes that
blocked it and, when there was one, the approval. A request returns at most
1,000 lines (200 by default); the tab says when more matched than are shown. If
the audit record cannot be written, the act does not go out: no record, no act.

## Weekly owner report

**Weekly owner report** builds one report for a week with six sections: what
ran, what was stopped, what worked, what is next, what is unsure, and what needs
your approval. A line that could not be measured says so; it is never shown as
zero. The report comes with an **email draft**:

- **Approve the draft** and **Dismiss** are for administrators.
- Approving sends nothing by itself. The send goes through the approval gate
  like any other outward act.
- A draft waits as **Waiting for your approval. Nothing has been sent.**

See also **Publishing controls** and **Spend control**.
