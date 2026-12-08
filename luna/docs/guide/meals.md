---
type: Guide
title: "Nutrition and pantry"
description: "Meal targets, example meals, the meal checklist, meal photos and the pantry."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 17
resource: "https://docs.runink.org/luna/docs/guide/meals/"
---

# Nutrition and pantry

Luna works out calorie and macro targets from your body mass and training week, and tracks the meals you eat against them.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

> **Note:** Drafting a meal plan and reading meal photos run on the LUNA backend, so on the
> free tier they are part of the paid plan, Luna Plus, which is not on sale yet. The pantry, the
> meal checklist and the barcode scanner work on the free tier, within its
> 14-day rule.

Meals are the nutritionist aspect's domain. Luna never invents a nutrition
number.

## Targets follow the training week

Meal targets are **derived from your active training plan**, so a hard leg
day and a rest day don't carry the same number. You need a training plan and
a body mass first:

- With no training plan: "design a training plan first — meal targets are derived from the training week, so the two agree."
- With no body mass (on the request or in your profile): "I need your body mass in kg first — …". Tell Luna your weight and ask again.

A day's target follows your **body mass**, your **direction** (lose, maintain
or gain; maintain is the default) and the **training in that day's session**,
so a hard day and a rest day differ. The calories and macros are computed, not
written by a model.

A saved meal plan records the body mass it was computed from, so the app can say "computed at 76.4 kg" if you have changed since. It also says whether your maintenance level was **estimated from body mass** or came from a **measured BMR** from a scale reading, so an estimate is marked as an estimate.

## Getting a meal plan

- **From the Meals card:** with no targets yet, tapping **Meals** on the home screen opens the meal-plan screen. **⋯ → Training plan → Meals → Build my targets** opens the same screen.
- **From chat:** type a request for a meal plan ("make me a meal plan, 82 kg"). In English, Spanish, French and Portuguese the app opens the same meal-plan screen and adds your words to its preferences field, where you can read and edit them before anything is drafted.

The meal-plan screen asks for body mass (pre-filled from your profile), a direction (Lose, Maintain or Gain) and anything to avoid ("no shellfish, vegetarian, lactose intolerant"). Tap **Work out my targets**. Drafting shows its progress as it goes, takes a few minutes, and a meal that times out keeps its targets. Luna proposes foods for an example day (the heaviest training day by default, the hardest one to hit), and the portions are sized to fit each meal. The food choices are **judged**. On a dissent the foods are withheld and the targets stand. Targets that conflict with a limit you have told Luna (for example an allergy) are not offered. See [How Luna checks a proposal](/luna/user-guide/how-luna-checks-a-proposal).

**Nothing is live until you save it**: tap **Bind these targets**. **Change something** lets you adjust and work it out again. As with training, you can keep several meal plans and switch between them under **My targets**.

The meal-plan screen also lets you choose meals per day and which day to build example meals for.

Where chat computes meal targets from a message, it shows them but **saves nothing until you confirm**: tap **Confirm**, or answer "yes" (typed or spoken) as your very next message. "No", **Not now**, any other message, or 10 minutes without an answer drops it with nothing saved.

### Unlocked nutritionist skills

- **Meal Timing**: each day's target is split into per-meal portions.
- **Fuel Cycling**: training days get an extra "training fuel" meal; rest days stay lean.

## The meal checklist

The **Meals** card opens "Today's plan — *N* kcal" as a checklist of meal
slots. Tick what you actually ate. The card shows the percentage checked, and
**80% checked keeps the streak**. Each tick journals the day's checked
fraction, and the server keeps the day's highest value. Ticks are remembered
on the device for that calendar day, but the journal on the server is the
source of truth for streaks and score.

## Meal photos

Attach → **Divine a meal's macros**. This sends a JPEG or PNG
(optionally with a note like "lunch") to Luna. The reply is a
**photo-based estimate**: prose plus a per-ingredient breakdown and a total.
The estimate is journaled, so it shows up in later
"how did I eat?" conversations. If it couldn't be journaled, the result says
so.

Photo estimates are usually "not verified", because the judge is text-only and
can't see the image. Treat them as estimates.

## Nutrition labels

Attach → **Read a nutrition label** reads a photographed nutrition-facts table
into an editable card. The numbers are read from what is printed, never worked
out by the model, and anything Luna cannot read is left blank for you to type
("I won't guess"). The card also shows ingredients and allergen lines when they
are in the photo. Check the numbers, then tap **Save to pantry**. Nothing is
saved until you do.

**Check products on the web** is an optional setting on the profile page, off
by default, and part of the paid plan. When it is on, the card offers **Check this on the web**, which
sends only the product name, brand and barcode shown on the card, never the
photo, and returns an honest status if it is offline or unavailable.

## The pantry

The pantry holds the handful of specific products you buy again and again,
with the macros **printed on the label**: the protein tub, the creatine, a
particular yoghurt. Luna uses those numbers when a meal includes the product.

- Open it from the **Pantry** link on the plan console's Meals view.
- Each item holds what its label states: a serving note ("1 scoop"), serving grams, protein, carbs and fat. Calories are worked out from the three macros, not typed. The name you give it is what gets matched when a plan names that food.
- The pantry list marks items whose numbers a vision model read off a label photo ("Read off a photo of the label, not typed.").
- Luna keeps up to **60** items: "your pantry holds 60 items, which is as many as Luna keeps — remove one you no longer buy".
- **Remove** takes an item off the list. Meals already drafted keep their numbers.
- With an empty pantry, every ingredient in a meal plan uses an estimate, and the Meals view says so.

The pantry is deliberately **not a food database**. No nutrient table is
bundled.

> **Warning:** The nutritionist is not a clinician. The prompt rules out diagnosis,
> supplement or medication advice, extreme restriction and rapid-loss
> protocols, and assisting disordered eating, and points you to a dietitian or
> doctor instead. These are prompt guardrails, not medical safeguards.

## The barcode scanner

Attach → **Scan a barcode** opens the camera. It reads EAN-13, EAN-8, UPC-A and
UPC-E codes. When a code is read and passes its check digit, the app shows the
digits and opens the nutrition-label card with every figure empty, marked to
type in from the pack. **Nothing is looked up**: no product database is
connected, and no nutrition number is ever filled in for you. You type the
numbers from the label, and you can save the product to the pantry. If the
camera is denied or missing, the app falls back to the photo flow. The web test
build does not scan.
