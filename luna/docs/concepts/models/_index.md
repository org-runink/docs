---
type: Concepts
title: "Model cards"
description: "Section index for LUNA's public model cards."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/luna/user-guide/concepts-models-index/"
---

# Model cards

The place to start when you want to know what Luna's AI will and will not do.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).

A model card says, in plain words, what one part of Luna's AI does, what it
reads, what it produces, where it runs, and the limits
it follows. There is one card per aspect, one for drafting plans, one for the
on-device model, and one for safety.

## The cards

| Card | What it covers |
| --- | --- |
| [Trainer model card](/luna/user-guide/concepts-models-trainer) | Training, workouts, form and recovery, from what you logged |
| [Nutritionist model card](/luna/user-guide/concepts-models-nutritionist) | Meals, macros, hydration and plan adherence, around your targets |
| [Keeper model card](/luna/user-guide/concepts-models-keeper) | Day planning around fixed appointments and your streaks. Advises; never books |
| [Counsel model card](/luna/user-guide/concepts-models-counsel) | Decisions and brainstorming, and plain-words reads of a photographed document. The default aspect |
| [Muse model card](/luna/user-guide/concepts-models-muse) | Creative directions, naming and honest critique. Original work only |
| [Naturalist model card](/luna/user-guide/concepts-models-naturalist) | Animals and plants: species, behaviour and care, and animal or plant photo reads. Vet first when it matters |
| [Plan drafting model card](/luna/user-guide/concepts-models-plan-drafting) | Revisions to training plans, the foods in a meal plan, and the check before you see them. Nothing is live until you save |
| [On-device model card](/luna/user-guide/concepts-models-on-device) | The small model on your phone: free-tier chat, and answers when you are offline or the day's server conversations are used |
| [Safety model card](/luna/user-guide/concepts-models-safety) | What Luna refuses and who it points you to instead: refusals and referrals, the crisis reviewer, and the screening of messages |

## What every card has in common

**One Luna.** The six aspects are not six separate models: one model answers,
with the aspect that fits in front (see
[The companion](/luna/user-guide/guide-companion)).
Each card describes how Luna behaves when that aspect is in front. Each aspect
has its own colour and icon on the reply, and sounds slightly different when
read aloud. Luna picks the aspect from what you say. You can also choose one in
the chat; the choice stays until you change it or go back to automatic.

**The model.** Luna's server text work (Luna Plus, the paid plan, not on sale yet) runs on an open
model.

**Where it runs.** On the free tier, chat runs on the
[on-device model](/luna/user-guide/concepts-models-on-device) on your phone. On Luna Plus (the paid plan, not on sale yet), chat, plans, photo features and speech-to-text run on
Runink-operated servers. The paid plan has a daily allowance of deeper server
conversations; when it is used up, Luna keeps answering from the phone and
never stops. No third-party AI service is ever called. The apps do
still contact a few outside services, such as Google Sign-In and, on the phone
apps, the phone's own speech engine, which reads Luna's replies aloud. The
full list is on [Privacy and data](/luna/user-guide/guide-privacy).

**Least data.** Each aspect is given only the data it needs. Before a reply is
written, Luna decides from your message what it may read. The creative, animal
and decision aspects never get your health journal. The trainer and the
nutritionist are the only aspects that read it; the keeper reads only your streak counts.

**Your tone.** How Luna sounds (your tone setting) applies to every aspect, and
to the on-device model too.

**Real numbers.** Streaks, points, levels, nutrition targets and weekly set
counts come from what you logged. In server chat, a sentence that states a
figure about your own record and does not match that record is replaced by a
fixed sentence, or shown with the measured value.

**Not everything is the model.** Plans asked for in chat, nutrition targets,
streaks, points, levels and "what should I do next?" answers are computed by
fixed rules. A limit, injury, allergy or goal you mention is saved only after
you say yes to Luna's offer to remember it.

**Checked before you read it.** Training drafts and meal targets are checked
against the limits you stated, and each aspect reviews them. If something is
held back, Luna says so. See [Plan drafting model card](/luna/user-guide/concepts-models-plan-drafting) and [Safety model card](/luna/user-guide/concepts-models-safety).
