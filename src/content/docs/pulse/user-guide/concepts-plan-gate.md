---
type: Concepts
title: "The plan gate"
description: "The plan gate reviews before anything is kept. Before PULSE keeps a proposal, PULSE's reviewer checks it. The app calls it 'PULSE's reviewer'; these docs call it the plan gate."
tags: [pulse, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 5
resource: "https://docs.runink.org/pulse/docs/concepts/plan-gate/"
---

# The plan gate

**The plan gate reviews before anything is kept.** Before PULSE keeps a
proposal, PULSE's reviewer checks it. The app calls it "PULSE's reviewer";
these docs call it the plan gate.

## What the verdict does

| Verdict | In the app | Effect |
| --- | --- | --- |
| **Agreed** | "The reviewer agreed with it." | Kept. |
| **Could not judge** | "The reviewer could not check it, so it is not approved by the reviewer." | Kept, and marked. It is never shown as agreement. |
| **Disagreed** | Withheld / held back, with the reason | Not kept. It is listed as withheld, never shown as a proposal. |
| **Switched off** | "The reviewer is switched off on this server." | Kept without review, and marked. |

"Could not judge" covers every case where no verdict was reached.

## Where you meet it

- **Your check-up**: the plan in the diagnosis, and the **New groups of customers to try** (withheld ones are not shown).
- **Content ideas**: ideas that do not pass are listed as held back, with the reason.
- **Studio drafts** written by a skill: the verdict is shown under **What PULSE checked**.
- **Campaign plans**: "PULSE's reviewer checked this plan against your audit", or why it could not.
- **Site fixes**: a pull request the reviewer does not agree with says **Withheld by the plan gate**, and nothing is opened.
- **Autopilot replies**: a reply goes out by itself only when PULSE's safety rules and the reviewer both agree; otherwise it waits for you.
- **Automations** the assistant proposes and **AI calls**.

The plan gate is one check among several. Skills also run their own checks (see **The checks**). One of them reads the draft against the facts you gave it, and never shows a draft that states figures, dates or names that are not in them. None of them publishes anything: that still needs your approval and the publishing switches.

## For administrators

The gate is on by default. `PULSE_JUDGEMENT=off` turns it off: proposals then
pass unjudged and the app says the reviewer is switched off. In the API, judged messages carry a `judgement`
field and responses a `judgements` set listing every verdict, kept or withheld
(`accepted=false`). See **Common types** and
**Configuration**.
