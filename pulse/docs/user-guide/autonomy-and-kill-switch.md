---
type: Guide
title: "Autonomy, kill switch and weekly owner report"
description: "User page on Settings › Autonomy: how much PULSE may do on its own per channel and kind of act, the kill switch, daily caps, a spending cap, the audit trail and the weekly owner report."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/user-guide/autonomy-and-kill-switch/"
---

# Autonomy, kill switch and weekly owner report

**Settings › Autonomy** ("Autonomy and approvals") says how much PULSE may do on
its own, what it may never do, and how to stop it. The kill switch, the levels
and the caps on this screen are enforced by the newer CRM and marketing service
only: its journeys, its channels (messages) and spend. Each of those acts still
passes the kill switch, the guardrails, consent and your approval first.

> **Warning:** **This screen does not govern every outward act.** Posts, mail
> and calls that the existing PULSE backend sends are governed by their own
> switches, not by **Stop outward acts**: the publishing switches your
> administrator sets (`PULSE_APPLY_ENABLED` and the per-channel
> `PULSE_PUBLISH_*` switches), the loop's pause, and your approval. To stop
> posts, mail and calls, ask your administrator to switch off publishing for the
> whole PULSE or for that channel. See **Drafts, approval and publishing**.

> **Warning:** **Built, but not served everywhere yet.** The screen is in the
> app. When the server you are connected to does not serve it, the screen says
> "Autonomy is not available on this server yet. Nothing here is changed or
> approved until it is." Nothing on it is then in effect.

## Kill switch

**Stop outward acts** halts the acts the CRM and marketing service governs
(journeys, channel messages and spend) at once, for the whole account or for one
channel, with a reason in your own words. It does not halt posts, mail or calls
sent by the existing backend; those follow the publishing switches described
above.

- Editors and administrators can stop.
- Only an administrator can **Let acts resume**. Resuming is recorded in the audit trail, and acts still go out only behind approval, guardrails and consent.
- A switch that belongs to the operator of the server (a halt for the whole deployment) is shown, and cannot be released here.

## Autonomy levels and caps

Per channel and kind of act (suggest, draft, schedule, send, post, call, spend)
you pick how much PULSE does without asking:

| Level | Meaning |
| --- | --- |
| **L0 Draft** | PULSE only drafts. Nothing is prepared to go out. |
| **L1 Report only** | PULSE reports what it would do. Nothing goes out. |
| **L2 Assisted** | PULSE prepares each act and a person approves it before it goes out. |
| **L3 Unattended** | PULSE acts on its own inside the guardrails, the caps and the kill switch. |

A new account starts at **L2**, where a person approves each act. You set a
**level when no rule matches**, plus **rules by channel and kind of act**. A
level can only be lowered below what a function allows; it cannot be raised past
it. Only an administrator changes these settings.

- **Most acts a day**: a daily cap per channel and kind of act.
- **Spending cap**: a currency, a most per act and a most per day. With all three empty, PULSE spends nothing. Spending always waits for a person.

## Guardrail check

Paste a text, say whether it is a marketing message (not a reply someone asked
for), and **Check**. The brand and legal guardrails say what they would flag,
each with a reason and a fix: brand voice, a weakness not disclosed, a banned
phrase, a regulated claim, an outcome claim without evidence, a missing AI
disclosure, or a price in the text. Nothing is sent. Consent, caps and the level
are decided at send time.

## Audit trail

Every autonomous act of the period, and what the gate decided: allowed, blocked
(with the codes that blocked it) or approved by a person.

## Weekly owner report

**Build last week's report** writes a report with these sections: **What ran**,
**What was stopped**, **What worked**, **What is next**, **What is unsure** and
**Needs your approval**. A line that could not be measured says so; it is never
shown as zero.

The report has an **email draft**. It waits for you: only an administrator can
**Approve the draft** or **Dismiss** it. Approving sends nothing by itself; the
send goes through the same approval gate as any other outward act.

## See also

- **Drafts, approval and publishing**
- **Why it wasn't sent**
