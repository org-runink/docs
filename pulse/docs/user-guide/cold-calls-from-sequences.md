---
type: Guide
title: "Cold and follow-up calls from Leads"
description: "How the call step of an outreach sequence works: with AI calls on, PULSE drafts a call plan, you approve it on a card, and the AI places the call under the same guards as any AI call."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/cold-calls-from-sequences/"
---

# Cold and follow-up calls from Leads

An **outreach sequence** has a **call** step. With AI calls
switched on for your account, that step can become a real AI call: PULSE drafts
a **call plan**, you read it on an **approval card**, and the call is placed
only after you approve that exact plan. **AI calls are off until an
administrator turns them on** (Settings › Integrations › AI calls); with them
off, the call step stays a task for you, as before.

## The plan

When a call step falls due, PULSE drafts a plan for that call. The
approval card shows the plan for you to read. Every call opens with the AI statement ("This is an automated AI assistant from *your company*").

## Approving

The plan appears on the lead's card (Leads, History), with where each line
comes from. **Approve this plan and call** sends the plan you read: if it
changed in between, PULSE refuses. A sequence's "approve the rest" never covers a
call: **every call has its own plan and its own approval**, and an approval
lapses after a time set by your administrator. **Withdraw**
cancels the plan. The assistant can draft a plan too (*plan the call to
Dana*); it only drafts, and you approve on the card.

Approving does not force the call. PULSE still checks, unchanged, the lead's
consent, the allowed calling hours, your do-not-call list and your **daily
limit** of AI calls. If one refuses, the card says why and PULSE tries again until the
approval lapses.

No **national do-not-call registry** is connected in this release. **Settings › Integrations › AI calls** says "not connected, so numbers are not checked against it": PULSE never shows a number as clear of a list it did not read.

## What happens when the call ends

When the call ends, the lead gets one of these outcomes and a short summary.

| Outcome | What PULSE does |
| --- | --- |
| Interested, with a time the person agreed to | The lead moves to **Meeting proposed**, the sequence stops, a task to confirm the meeting is created at that time. **A proposed meeting is not a booked one** |
| Interested, no time | The lead moves to **Replied**, the sequence stops, a task to follow up |
| Not now | A task to try again in two weeks; the sequence goes on |
| Not interested | The sequence stops |
| Referral | The sequence stops, a task to follow the referral |
| Callback requested | A task at the time given |
| Wrong person | The sequence stops, a task to check the contact |
| Asked not to be called again | The number goes on the do-not-call list, the address on the suppression list, consent is revoked and the sequence stops |
| Voicemail, no answer, hung up | The sequence goes on; a task where useful |

For email, an
interested reply moves the lead to Replied, the meeting proposal you approve
moves it to **Meeting proposed** when it is sent, and only **Confirm the
meeting** (or moving the lead yourself) sets **Meeting booked**.

## Transcripts and recording

**No audio is recorded.** The transcript is stored encrypted with the call,
never written to the server log, and **erased after the retention period**
(7 days unless your administrator set another; at most 90). The outcome, the
answers and the summary stay on the lead. Nothing is played back.
