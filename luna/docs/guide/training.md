---
type: Guide
title: "Training plans"
description: "Training plans, revisions, photo import, set logging and form review."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 15
resource: "https://docs.runink.org/luna/docs/guide/training/"
---

# Training plans

Luna builds, revises and tracks training plans from a fixed catalogue of movements.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.
- **Why panel**: opens from the **Why** link under a checked reply and shows what was checked.
- **Judging ladder**: the check every model-made proposal goes through before you see it: concur (shown), dissent (withheld) or unable to judge (shown as not verified).
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

> **Note:** Building, revising and reading plans runs on the LUNA backend, so on the free
> tier it is part of the paid plan, Luna Plus, which is not on sale yet. A plan you already saved
> stays readable, and logging sets follows the free tier's 14-day rule.

Training is the trainer aspect's domain. A plan is built *with* you, reviewed
before anything is live, and then followed on the Training card every day.

## Plans use real exercises

Plans are built from a catalogue of real exercises (public-domain, with the
source credited in the app), each with its target muscles, equipment and
step-by-step instructions. A movement that is not in the catalogue is dropped
and reported, never invented.

Each plan also shows:

- **Weekly hard sets per body part**.
- **How the plan progresses**, in one line.
- The **rationale** and a **status note** that echoes any constraint you gave ("left shoulder injury — pressing suspended").

Luna checks a plan against the limits you have told it (an injury, for
instance) before proposing it. A movement that conflicts is left out, and the
reply says so. A **Why** link opens what was checked. See [How Luna checks a proposal](/luna/user-guide/how-luna-checks-a-proposal).

## Four ways to get a plan

| Route | How | Model involved? |
| --- | --- | --- |
| **Ask in chat** | "make me a 4 day workout plan". Days ("4 days", "3x") and session length ("45 min") are taken from what you wrote. | No. The plan is shown as a **draft deck** to approve. |
| **Design it on the plan screen** | **⋯ → Training plan**, then fill in the goal, days per week, session length, experience, equipment you actually have, and anything to design around. Tap **Design my plan**. | No. |
| **Revise it** | the button to ask Luna for a change, for example "swap the deadlifts, my back is sore". On the draft deck this is **Change something**. | Yes. The result is judged before you see it, and it takes a few minutes. |
| **Rebuild from photos** | Attach → **Rebuild my plan from a document** (a PDF on the phone app, or photos of a coach's sheet, a whiteboard, a screenshot). | Yes. The result is a draft to review. |

**Nothing is live until you save it.** Drafts, revisions and photo readings
all come back unsaved. On the draft deck, **Bind this plan** makes it yours; on
the plan screen it is **Save as my plan** (or **Save revision**). Saving
makes the plan active. You can keep several saved plans (a winter block, a travel week) and
switch between them under **My plans** without rewriting them.

### Changing one movement without asking Luna

To change a single movement (three sets instead of four, the weight you
actually use, dropping an exercise your shoulder dislikes), open **Edit** on
it in the plan. Edits save straight away and Luna is not consulted, so nothing
else in the plan changes. The saved plan is re-checked against the catalogue.
Removing a movement takes it out of that day only.

To swap one movement by hand, search from the plan screen
("Search movements — "row", "squat"…"). The
source attribution is shown with the results.

## The plan screen

**⋯ → Training plan** has three tabs:

- **Overview**: weekly volume, your weight trend and last night's sleep. See [Body, activity and weather](/luna/user-guide/body-activity-and-weather).
- **Training**: the next session and why, suggested next targets, records, the muscle map and the plan's days. See [Set log, records and export](/luna/user-guide/set-log-records-and-export).
- **Meals**: your meal targets and the pantry. See [Nutrition and pantry](/luna/user-guide/nutrition-and-pantry).

## Loads: a dash until you lift

LUNA **never invents a weight** from body mass, experience or goal. Each
prescribed set says where its load came from:

| Source | Meaning |
| --- | --- |
| unspecified | Luna has never been told what you lift for this movement. The app shows a dash, never a number. |
| bodyweight | The movement is a bodyweight movement. |
| user entered | You typed it. |
| last session | Carried forward from what you actually lifted last time. |
| derived from 1RM | Computed from a one-rep max you stated. |

If you gave your barbell and plate sizes in your profile, barbell loads are
rounded to weights your rack can make.

The **session runner** in the plan console is the only way a load enters the
system. You work through the session one set at a time, and each set is saved
to the server **the moment you mark it done**. It isn't buffered
until the end, so a phone that kills the app mid-workout loses nothing. See
[Set log, records and export](/luna/user-guide/set-log-records-and-export) for what a logged set holds and what is
worked out from it.

## Unlocked trainer skills

With **Periodization** unlocked, plans gain week-by-week progression and a
deload week. With **Conditioning** unlocked, training days end with a finisher. A locked skill produces exactly the plan you'd get without
the feature. See [Levels, traits and skills](/luna/user-guide/levels-traits-and-skills).

## Form review

Two items in the attach menu review how you move. Both send **still frames**,
not a video stream, and one request looks at up to **3 images**. If you pick
more frames, the app uses the first three and says so.

- **Judge my exercise form** sends your frames with the exercise name.
- **Review my form on video** takes a short clip and samples frames from it. The review says whether the form looks good or needs work, covers execution and range of motion, lists faults each with a correction, and says whether the movement works the muscles the catalogue expects for that exercise. It states that a few frames can miss things, and asks you to pick the exercise if it cannot tell.

The critique goes through the judging ladder (below). If the judge dissents,
you get Luna's non-recommendation instead of the model's critique.

## The judging ladder

Every proposal the model makes that you might act on is checked before it is
shown: plan revisions, plans read from photos, meal food choices, meal-photo
estimates and form reviews. The verdict travels with the result:

- **Concur**: shown as is.
- **Dissent**: withheld. For a revision you get your unchanged plan back, and Luna says why.
- **Unable to judge**: shown but marked "not verified". This is common for photos, because a text judge can't see the image.

Plans from chat and from the plan screen, and your streaks, points and targets, aren't
judged, because no model proposed them.
Free chat replies aren't judged either: they stream token by token, so there
is no finished proposal to check.

> **Warning:** The trainer is not a doctor or physio. For pain, numbness or a suspected
> injury, the prompt instructs Luna to tell you to stop and see a professional
> before any programming. This is prompt guidance, not a medical safeguard.
