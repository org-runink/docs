---
type: Concepts
title: "Plan drafting model card"
description: "Model card for the model-backed parts of training and meal plans."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 47
resource: "https://docs.runink.org/luna/user-guide/concepts-models-plan-drafting/"
---

# Plan drafting model card

Plan drafting is the model's part in building your training and meal plans; this card says what it does, reads and refuses.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.
- **Judging ladder**: the check every model-made proposal goes through before you see it: concur (shown), dissent (withheld) or unable to judge (shown as not verified).
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

## What it does

Plan drafting is the model's part in building your training and meal plans:
it proposes, you review, and you save.

- **Revises a training plan** when you ask for a change ("swap the deadlifts, my back is sore"), changing that one thing and keeping the rest.
- **Proposes the foods** for each meal of a meal plan, around your meal targets.
- **Rebuilds a plan from photos** of a programme sheet, read by a vision model.
- **Checks proposals** before you see them, through the **judging ladder**.
- **Checks them against your limits.** Training drafts and meal targets are checked against the limits you stated (an injury, an allergy), your body mass and your age. A movement that fails is left out and Luna says so; targets that fail are not offered. Each aspect then reviews the proposal. If any of them stops it, it is held back and you are told in fixed words; if they split, the decision goes to you. A reviewer that could not judge never counts as a yes.

A plan asked for in chat, or designed with **Design my plan**, does not use
the model: it is built by fixed rules from the exercise catalogue (see
**Four ways to get a plan**). The nutrition targets and the per-meal split are
also computed by fixed rules, not by the model.

## What it reads

- For a training revision: your current plan and your request.
- For meal foods: one meal's targets, your preferences (allergies, dislikes, diet) and your **pantry**.
- For a plan from photos: the photos you attach.

## What it produces

- A **draft training plan** of real exercises with real instructions.
- A **list of foods** for each meal, with portions sized to the meal.
- A **verdict** on each proposal: concur (shown), dissent (withheld, with the reason) or unable to judge (shown, marked "not verified").

The ladder also checks the other things the model proposes that you might act
on: meal-photo estimates, form reviews, nutrition-label reads, exercise-video
reviews, and document and animal photo reads. For photo reads the check usually
cannot see the image, so they commonly show as "not verified".

## Human oversight

- **Nothing is live until you save it.** Drafts and revisions come back unsaved; **Save as my plan** or **Save revision** makes a plan active.
- You can keep several plans and switch between them yourself.
- It can't change a saved plan, log a set or set a load by itself.
- A reply whose proposal was checked carries a **why** button that opens how it was checked. The record is in your own account and holds codes and counts only, never your words.

## Model

An open model, for revisions, food choices and the check.
**Rebuild my plan from photos** reads the photo with a separate vision model.

## Where it runs and data handling

On Runink-operated servers (Luna Plus, the paid plan, not on sale yet); plan revisions, meal foods and
photo plans are not available on the free tier. No third-party AI service is
called. Saved plans are encrypted and private to your account. See
[Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- Only real exercises; nothing invented.
- LUNA never derives a weight from your body mass, experience or goal. A load shows as a dash until you lift.
- A figure or date in the model's explanation that the request did not contain is removed. If most of the text goes, the explanation is withheld and the plan or meal stands without it.
- It won't plan training through pain, or meals at a dangerously low level. See [Safety model card](/luna/user-guide/concepts-models-safety).
- Extras from unlocked skills (such as a deload week or a conditioning finisher) appear only once you have unlocked them.

## Scope

- Foods are chosen meal by meal, and progress is shown as each meal is done.
- Limits you state ("no shoulder work for six weeks") are followed as limits, not treated as a diagnosis.
- When the check dissents on a revision, you get your unchanged plan back. When it dissents on meal foods, the foods are withheld and the targets stand.
- If your stated limits cannot be read, nothing is proposed.

## Illustrative example

Invented data.

> **You:** Make it three days instead of four.
> 
> **Luna:** Here's the revision: Monday, Wednesday and Friday, with Thursday's
> movements folded into the other days. Rest days are Tuesday, Thursday,
> Saturday and Sunday. Review it and tap **Save revision** to make it live.
