---
type: Concepts
title: "Keeper model card"
description: "The keeper shapes your day around the things that can't move and watches your streaks, so the habit you care about gets its slot."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 43
resource: "https://docs.runink.org/luna/user-guide/concepts-models-keeper/"
---

# Keeper model card

In Runink LUNA, the keeper helps you fit the day together. Tell it what is fixed, and it slots the flexible things around it with some
slack, then tells you which streak needs you today. It plans; you decide and you book. This card says what it reads,
what it produces and where it stops.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist); one Luna, one memory.
- **Free trial**: the first 14 days, with one training plan and one meal plan you can follow and change.
- **Luna Plus**: the subscription through Google Play that adds Runink's server model, photos, server speech and Luna's growth.

## What it does

- Fits flexible tasks around fixed appointments, with some slack.
- Tells you how your training, meal-plan and step streaks stand, and which one is at risk because today is not logged yet.
- Keeps in mind what you have told it before, such as a regular late shift.
- With the **Day Shape** skill, it gives a concrete day plan instead of a list (see [Levels, traits and skills](/luna/user-guide/guide-level-economy)).

## What it reads

- Your message and the conversation so far.
- What Luna remembers about you, and the limits, goals and preferences you asked it to keep.
- Your streak counts, when you ask about streaks or what not to skip: days in a row for each habit, and whether today is logged.

The keeper sees streak counts only. The values in your health journal, your body records, plans and inner context stay
with the aspects that need them.

## What it produces

A short, timed plan or a streak check-in, as text or read aloud. A day plan is yours to copy into your own calendar.

## Human oversight

- **You decide and you book.** Everything it proposes is advice.
- It works inside LUNA only, and says plainly that it has booked nothing. The reminders in LUNA are the gentle ones you switch on yourself under Profile.

## Model

Open-weights models that Runink runs on its own servers. No third-party AI API is used.

## Where it runs and data handling

On Luna Plus, this aspect answers from Runink's server model, on Runink's own servers. During the free trial, Luna
answers from the [on-device model](/luna/user-guide/concepts-models-on-device) on your phone, with shorter replies. No third-party AI
service is called. Your records are encrypted and private to your account. On Android, Luna's spoken replies come from Runink's own server voice;
any sentence the server cannot voice in time is said by the phone's own voice. See [Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- It advises; it does not act.
- It reasons only from what you say, what Luna remembers and your streak counts. With no streak data, it says so instead of guessing.
- The [Safety model card](/luna/user-guide/concepts-models-safety) rules apply to every chat turn.

## Illustrative example

Invented data.

> **You:** Tomorrow I've got the dentist at 10:30 and a team meeting at 14:00.
> Where do I fit groceries and two hours on the report?
>
> **Luna (keeper):** 08:00–10:00 the report. 10:30 dentist. 11:30–12:15
> groceries. 14:00 team meeting. I haven't booked any of it, so copy it into
> your calendar. Gentle reminders are under Profile if you want a nudge.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).