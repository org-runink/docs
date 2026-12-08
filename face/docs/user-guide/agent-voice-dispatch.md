---
type: Concepts
title: "Voice dispatch"
description: "Agent: the voice dispatcher (voice), behind the phone line and the calling screen. The FACE app's navigation has no calling page today: the calling screen is not one of its routes."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/voice-dispatch/"
---

# Voice dispatch

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Agent:** the voice dispatcher (`voice`), behind the phone line and the
calling screen. The FACE app's navigation has no calling page
today: the calling screen is not one of its routes.

## What it does

It lets a driver ask out loud where the next stop is, what the customer asked for or
which door to use, and hear a short answer, with the call written to the log. Its jobs:

- **Answer the driver.** Replies in a few spoken sentences from the dispatch record.
- **Log what was said.** Picks out the events a driver reports, such as speeding, a tyre-pressure warning, a long idle or an engine vibration, and writes them to the log.
- **Alert a person.** Raises anything urgent, such as a driver in distress, to a dispatcher.

## What it reads

The transcript of what the driver said, the vehicle's position, the stop list and
customer notes on the dispatch record, and the rules
**Rules Recon** found in your data. Its only tool is a read-only
query.

## What it produces

- A short spoken reply, synthesised as speech.
- Safety notifications and routing updates for a dispatcher.
- The telematics events the driver reported, for a dispatcher. The call itself is logged turn by turn.

## Human oversight

- A dispatcher acts on every alert and every routing change.
- A call never changes routes or stops in your transport system.

## Model

- Reasoning: the general reasoning tier.
- Speech recognition and speech synthesis run on services inside the deployment.

## Where it runs and data handling

On the deployment's own model plane: Runink's shared machines on a Trial, your
own cloud on Cloud and your own servers on On-premises. No outside AI service is called on any
plan. A phone call is carried by your telephony
provider, which carries the audio. On a call, the audio is transcribed as it
arrives and then discarded, and the transcript is kept with the session. A caller's
words are never written to the process log.

## Guardrails

- The phone line is the one path a person can reach without an account, so every utterance is screened before any model is called. A refusal is spoken to the caller. See [AI safety](/face/admin-guide/sec-ai-safety).
- Distances are labelled as straight-line estimates.

## How to read its results

- For a driver in distress it alerts a person. It gives no legal or medical advice.
- A transcript can mishear. Events it logs from speech are what the driver said, not vehicle telemetry.
