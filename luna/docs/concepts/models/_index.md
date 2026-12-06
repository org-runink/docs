---
type: Concepts
title: "Model cards"
description: "Section index for LUNA's public model cards."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 39
resource: "https://docs.runink.org/luna/docs/concepts/models/"
---

# Model cards

Section index for LUNA's public model cards.

A model card says, in plain words, what one part of Luna's AI does, what it
reads, what it produces, where it runs, and the limits
it follows. There is one card per aspect, one for drafting plans, one for the
on-device model, and one for safety.

## The cards

- **Trainer**: Training, workouts, form and recovery, from what you logged.
- **Nutritionist**: Meals, macros, hydration and plan adherence, around your targets.
- **Keeper**: Day planning around fixed appointments and your streaks. Advises; never books.
- **Counsel**: Decisions and brainstorming, and plain-words reads of a photographed document. The default aspect.
- **Muse**: Creative directions, naming and honest critique. Original work only.
- **Naturalist**: Animals and plants: species, behaviour and care. Vet first when it matters.
- **On-device model**: The small model on your phone: the free tier and the answers when the server is not used.
- **Plan drafting**: Revisions to training plans and the foods in a meal plan. Nothing is live until you save.
- **Safety**: What Luna refuses and who it points you to instead.

| Card | What it covers |
| --- | --- |
| **Trainer** | The trainer aspect in chat |
| **Nutritionist** | The nutritionist aspect in chat |
| **Keeper** | The keeper aspect in chat |
| **Counsel** | The counsel aspect in chat (the default), and document reads |
| **Muse** | The muse aspect in chat |
| **Naturalist** | The naturalist aspect in chat, and animal or plant photo reads |
| **Plan drafting** | Plan revisions, meal food choices, and the check before you see them |
| **On-device model** | Free-tier chat, and answers on the phone when you are offline or the day's server conversations are used |
| **Safety** | Refusals and referrals, the crisis reviewer, and the screening of messages |

## What every card has in common

**One Luna.** The six aspects are not six separate models: one model answers,
with the aspect that fits in front (see
**Six aspects, one Luna**).
Each card describes how Luna behaves when that aspect is in front. Each aspect
has its own colour and icon on the reply, and sounds slightly different when
read aloud. Luna picks the aspect from what you say. You can also choose one in
the chat; the choice stays until you change it or go back to automatic.

**The model.** Luna's server text work (paid plan, coming) runs on an open
model.

**Where it runs.** On the free tier, chat runs on the
**on-device model** on your phone. On the paid plan
(coming), chat, plans, photo features and speech-to-text run on
Runink-operated servers. The paid plan has a daily allowance of deeper server
conversations; when it is used up, Luna keeps answering from the phone and
never stops. No third-party AI service is ever called. The apps do
still contact a few outside services, such as Google Sign-In and, on the phone
apps, the phone's own speech engine, which reads Luna's replies aloud. The
full list is on **Privacy and data**.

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
held back, Luna says so. See **Plan drafting** and **Safety**.
