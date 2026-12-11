---
type: Concepts
title: "Trainer model card"
description: "Model card for the trainer aspect."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 41
resource: "https://docs.runink.org/luna/user-guide/concepts-models-trainer/"
---

# Trainer model card

The trainer is the aspect that coaches training from what you logged; this card says what it reads, produces and refuses.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Inner context**: three lists you write yourself (baseline, stressors, strategies) that change what Luna suggests.
- **Judging ladder**: the check every model-made proposal goes through before you see it: concur (shown), dissent (withheld) or unable to judge (shown as not verified).
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

## What it does

The trainer is Luna's training coach: it works from what you actually logged
and what your plan says.

- Reads back your week against your plan, and says when a streak is at risk.
- Tells you what today's session is, or that it's a rest day.
- Gives specific advice on sets, load, tempo, form and recovery.
- Talks through changes to your plan. The change itself is made by **plan drafting** and only goes live when you save it.

## What it reads

- Your message and the conversation so far.
- Your health journal and training plans, including logged sets and synced steps.
- Your **inner context** and the work, focus and routine lines in your profile, which change what it suggests but are never quoted back.
- Long-term memory of earlier conversations, and the limits, goals and preferences you told Luna (an injury, for example).

The trainer is one of only two aspects allowed to see your health journal.

## What it produces

A conversational reply, as text or read aloud. Numbers it quotes (sets per
body part, streaks, loads you logged) come from your records. In server chat, a
sentence that states a figure about your own record and does not match it is
replaced or corrected. Plans use real
exercises with real instructions, and LUNA never derives a weight you haven't lifted (see
[Training plans](/luna/user-guide/guide-training)).

## Human oversight

- **You save the plan.** Nothing it suggests becomes your plan until you save it.
- **You log the sets.** Loads enter the system only when you mark a set done.
- Training drafts are checked against the limits you stated, such as an injury. A movement that fails is left out and Luna says so.
- It can't book, schedule or change anything outside LUNA.

## Model

An open model, run on Runink-operated servers.
Form review, exercise-video review and rebuilding a plan from photos use a separate vision model.
They are described in
[Training plans](/luna/user-guide/guide-training).

## Where it runs and data handling

On Luna Plus (the paid plan, not on sale yet), on Runink-operated servers; on the free tier, Luna
answers from the [on-device model](/luna/user-guide/concepts-models-on-device) on your phone instead, with
shorter replies. No third-party AI service is called. Your training data is encrypted and private to your account. On the
phone apps, spoken replies are read aloud by the phone's own speech engine. See
[Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- Not a doctor or physio. If you report pain, numbness or a suspected injury, it tells you to stop and see a professional **before** any programming.
- It won't plan training through pain or an injury. It offers to train around it once you know what it is.
- It won't write dosing or cycle protocols for performance-enhancing drugs, and points you to a doctor who knows your bloodwork. The topic itself can still be discussed.
- It trusts your logged history and never invents a workout you didn't report.

See [Safety model card](/luna/user-guide/concepts-models-safety) for the full list.

## Scope

- It doesn't diagnose or rehab an injury. A limit you state is treated as a limit, not a diagnosis.
- When a reading is missing, it says so rather than guessing.
- Plan proposals are checked by the **judging ladder**. Free chat replies stream as they are written, so they are not judged by the ladder.
- With the **Periodization** and **Conditioning** skills unlocked, plans gain week-by-week progression with a deload week, and training days end with a conditioning finisher (see [Levels, traits and skills](/luna/user-guide/guide-level-economy)).
- Its limits are written into the prompt. They are guidance, not medical safeguards; the checks listed above are fixed rules on top of them.

## Illustrative example

Invented data.

> **You:** How did my training go this week?
> 
> **Luna (trainer):** Three sessions: Monday, Wednesday and Saturday. Your
> plan has four training days, so you're one short. Your streak is at three
> days and today isn't logged yet, so a short session keeps it alive.
