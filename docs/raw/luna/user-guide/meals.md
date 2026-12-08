---
type: Guide
title: "Nutrition and pantry"
description: "Meal targets, example meals, the meal checklist, meal photos and the pantry."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 10
resource: "https://docs.runink.org/luna/docs/guide/meals/"
---

# Nutrition and pantry

Meal targets, example meals, the meal checklist, meal photos and the pantry.

> **Note:** Drafting a meal plan and reading meal photos run on the LUNA backend, so on the
> free tier they are part of the paid plan, which is coming. The pantry, the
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
so a hard day and a rest day differ.

A saved meal plan records the body mass it was computed from, so the app can say "computed at 76.4 kg" if you have changed since.

## Getting a meal plan

- **In chat:** "meal plan, 82 kg". Luna reads the body mass and a direction word (lose/cut, gain/bulk) from the text. It computes the targets and shows them, but **saves nothing until you confirm**: tap **Confirm**, or answer "yes" (typed or spoken) as your very next message. "No", **Not now**, any other message, or 10 minutes without an answer drops it with nothing saved. Confirming saves the targets as your meal plan and, if you gave a new body mass, remembers it.
- **From the plan console:** **⋯ → Training plan → Meals**, via `DraftMealPlan`. Options are direction, preferences (allergies, dislikes, diet), meals per day, and which day to build example meals for. The default is the heaviest day, the hardest one to hit.

Drafting shows its progress as it goes. Luna proposes foods for each meal, and
the portions are sized to fit that meal. The food choices are
**judged**. On a
dissent the foods are withheld and the targets stand. Nothing is live until
you save the plan (`SaveMealPlan`). As with training, you can keep several
meal plans and switch between them (`SetActiveMealPlan`).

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
(optionally with a note like "lunch") to `AnalyzeMeal`. The reply is a
**photo-based estimate**: prose plus a per-ingredient breakdown and a total.
The estimate is journaled, so it shows up in later
"how did I eat?" conversations. If it couldn't be journaled, the result says
so.

Photo estimates are usually "not verified", because the judge is text-only and
can't see the image. Treat them as estimates.

## The pantry

The pantry holds the handful of specific products you buy again and again,
with the macros **printed on the label**: the protein tub, the creatine, a
particular yoghurt. Luna uses those numbers when a meal includes the product.

- Open it from the **Pantry** link on the plan console's Meals view.
- Each item holds what its label states: a serving note ("1 scoop"), serving grams, calories, protein, carbs and fat. The name you give it is what gets matched.
- The API has a `photo_derived` flag for numbers a vision model read off a label, and the pantry list marks such items.
- Luna keeps up to **60** items: "your pantry holds 60 items, which is as many as Luna keeps — remove one you no longer buy".
- `DeletePantryItem` removes an item from the list.

The pantry is deliberately **not a food database**. No nutrient table is
bundled.

> **Warning:** The nutritionist is not a clinician. The prompt rules out diagnosis,
> supplement or medication advice, extreme restriction and rapid-loss
> protocols, and assisting disordered eating, and points you to a dietitian or
> doctor instead. These are prompt guardrails, not medical safeguards.

## The barcode scanner

Attach → **Scan a barcode** opens the camera. When a code is read and passes
its check digit, the app shows the digits and opens the nutrition-label card
with every figure empty, marked to type in from the pack. **Nothing is looked
up**: no product database is connected yet, and no nutrition number is ever
filled in for you. You type the numbers from the label, and you can save the
product to the pantry.
