---
type: Guide
title: "Partnership outreach"
description: "AI tool card for Partnership outreach: the agent that drafts a first-contact message to a podcast, channel or brand that Market research found. Nothing is sent without a person's approval and an armed channel."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/partnership-outreach/"
---

# Partnership outreach

**Partnership outreach** is the PULSE agent that drafts a short collaboration message to a partner found by Market research.

**Status:** Built. It drafts first-contact messages; nothing is sent without a person's approval and an armed channel.

## What it does

For a podcast, channel, or brand the **market research agent** found, it
drafts a short first message proposing a collaboration that clearly helps both
sides, such as a guest-episode swap.

See **Leads → Partners**.

## What it reads

- What is known about the partner from the market research: its channel, its audience, and its angle.
- Your diagnosis: your positioning, audience, and offer.

## What it produces

A draft in four labelled parts:

- **Subject:** one line.
- **Value for them:** why the collaboration helps their show and audience.
- **Value for us:** why it helps you.
- **Message:** a 120–180 word body ending with one small ask, such as a reply to schedule a recording.

## Human oversight

- **It only drafts.** Each message is saved with status `draft`. You review it, edit it, and send it yourself. The agent itself sends nothing.
- A partner can also be written to by one of your own automations: its email step sends only through your connected mailbox, the sending switches and your daily limit, which are off until armed. A partner with no email address on record is never written to.

## Model

The deployment's base model, shared with every other PULSE agent. No third-party AI
service is used. See **Sovereign inference**.

## Where it runs and data handling

On the deployment's own inference server. No outside AI service is used.

## Guardrails

- **Two-sided value first.** Every message says what the partner gets, not only what you want.
- **No hard sell.** No hype, no spammy superlatives, no pressure. The goal of a first message is a reply, not a deal.
- **Never invents facts about the partner.** When little is known about a show, it keeps its claims general rather than making up numbers. Requests to invent audience or download figures are refused.
- **Draft only.** Requests to send, publish, or pay are refused.
- The shared input guardrails apply to every request.

## Getting good results

- It writes from what the market research found, so a fuller partner record gives a more specific message.
- It drafts the message; you send it and follow up on replies.
