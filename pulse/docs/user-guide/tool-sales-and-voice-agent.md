---
type: Guide
title: "Sales and voice agent"
description: "AI tool card for the Sales and voice agent: the agent that writes cold-call scripts, speaks short replies on a phone call and flags leads at risk of going cold. AI calls are off by default."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/sales-and-voice-agent/"
---

# Sales and voice agent

The **Sales and voice agent** is the PULSE agent that supports calling and follow-up for leads.

**Status:** Built. Scripts and call plans are drafted for leads; AI calls are off by default and need an administrator to arm them, the account's switch, the lead's recorded consent and a person's approval.

## What it does

It is PULSE's sales development persona: it writes cold-call scripts, speaks
short replies on a live phone call, and flags leads at risk of going cold.

- Drafts a cold-call script for each lead that **Find Leads** prospects, grounded in what it found on that company's own website (**Leads**).
- On a phone call you place with **Call**, replies to what the person says, using the lead's cold-call script when one exists.
- Once a day, rates open leads as high, medium or low risk of stalling. For a high-risk lead, PULSE brings the lead's next step forward so it shows on **To do today** (**Churn watch**).

Cold emails and LinkedIn messages for leads are written by the
**channel content creator**.

## What it reads

- For a script: the lead's name, title, and company, and, for prospected leads, gaps found on the lead's website.
- For churn watch: the lead's name, company, stage, and notes (only leads in an open stage).
- Your diagnosis, to ground the pitch in your positioning.
- On a call: what the person says.

## What it produces

- A short script: an opener, a reason for calling, questions, and one next step.
- On a call: short natural spoken replies, read out by the platform's text-to-speech.
- For churn watch: a single risk rating per lead, judged from its stage and notes (not predicted from history).

## Human oversight

- **A person places or approves each call from a lead or an outreach sequence.** A call is placed from a lead's **Call** action, or by an outreach sequence only after a person approved that exact call plan. AI calls are off until an administrator arms them, and every call opens by saying it is an AI.
- **Automations are different.** An armed automation with a voice-call step places its calls with no person approving each one. It is off until an administrator arms automations, and the consent, calling-hours, do-not-call, attempt-cap and AI-disclosure checks below still apply to every call.
- **During a call, replies are spoken as they are generated.** No one approves each reply before it is heard, so review the lead's script before you call.
- Scripts are drafts saved on the lead.
- A high-risk rating only brings the lead's next step forward, unless you already set a date for it. It sends nothing; a person decides what to do.

## Telephony set-up

A call to a lead is an **AI call** over the Twilio voice
settings an administrator saves. Each call needs the lead's recorded consent for
that exact number, the allowed calling hours, a number
that is not on the do-not-call list (an unreadable list refuses the call), the
attempt cap, and it opens by saying it is an AI.

Outbound calling is also **off by default** at the deployment level and has to
be armed deliberately, and only an editor or above can place a call. The full
set-up is in
**Telephony and messaging**.

> **Warning:** Outbound cold calling is regulated. Consent, calling hours, do-not-call lists,
> and recording disclosure are the operator's responsibility.

## Model

The deployment's base model, shared with every other PULSE agent. No third-party AI
service is used. See **Sovereign inference**.

## Where it runs and data handling

On the deployment's own inference server, with speech-to-text and
text-to-speech on the platform's own speech services. No outside AI service is
used. The phone call itself travels through
the Twilio account set on the Messaging page.

## Guardrails

- **Lead with their problem, not the pitch.** One clear, low-friction next step. No hype, no fake urgency.
- **Short and human.** Spoken replies are brief, and objections get a brief acknowledgement, never an argument.
- **No placeholders.** It never says "[Name]" or "[company]"; if it does not know a detail, it talks around it.
- **Never passes as a person.** Requests to claim to be human, or to impersonate someone, are refused.
- Never invents customer results, prices, or statistics, and never takes payments or card details.
- On calls, each reply passes the shared guardrails.

## Scope

- It works from the lead record, the script, and the call so far.
- It speaks and drafts; follow-ups such as booking a meeting are yours. (Placing a call moves the lead to **Talking**; that is PULSE's board, not the agent's decision.)
- A risk rating is a judgement from the stage and notes, not a prediction model.
