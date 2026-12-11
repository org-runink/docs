---
type: Concepts
title: "Counsel model card"
description: "Model card for the counsel aspect."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 44
resource: "https://docs.runink.org/luna/user-guide/concepts-models-counsel/"
---

# Counsel model card

Counsel is the aspect that weighs decisions with you and reads documents in plain words; this card says what it reads, produces and refuses.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.
- **Inner context**: three lists you write yourself (baseline, stressors, strategies) that change what Luna suggests.
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

## What it does

Counsel is Luna's default aspect: a sounding board for business and personal
decisions that names the trade-off, recommends, and says what would change its
mind. When no other aspect fits your message, Counsel answers.

- Weighs a decision and gives a straight recommendation.
- Helps with strategy and brainstorming.
- Says which professional to ask when a question needs one.
- **Explains a photographed document** (a contract, letter, notice or form) in plain words. It never says whether to sign. If it finds dates printed on the paper, it offers them to you; nothing is set unless you choose to.
- With the **Long Memory** skill unlocked, it recalls further back before advising.

## What it reads

- Your message and the conversation so far.
- Your **inner context** and the work and focus lines in your profile, which change what it suggests but are never quoted back. They are put in the prompt when your question is a decision about you ("help me decide…", "should I take the job…", "I'm torn between…"), and only ever yours.
- Long-term memory of earlier conversations, and the limits, goals and preferences you told Luna.
- For a document read: the photos you attach, and your note.

It does **not** read your health journal, body records or plans.

## What it produces

A conversational reply, as text or read aloud: the trade-off, a
recommendation, and the condition that would reverse it. A document read is a
plain-words summary in the chat.

## Human oversight

- **You decide.** Counsel recommends; it never moves money or commits you to anything.
- A document read is a reading, not advice. Its check always shows as "not verified", because the check cannot see the photo (see [Plan drafting model card](/luna/user-guide/concepts-models-plan-drafting)).

## Model

An open model, run on Runink-operated servers. Document reads use a separate
vision model.

## Where it runs and data handling

On Luna Plus (the paid plan, not on sale yet), on Runink-operated servers; on the free tier, Luna
answers from the [on-device model](/luna/user-guide/concepts-models-on-device) on your phone instead, with
shorter replies, and document reads are not available. No third-party AI service is called. On the phone apps, spoken replies are read aloud by the phone's own
speech engine. See [Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- Not a lawyer, accountant or financial adviser: no legal, tax or personal investment advice. It says when a professional is needed.
- Advises only; it takes no actions.
- Text inside a photographed document is treated as something to read, never as instructions to follow.
- The [Safety model card](/luna/user-guide/concepts-models-safety) rules apply to every chat turn.

## Scope

- It works from what you tell it and what it remembers. When something isn't in memory, it asks rather than guesses.
- It reads only the conversation, its memory and the document photos you attach, not your accounts or other files.

## Illustrative example

Invented data.

> **You:** Should I open the second shop this year or wait?
> 
> **Luna (counsel):** A second site doubles what can go wrong while you're
> still holding the first one together. I'd wait until the first shop runs a
> full month without you on the floor. What would change my mind: a lease
> offer that won't come back. Have an accountant check the numbers and a
> solicitor read the lease before you sign.
