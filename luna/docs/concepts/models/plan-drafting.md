---
type: Concepts
title: "Plan drafting model card"
description: "Plan drafting turns a plain request into a training or meal plan you can review: real catalogue movements, computed targets, checked against your limits, live only when you save."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 47
resource: "https://docs.runink.org/luna/user-guide/concepts-models-plan-drafting/"
---

# Plan drafting model card

Plan drafting is how a sentence becomes a plan in Runink LUNA. Say "make Wednesday shorter" or "swap the deadlifts, my back is sore",
and Luna changes that one thing and keeps the rest. Photograph a coach's sheet and Luna rebuilds it as your plan.
Every draft uses real movements, is checked against your limits, and goes live only when you save it. This card says
what the model does, what it reads and where it stops.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist); one Luna, one memory.
- **Free trial**: the first 14 days, with one training plan and one meal plan you can follow and change.
- **Luna Plus**: the subscription through Google Play that adds Runink's server model, photos, server speech and Luna's growth.

## What it does

- **Builds your first plans.** During the free trial you draft one training plan and one meal plan, and you can follow and change both. A new plan of the same kind replaces the one you keep. With Luna Plus you keep as many as you like and switch between them.
- **Revises a training plan** when you ask for a change, keeping the rest (Luna Plus).
- **Proposes the foods** for each meal of a meal plan, around your meal targets.
- **Rebuilds a plan from photos** of a programme sheet, a whiteboard or a screenshot, read by a vision model. Every movement is matched against the catalogue; what cannot be matched is dropped and reported, never invented (Luna Plus).
- **Checks every proposal** before you see it, against the limits you stated (an injury, an allergy), your body mass and your age, and through the review of Luna's aspects. A movement that fails is left out and Luna says so; targets that fail are not offered (see [How Luna checks a proposal](/luna/user-guide/concepts-conscience)).

A plan asked for in chat, or designed with **Design my plan**, is built by fixed rules from the catalogue of 868
movements. Nutrition targets and the per-meal split are computed by fixed rules too. The model proposes; plain code
does the arithmetic.

## What it reads

- For a training revision: your current plan and your request.
- For meal foods: one meal's targets, your preferences (allergies, dislikes, diet) and your **pantry**.
- For a plan from photos: the photos you attach.

## What it produces

- A **draft training plan** of real exercises with real instructions.
- A **list of foods** for each meal, with portions sized to the meal.
- A **verdict** on each proposal: agreed (shown), withheld (with the reason) or "not verified" (shown with that label).

The same check covers the other model proposals you might act on: meal-photo estimates, form reviews, nutrition-label
reads, exercise-video reviews, and document and animal photo reads. The check usually cannot see the image, so photo
reads commonly show as "not verified".

## Human oversight

- **Nothing is live until you save it.** Drafts and revisions come back unsaved; **Save as my plan** or **Save revision** makes a plan active.
- It changes no saved plan, logs no set and sets no load by itself.
- A reply whose proposal was checked carries a **Why** link that opens how it was checked.

## Model

Open-weights models that Runink runs on its own servers with llama.cpp. No third-party AI API is used. **Rebuild my plan from photos** reads the photo with a separate vision model on Runink's servers.

## Where it runs and data handling

On Runink's own servers. Saved plans are encrypted and private to your account. See
[Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- Only real exercises; nothing invented.
- LUNA never derives a weight from your body mass, experience or goal. A load shows as a dash until you lift.
- A figure or date in the model's explanation that your request did not contain is removed. If most of the text goes, the explanation is withheld and the plan or meal stands without it.
- It does not plan training through pain, or meals at a dangerously low level. See the [Safety model card](/luna/user-guide/concepts-models-safety).
- Limits you state ("no shoulder work for six weeks") are followed as limits, not treated as a diagnosis.
- When the check withholds a revision, you get your unchanged plan back. When it withholds meal foods, the targets stand.
- If your stated limits cannot be read, nothing is proposed.

## Illustrative example

Invented data.

> **You:** Make it three days instead of four.
>
> **Luna:** Here's the revision: Monday, Wednesday and Friday, with Thursday's
> movements folded into the other days. Rest days are Tuesday, Thursday,
> Saturday and Sunday. Review it and tap **Save revision** to make it live.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).
