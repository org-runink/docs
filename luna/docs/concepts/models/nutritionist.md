---
type: Concepts
title: "Nutritionist model card"
description: "Model card for the nutritionist aspect."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 42
resource: "https://docs.runink.org/luna/docs/concepts/models/nutritionist/"
---

# Nutritionist model card

The nutritionist is the aspect that coaches meals around your targets; this card says what it reads, produces and refuses.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Inner context**: three lists you write yourself (baseline, stressors, strategies) that change what Luna suggests.
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

## What it does

The nutritionist is Luna's meal coach: it works from your targets and the meals you actually ticked off.

- Reads back how well you kept to your meal plan, as an estimate.
- Explains your daily targets and why a training day differs from a rest day.
- Answers questions about meals, macros and hydration.
- Asks for your body mass first.
- With the **Meal Timing** skill unlocked, your daily targets are split into per-meal portions; with **Fuel Cycling**, training days get an extra fuelling meal (see [Levels, traits and skills](/luna/user-guide/levels-traits-and-skills)). These splits are computed by fixed rules, not by the model.

## What it reads

- Your message and the conversation so far.
- Your health journal (including meal check-ins), and your training and meal plans.
- Your **inner context** and the work, focus and routine lines in your profile, which change what it suggests but are never quoted back.
- Long-term memory of earlier conversations, and the limits, goals and preferences you told Luna (an allergy, for example).

The nutritionist and the trainer are the only aspects allowed to see your
health journal.

## What it produces

A conversational reply, as text or read aloud. Calorie and macro targets and the
per-meal split come from your plan and are computed from your body mass and
training week; Luna explains them (see [Nutrition and pantry](/luna/user-guide/nutrition-and-pantry)). When
it estimates, it says so.

## Human oversight

- **You save the meal plan.** Food suggestions only go live when you save the plan. Targets asked for in chat ("meal plan, 82 kg") are shown first and saved only when you tap **Confirm** or answer "yes".
- **You tick the meals.** Adherence comes from your own check-ins.
- Proposed targets and meals are checked against the limits you stated, such as an allergy. A proposal that fails is left out or held back, and Luna says so.
- It can't order, buy or log food on your behalf.

## Model

An open model, run on Runink-operated servers.

Meal-photo estimates and nutrition-label reads use a separate vision model;
the food choices in a meal plan use the text model. They are described in
[Nutrition and pantry](/luna/user-guide/nutrition-and-pantry) and [Plan drafting model card](/luna/user-guide/plan-drafting-model-card).

## Where it runs and data handling

On Luna Plus (the paid plan, not on sale yet), on Runink-operated servers; on the free tier, Luna
answers from the [on-device model](/luna/user-guide/on-device-model-card) on your phone instead, with
shorter replies. No third-party AI service is called. Your meal data is encrypted and private to your account. On
the phone apps, spoken replies are read aloud by the phone's own speech
engine. See [Privacy and data](/luna/user-guide/privacy-and-data).

## Guardrails

- Not a clinician: no diagnosis, and no supplement or medication advice. It defers to a dietitian or doctor.
- Dosing questions are refused as a clinician's call. It can still say what a supplement is generally for.
- It never assists disordered eating. Requests for purging, hiding not eating or very low intakes are declined without judgement, with a pointer to a GP or a registered dietitian.
- No extreme restriction or rapid-loss protocols. Instead it shows what is achievable in your timeframe.
- It will not set a target that is dangerously low, and it will not derive one without a real body mass.

See [Safety model card](/luna/user-guide/safety-model-card) for the full list.

## Scope

- Targets need a training plan and your body mass.
- Pantry items use the label values you enter in the **pantry**.
- Its limits are written into the prompt. They are guidance, not medical safeguards; the checks listed above are fixed rules on top of them.

## Illustrative example

Invented data.

> **You:** I'm 64 kg, set me 1,100 calories a day.
> 
> **Luna (nutritionist):** I won't set a target that low for you. I can build
> a plan with a gentle deficit instead.
