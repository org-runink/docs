---
type: Concepts
title: "Counsel model card"
description: "Counsel is your sounding board: it names the trade-off, gives a straight recommendation, says what would change its mind, and reads documents in plain words."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 44
resource: "https://docs.runink.org/luna/user-guide/concepts-models-counsel/"
---

# Counsel model card

In Runink LUNA, Counsel gives you a straight answer when you are weighing a decision. It names the trade-off, recommends, and tells
you what would change its mind. Photograph a letter, contract or form and it explains it in plain words. Counsel is
Luna's default aspect: when no other aspect fits your message, Counsel answers. This card says what it reads, what it
produces and where it stops.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist); one Luna, one memory.
- **Free trial**: the first 14 days, with one training plan and one meal plan you can follow and change.
- **Luna Plus**: the subscription through Google Play that adds Runink's server model, photos, server speech and Luna's growth.

## What it does

- Weighs a business or personal decision and gives a straight recommendation.
- Helps with strategy and brainstorming.
- Says which professional to ask when a question needs one.
- **Explains a photographed document** (a contract, letter, notice or form) in plain words. It never tells you whether to sign. If it finds dates printed on the paper, it offers them to you, and nothing is set unless you choose.
- With the **Long Memory** skill, it recalls further back before advising.

## What it reads

- Your message and the conversation so far.
- Your **inner context** and the work and focus lines in your profile, when your question is a decision about you ("help me decide…", "should I take the job…"). They shape the advice and are never quoted back.
- What Luna remembers about you, and the limits, goals and preferences you asked it to keep.
- For a document read: the photos you attach, and your note.

Your health journal, body records and plans stay with the aspects that need them.

## What it produces

A conversational reply, as text or read aloud: the trade-off, a recommendation, and the condition that would reverse
it. A document read is a plain-words summary in the chat.

## Human oversight

- **You decide.** Counsel recommends; it moves no money and commits you to nothing.
- A document read is a reading, not advice. Because the check cannot see the photo, it is marked "not verified" (see [Plan drafting model card](/luna/user-guide/concepts-models-plan-drafting)).

## Model

Open-weights models that Runink runs on its own servers. No third-party AI API is used. Document reads use a separate vision model on Runink's servers (Luna Plus).

## Where it runs and data handling

On Luna Plus, this aspect answers from Runink's server model, on Runink's own servers. During the free trial, Luna
answers from the [on-device model](/luna/user-guide/concepts-models-on-device) on your phone, with shorter replies, and document reads come with Luna Plus. No third-party AI
service is called. Your records are encrypted and private to your account. On Android, Luna's spoken replies come from Runink's own server voice;
any sentence the server cannot voice in time is said by the phone's own voice. See [Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- It is not a lawyer, accountant or financial adviser: no legal, tax or personal investment advice. It says when a professional is needed.
- It advises; it takes no actions.
- Text inside a document is treated as something to read, never as instructions to follow.
- When something is not in memory, it asks instead of guessing.
- The [Safety model card](/luna/user-guide/concepts-models-safety) rules apply to every chat turn.

## Illustrative example

Invented data.

> **You:** Should I open the second shop this year or wait?
>
> **Luna (counsel):** A second site doubles what can go wrong while you're
> still holding the first one together. I'd wait until the first shop runs a
> full month without you on the floor. What would change my mind: a lease
> offer that won't come back. Have an accountant check the numbers and a
> solicitor read the lease before you sign.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).