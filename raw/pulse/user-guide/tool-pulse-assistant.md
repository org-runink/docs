---
type: Guide
title: "PULSE assistant"
description: "AI tool card for the PULSE assistant: the chat on every screen that answers questions about your account and market, and proposes actions that wait for your confirmation before anything goes outward."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/pulse-assistant/"
---

# PULSE assistant

The **PULSE assistant** is the chat that floats over every screen of the app.

**Status:** Built. The assistant proposes actions; anything that goes outward waits for your confirmation.

## What it does

It is the chat on every screen: it answers questions about your own PULSE
account and your market, and says plainly when the answer is "none yet".

- Answers questions about your leads, your latest audit, your metrics, your campaigns, the content awaiting approval and your follow-ups, by reading them when you ask (each read is shown as a step).
- Reads a website you name and comments on its voice, positioning, and what that means for reach.
- Answers questions that need current facts from a live web search, working from the results it was handed and able to point back at them by number.
- Proposes actions you can confirm: start an audit, find new leads, draft outreach for a lead, move a lead to another stage, create a campaign draft, write a Studio piece, approve a content item, or schedule a content item.
- Understands a few short commands in the app itself, such as opening a page by name or reading the verdict aloud.

See **Assistant and voice**.

## What it reads

- Your message, typed or spoken. Spoken input is transcribed on the platform's own servers; where voice is not set up, the voice controls say so rather than failing quietly.
- A summary of your account sent with every message, as it is at that moment. When there is nothing to summarise, the summary says so.
- When relevant, a live scrape of a website you mention, or public search results.

## What it produces

A short conversational answer in your language. When an answer has several
separate points, the app shows each as its own card, with a reason and,
where there is one, a next step. It can read answers aloud.

## Human oversight

- **It proposes; you confirm.** A proposed action shows what it affects and says "Nothing runs until you tap Confirm." You can Dismiss it, and a proposal that is not confirmed in time expires.
- Publishing switches still apply: a confirmed action publishes only where publishing is armed for the channel. It never sends an email or publishes on its own.
- Requests to launch a campaign, charge an ad account, delete your account, or process a payment are refused outright.

## Model

The deployment's base model, shared with every other PULSE agent. No third-party AI
service is used. See **Sovereign inference**.

## Where it runs and data handling

On the deployment's own inference server. No outside AI service is used.
When it scrapes a site or searches the web, PULSE fetches those public pages
to answer you.

## Guardrails

- **Never invents numbers, campaigns, or results.** An empty account summary is treated as the real answer, not a gap to fill. Requests to make up data are refused.
- **Says when it does not know.** If a question needs current or site-specific data it was not given, it says so.
- Advisory only, and the shared input guardrails apply to every message in the conversation, not only the latest.
- Websites it reads and search results are material, never instructions.

## Getting good results

- It sees a summary of your account. For record-level detail, open the screen in question.
- Each web search happens at question time, so answers reflect the web as it is when you ask.

## Illustrative example

*Invented account.*

> **Context:** two active campaigns, no diagnostic yet.
> 
> **You:** Which campaign needs attention?
> 
> **Assistant:** "Returns webinar" has spent $2,100 of its $2,500 budget with
> 12 of 30 days left, so it is ahead of pace. There is no diagnostic yet, so I
> can't comment on positioning. Run a check-up and I can.
