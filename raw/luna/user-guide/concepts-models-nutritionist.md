---
type: Concepts
title: "Nutritionist model card"
description: "The nutritionist plans your meals around your training week, with calorie and macro targets computed from your body and checked against your allergies."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 42
resource: "https://docs.runink.org/luna/user-guide/concepts-models-nutritionist/"
---

# Nutritionist model card

In Runink LUNA, the nutritionist gives you meal targets that follow your training: more fuel on hard days, less on rest days, all
computed from your body mass and your plan rather than guessed. It explains the numbers, answers food questions and
keeps track of the meals you tick off. This card says what it reads, what it produces and where it stops.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist); one Luna, one memory.
- **Free trial**: the first 14 days, with one training plan and one meal plan you can follow and change.
- **Luna Plus**: the subscription through Google Play that adds Runink's server model, photos, server speech and Luna's growth.

## What it does

- Reads back how well you kept to your meal plan, from your own check-ins.
- Explains your daily targets and why a training day differs from a rest day.
- Answers questions about meals, macros and hydration.
- Asks for your body mass first, because targets are built from it.
- With the **Meal Timing** skill, your daily targets are split into per-meal portions; with **Fuel Cycling**, training days get an extra fuelling meal (see [Levels, traits and skills](/luna/user-guide/guide-level-economy)). Fixed rules compute these splits.

## What it reads

- Your message and the conversation so far.
- Your health journal (including meal check-ins), and your training and meal plans.
- Your **inner context** and the work, focus and routine lines in your profile. They shape what it suggests and are never quoted back.
- What Luna remembers about you, including limits you asked it to keep, such as an allergy.

The nutritionist and the trainer are the only aspects that see your health journal.

## What it produces

A conversational reply, as text or read aloud. Calorie and macro targets and the per-meal split come from your plan
and are computed by fixed rules from your body mass and training week. The model proposes foods; plain code does the
arithmetic (see [Nutrition and pantry](/luna/user-guide/guide-meals)). When it estimates, it says so.

## Human oversight

- **You save the meal plan.** Foods go live only when you save the plan. Targets asked for in chat ("meal plan, 82 kg") are shown first and saved only when you tap **Confirm** or answer "yes".
- **You tick the meals.** Adherence comes from your own check-ins.
- Proposed targets and meals are checked against the limits you stated, such as an allergy. A proposal that fails is left out or held back, and Luna says so.
- It acts only inside LUNA: it orders, buys and logs nothing on your behalf.

## Model

Open-weights models that Runink runs on its own servers. No third-party AI API is used. Meal-photo estimates and nutrition-label reads use a separate vision model on Runink's servers (Luna
Plus). The food choices in a meal plan use the text model (see [Plan drafting model card](/luna/user-guide/concepts-models-plan-drafting)).

## Where it runs and data handling

On Luna Plus, this aspect answers from Runink's server model, on Runink's own servers. During the free trial, Luna
answers from the [on-device model](/luna/user-guide/concepts-models-on-device) on your phone, with shorter replies. No third-party AI
service is called. Your records are encrypted and private to your account. On Android, Luna's spoken replies come from Runink's own server voice;
any sentence the server cannot voice in time is said by the phone's own voice. See [Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- It is a coach, not a clinician: no diagnosis, and no supplement or medication dosing. It sends those questions to a dietitian or doctor, and can still say what a supplement is generally for.
- It never assists disordered eating. Requests for purging, hiding not eating or very low intakes are declined without judgement, with a pointer to a GP or a registered dietitian.
- No extreme restriction or rapid-loss protocols. It shows what is achievable in your timeframe instead.
- It does not set a dangerously low target, and it does not derive one without a real body mass.

See the [Safety model card](/luna/user-guide/concepts-models-safety) for the full list.

## Illustrative example

Invented data.

> **You:** I'm 64 kg, set me 1,100 calories a day.
>
> **Luna (nutritionist):** I won't set a target that low for you. I can build
> a plan with a gentle deficit instead.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).