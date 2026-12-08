---
type: Guide
title: "Voice and calls"
description: "FACE can place a voice follow-up call or send a message about a board item, only under rules a person approved. Dictation on Ask uses the microphone."
tags: [face, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/user-guide/voice-and-calls/"
---

# Voice and calls

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE can contact the people responsible for an item on your boards (work orders, claims
and deductions). It does so only through **follow-ups**, flows you build and arm on
**Actionable Twins › Follow-ups**.

## What a follow-up can do

A follow-up starts from an event on a board item (created, status changed, overdue or
assigned) and runs steps. The steps that reach people are:

- **A voice call**: an AI voice follow-up call to the item's addressee, or to a contact you name.
- **A message**: sent to the contact on a channel they can receive.
- **Notify the assignee**, **update the order**, **wait**, **condition** and **create a task**.

## Rules that always apply

- **A person approves changes.** The assistant proposes changes to a follow-up in chat; they are stored as pending until a person approves or rejects them.
- **A follow-up runs by itself only once it is armed.** Arming is refused for a flow that cannot run, and changing what a flow runs disarms it.
- **A dry run sends nothing.** It shows what the follow-up would do for one board item.
- **Every call and message passes FACE's decision-authority policy.** If calls and messages are not set up on the instance, the step is refused and says so.
- **Only people on your contact list are reached.** A contact has to be on **Settings › Integrations › Contacts**, with the channel set up. Otherwise the run says nobody was reached.
- **Only a person approves or rejects a work order.** A follow-up can set it to draft or sent.

## Dictating a question

On **Ask**, the microphone button takes a spoken question and sends it when you stop
speaking.

## What is kept

Voice-call transcripts are stored on the server. Call audio is transcribed as it
arrives and then discarded, so nothing can be played back. SMS messages
are not recorded as threads.

**Status:** built; it needs a voice line configured for your organisation.
