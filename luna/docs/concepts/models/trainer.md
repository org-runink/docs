---
type: Concepts
title: "Trainer"
description: "Model card for the trainer aspect."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/luna/docs/concepts/models/trainer/"
---

# Trainer

Model card for the trainer aspect.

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
**Training coaching**).

## Human oversight

- **You save the plan.** Nothing it suggests becomes your plan until you save it.
- **You log the sets.** Loads enter the system only when you mark a set done.
- Training drafts are checked against the limits you stated, such as an injury. A movement that fails is left out and Luna says so.
- It can't book, schedule or change anything outside LUNA.

## Model

An open model, run on Runink-operated servers.
Form review, exercise-video review and rebuilding a plan from photos use a separate vision model.
They are described in
**Training coaching**.

## Where it runs and data handling

On the paid plan (coming), on Runink-operated servers; on the free tier, Luna
answers from the **on-device model** on your phone instead, with
shorter replies. No third-party AI service is called. Your training data is encrypted and private to your account. On the
phone apps, spoken replies are read aloud by the phone's own speech engine. See
**Privacy and data**.

## Guardrails

- Not a doctor or physio. If you report pain, numbness or a suspected injury, it tells you to stop and see a professional **before** any programming.
- It won't plan training through pain or an injury. It offers to train around it once you know what it is.
- It won't write dosing or cycle protocols for performance-enhancing drugs, and points you to a doctor who knows your bloodwork. The topic itself can still be discussed.
- It trusts your logged history and never invents a workout you didn't report.

See **Safety** for the full list.

## Scope

- It doesn't diagnose or rehab an injury. A limit you state is treated as a limit, not a diagnosis.
- When a reading is missing, it says so rather than guessing.
- Plan proposals are checked by the **judging ladder**. Free chat replies stream as they are written, so they are not judged by the ladder.
- With the **Periodization** and **Conditioning** skills unlocked, plans gain week-by-week progression with a deload week, and training days end with a conditioning finisher (see **Levels, traits and skills**).
- Its limits are written into the prompt. They are guidance, not medical safeguards; the checks listed above are fixed rules on top of them.

## Illustrative example

Invented data.

> **You:** How did my training go this week?
> 
> **Luna (trainer):** Three sessions: Monday, Wednesday and Saturday. Your
> plan has four training days, so you're one short. Your streak is at three
> days and today isn't logged yet, so a short session keeps it alive.
