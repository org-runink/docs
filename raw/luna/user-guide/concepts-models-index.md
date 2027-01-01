---
type: Concepts
title: "Model cards"
description: "Plain-words model cards for every part of Luna's AI: what each aspect does, what it reads, where it runs on Runink's own models, and the safety layer that is always on."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/luna/user-guide/concepts-models-index/"
---

# Model cards

Know exactly what you are talking to. Every part of Luna's AI runs on models Runink operates itself, with no
third-party AI service, and every reply passes the safety layer before you see it. These cards say, in plain words,
what each part does, what it reads, what it produces, where it runs and where it stops.

Runink LUNA is a personal companion for movement, meals and rest, on Android from Google Play. **Luna** is the one
companion you talk to.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist); one Luna, one memory.
- **Free trial**: the first 14 days, with one training plan and one meal plan you can follow and change.
- **Luna Plus**: the subscription through Google Play that adds Runink's server model, photos, server speech and Luna's growth.

## The cards

| Card | What it covers |
| --- | --- |
| [Trainer model card](/luna/user-guide/concepts-models-trainer) | Training, workouts, form and recovery, from what you logged |
| [Nutritionist model card](/luna/user-guide/concepts-models-nutritionist) | Meals, macros, hydration and plan adherence, around computed targets |
| [Keeper model card](/luna/user-guide/concepts-models-keeper) | Your day shaped around fixed appointments, and your streaks. It advises; you book |
| [Counsel model card](/luna/user-guide/concepts-models-counsel) | Decisions, brainstorming, and plain-words reads of a photographed document. The default aspect |
| [Muse model card](/luna/user-guide/concepts-models-muse) | Creative directions, naming and honest critique. Original work only |
| [Naturalist model card](/luna/user-guide/concepts-models-naturalist) | Animals and plants: species, behaviour, care and photo identification. Vet first when it matters |
| [Plan drafting model card](/luna/user-guide/concepts-models-plan-drafting) | Training and meal plans from a sentence or a photo, checked before you see them. Live only when you save |
| [On-device model card](/luna/user-guide/concepts-models-on-device) | The small model on your phone: free-trial chat, offline answers, and answers after the day's deeper conversations |
| [Safety model card](/luna/user-guide/concepts-models-safety) | The crisis layer, refusals and referrals, message screening and reporting a reply |

## What every card has in common

**One Luna.** The six aspects are one companion with one memory: the aspect that fits your message answers (see
[The companion](/luna/user-guide/guide-companion)). Each aspect has its own colour and icon on the reply and, in the phone's own
voice, sounds slightly different when read aloud. Luna picks the aspect from what you say, or you choose one in the chat; your choice stays
until you change it or go back to automatic.

**Runink's own models.** Server chat, plans, photo reads, speech recognition and Luna's server voice run on open-weights models that Runink
operates on its own servers. The phone carries its own small
model, Qwen3-0.6B. No third-party AI API is ever called. The app does contact a few outside services, such as Google
Sign-In and the phone's own voice, which says any sentence Runink's server voice cannot voice in time; the full list is on
[Privacy and data](/luna/user-guide/guide-privacy).

**Where it runs.** During the free trial, chat runs on the [on-device model](/luna/user-guide/concepts-models-on-device), and you can draft
one training plan and one meal plan. With Luna Plus, chat, plan revisions, photo features and speech recognition run
on Runink's servers. Luna Plus has a daily budget of deeper server conversations, with extra ones earned by walking;
when it is used, Luna keeps answering from the phone.

**Streaks buy better answers.** On Luna Plus, a live 7-day streak gives chat more of your history and memory and longer
answers; a 30-day streak gives the most context, the longest answers and the fastest lane on Runink's servers. Logged
and typed-in steps both keep a streak alive.

**The safety layer is on.** Fixed rules review every reply, and on Runink's servers a crisis model and a judgement of
each proposal add a second layer. See the [Safety model card](/luna/user-guide/concepts-models-safety).

**Least data.** Each aspect gets only the data it needs. The trainer and the nutritionist are the only aspects that read
your health journal; the keeper reads only streak counts; the counsel, muse and naturalist never get your health
records.

**Your tone.** How Luna sounds (your tone setting) applies to every aspect and to the on-device model.

**Real numbers.** Streaks, points, levels, nutrition targets and weekly set counts come from what you logged. In server
chat, a sentence that states a figure about your own record and does not match it is corrected or replaced.

**Rules where rules belong.** Plans asked for in chat, nutrition targets, streaks, points, levels and "what should I do
next?" answers are computed by fixed rules. A limit, injury, allergy or goal you mention is saved only after you say
yes to Luna's offer to remember it.

**Checked before you read it.** Training drafts and meal targets are checked against the limits you stated, and Luna's
aspects review them. If something is held back, Luna says so. See [How Luna checks a proposal](/luna/user-guide/concepts-conscience).

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).