---
type: Concepts
title: "Trainer model card"
description: "The trainer coaches you from what you actually lifted: today's session, sets, load, form and recovery, with every number taken from your own log."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 41
resource: "https://docs.runink.org/luna/user-guide/concepts-models-trainer/"
---

# Trainer model card

In Runink LUNA, the trainer turns your log into a coach who knows your week. Ask what today's session is, whether a streak is at risk,
or how to set up a lift, and the answer comes from the sets you logged and the plan you saved, never from a guess.
This card says what the trainer reads, what it produces and where it stops.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist); one Luna, one memory.
- **Free trial**: the first 14 days, with one training plan and one meal plan you can follow and change.
- **Luna Plus**: the subscription through Google Play that adds Runink's server model, photos, server speech and Luna's growth.

## What it does

- Reads back your week against your plan, and tells you when a streak is at risk.
- Tells you what today's session is, or that today is a rest day.
- Gives specific advice on sets, load, tempo, form and recovery.
- Talks through changes to your plan. The change itself is made by [plan drafting](/luna/user-guide/concepts-models-plan-drafting) and goes live only when you save it.
- With the **Periodization** and **Conditioning** skills, plans gain week-by-week progression with a deload week, and training days end with a conditioning finisher (see [Levels, traits and skills](/luna/user-guide/guide-level-economy)).

## What it reads

- Your message and the conversation so far.
- Your health journal and training plans, including logged sets and steps.
- Your **inner context** (your own baseline, stressors and strategies) and the work, focus and routine lines in your profile. They shape what it suggests and are never quoted back.
- What Luna remembers about you, including limits you asked it to keep, such as an injury.

The trainer and the nutritionist are the only aspects that see your health journal.

## What it produces

A conversational reply, as text or read aloud. Numbers it quotes (sets per body part, streaks, loads you lifted) come
from your records. In server chat, a sentence that states a figure about your own record and does not match it is
corrected or replaced. Plans use real exercises from a catalogue of 868 movements, with real instructions, and LUNA
never derives a weight you have not lifted (see [Training plans](/luna/user-guide/guide-training)).

## Human oversight

- **You save the plan.** Nothing it suggests becomes your plan until you save it.
- **You log the sets.** A load enters your record only when you mark a set done.
- Training drafts are checked against the limits you stated. A movement that fails is left out, and Luna says so (see [How Luna checks a proposal](/luna/user-guide/concepts-conscience)).
- It acts only inside LUNA: it books, schedules and changes nothing elsewhere.

## Model

Open-weights models that Runink runs on its own servers. No third-party AI API is used. Form review, exercise-video review and rebuilding a plan from photos use a separate vision model, also
on Runink's servers (Luna Plus).

## Where it runs and data handling

On Luna Plus, this aspect answers from Runink's server model, on Runink's own servers. During the free trial, Luna
answers from the [on-device model](/luna/user-guide/concepts-models-on-device) on your phone, with shorter replies. No third-party AI
service is called. Your records are encrypted and private to your account. On Android, Luna's spoken replies come from Runink's own server voice;
any sentence the server cannot voice in time is said by the phone's own voice. See [Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- It is a coach, not a doctor or physio. If you report pain, numbness or a suspected injury, it tells you to stop and see a professional **before** any programming.
- It does not plan training through pain or an injury. It offers to train around it once you know what it is.
- It does not write dosing or cycle protocols for performance-enhancing drugs, and points you to a doctor who knows your bloodwork. The topic itself can still be discussed.
- It trusts your logged history and never invents a workout you did not report. When a reading is missing, it says so.

See the [Safety model card](/luna/user-guide/concepts-models-safety) for the full list.

## Illustrative example

Invented data.

> **You:** How did my training go this week?
>
> **Luna (trainer):** Three sessions: Monday, Wednesday and Saturday. Your
> plan has four training days, so you're one short. Your streak is at three
> days and today isn't logged yet, so a short session keeps it alive.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).