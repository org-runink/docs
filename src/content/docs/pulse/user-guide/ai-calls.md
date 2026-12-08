---
type: Guide
title: "AI calls to leads"
description: "An AI call is a phone call to one lead in which an AI assistant talks to the lead for you. It follows the lead's drafted call script, works toward the goal you pick, and writes the."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/ai-calls/"
---

# AI calls to leads

An AI call is a phone call to one lead in which an AI assistant talks to
the lead for you. It follows the lead's drafted call script, works toward the
goal you pick, and writes the outcome, a short summary and the next step to
the lead when the call ends. It also creates a follow-up task.

> **Warning:** **Off by default.** AI calls stay off until an administrator arms three
> switches, and your account switches them on in **Settings › Integrations › AI
> calls**. No call is placed without a person: you tap **Call**, or you approve
> that call's plan in an outreach sequence. Every call opens by saying it is an
> AI.

Choose **Call** on a lead's card, or **AI call** on its call-script draft. A
call step in an **outreach sequence** or an
automation places the same call once a person has approved its plan.

## What the call says

1. A statement that it is an automated AI assistant from your company, first, in the call's language.
2. Who it is calling on behalf of, and a notice about the call.
3. The drafted script, then the conversation.

If the lead says **stop**, **do not call** (or the same in French, Spanish or
Portuguese), the assistant says goodbye, the number goes on your
do-not-call list, and the call is marked **Declined**.

## When PULSE refuses to call

PULSE checks every call and refuses, listing the reasons, for example when:

- an administrator has not armed AI calls (`PULSE_APPLY_ENABLED`, `PULSE_OUTBOUND_CALLS` and `PULSE_AI_CALLS`, see **Switches**);
- you are a viewer (AI calls need an editor or administrator);
- there is no record of the lead's **consent** to AI calls. Record how the lead agreed, where the evidence is, and when;
- the number is on the do-not-call list;
- it is outside the allowed calling hours for the lead;
- the lead has had too many AI calls recently, or a call to them is still in progress;
- an administrator paused all AI calls on this instance (**Pause all AI calls now**, below);
- an administrator has limited calls to a list of test numbers and this number is not on it;
- the lead has no drafted call script, Twilio has no caller number, or speech is not configured.

**Check** runs the same checks without calling.

## Pause all AI calls

In **Settings › Integrations › AI calls** an administrator can tap **Pause all AI calls now**. It stops every new AI call on the instance at once, with no restart. A call already in progress ends when someone hangs up. Only an administrator can pause or resume (**Resume AI calls**). If the pause setting cannot be read, no call is placed. The same card sets the calls per day, how long transcripts are kept, how long an approval lasts and the calling hours in the lead's local time (defaults: 5 calls a day, at most 20; transcripts kept 7 days, at most 90; an approval lasts 24 hours, at most 168; the server may set other limits), and says whether a national do-not-call registry is connected (when it is not, numbers are not checked against it) and that recording is off (no audio is kept).

## Outcomes

| Outcome | Follow-up task |
| --- | --- |
| Meeting requested | The next step the summary proposes |
| Connected | The next step the summary proposes |
| Voicemail | A call-back task. With **leave a short message**, the assistant leaves one after the beep, opening with the AI statement first |
| No answer | A task to try again |
| Declined | None: the number is on the do-not-call list |
| Failed | None |

Each call's detail has a **Call quality** section: for each turn, how long the first sound took after the other person stopped speaking, and the speech-to-text, model and voice times. A time that was not measured says **not measured**, never zero.

The transcript is stored encrypted with the call. Only editors and
administrators can read it. It is never written to the server log.

Calls that come from an outreach sequence are planned and approved first: see
**Cold and follow-up calls from Leads**.
