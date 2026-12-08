---
type: Guide
title: "Habits and streaks"
description: "The three tracked habits, what qualifies a day, streak rules and the habit score."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 13
resource: "https://docs.runink.org/luna/docs/guide/habits-and-streaks/"
---

# Habits and streaks

LUNA tracks three habits, each with a daily card, a streak and a rule for what counts as a kept day.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

LUNA tracks **three habits**: training, meals and steps. You don't create or
name them. Each one has a card on the home screen, its own streak, and a
fixed rule for what counts as a kept day.

> **Note:** There are no custom habit categories. A habit record is always one of four kinds: a workout, meal adherence, steps counted by the phone, or extra steps you typed in.

## The daily cards

| Card | How you check in | What gets journaled |
| --- | --- | --- |
| **Training** | Shows today's session from your active plan ("Rest day" or "No plan yet" otherwise). Tap it to open today's session with the full prescription, then tap **Session done**. On a rest day the tap opens the whole week. | A workout is recorded for the day |
| **Meals** | Shows today's calories and macros. Tap it to open today's plan as a checklist ("Check off what you actually ate. *N*% checked — 80% keeps the streak."). With no targets yet, the tap opens the meal-plan screen that builds them. | The fraction of the checklist checked so far |
| **Steps** | Counted by your phone. The first tap syncs ("Tap to sync"); after that a tap opens the day's detail, where **Sync now** refreshes it, **Change goal** sets the goal, and **Log an activity** adds steps your phone didn't count. Pressing and holding the card also opens **Change goal**. | Snapshots of the running step total, plus any extra steps you typed in |

Checking in is meant to be a single gesture. The Training and Meals cards
work against the plan you built with Luna. If there is no plan yet, the
Training card tells you to ask for one in chat first. Finishing a session in
the session runner (see [Training plans](/luna/user-guide/training-plans)) also logs the workout.

## What counts as a kept day

| Habit | The day qualifies when… |
| --- | --- |
| Training | A workout was logged (value above 0) |
| Meals | Adherence was **at least 0.8**, meaning 80% of the day's plan was checked off |
| Steps | The day's steps reached **at least 80% of your daily goal** |

Logging "I ate badly" every day doesn't build a streak of keeping to a plan.
Only a day that meets the rule counts.

## Streak rules

- **A streak breaks on a missed day, not at midnight.** A run ends today if today is logged. Otherwise it ends yesterday and is marked **at risk**: still alive, but waiting for today. It breaks only when a whole day passes without a qualifying entry.
- **Days are local days.** The day boundary follows the time zone the service is configured with. Where none is set, days are counted in UTC, so an evening session in a time zone behind UTC can land on the next day.
- Each habit shows its current run of days, its longest run, whether today is logged, and whether the streak is at risk.

## Steps: counted, never typed

Steps come from the phone, never from a form field:

- **Android:** read from **Health Connect** (today's and yesterday's local-day totals), which needs the steps-read permission.
- **Web (test build only):** read from Google Fit's REST API.

The app records the phone's count for today as it rises, and closes yesterday's
total on the first sync of a new day. The same walk is never counted twice.

Steps your phone never counted (a treadmill run with the phone on a shelf,
say) go through **Log an activity**. You type the number, and it is journaled
as extra steps and **added** to the day's synced maximum. Luna never
estimates steps from a duration. The same dialog has a **Counts as a training
day** checkbox, which logs a separate workout event. Typed steps never count
toward the walking bonus described under the daily budget of deeper conversations in [Free tier and Luna Plus](/luna/user-guide/free-tier-and-luna-plus).

If a step read produces nothing, the app says why:

| Message | Cause |
| --- | --- |
| Luna has no way to count steps on this device. | Unsupported platform |
| Health Connect isn't set up on this phone yet — install it and Luna can read the steps your phone already counts. | Health Connect missing |
| Health Connect needs an update on this phone before Luna can read your steps. | Health Connect out of date |
| Steps are not connected yet — tap Connect and Luna will start counting with you. | Not connected |
| Luna doesn't have permission to read your steps yet. You can grant it whenever you like. | Permission refused |
| Luna could not reach your step data just now — worth another try in a moment. | Read failed |
| No steps recorded yet — your phone has not counted any today. | Genuinely no data |

The daily goal defaults to **10,000**. The app accepts a goal from
1,000 to 100,000 ("a daily steps goal needs to be between 1,000 and 100,000").
Goal changes are journaled like any other record, and the latest one wins.

## The habit score

Alongside the streaks, you get a rolling **habit score** from 0.0 to 1.0
that follows your recent training, meals and steps. The score
answers "am I on track"; the streak answers "don't be the one who breaks it".
The home screen's level dial shows it in its tooltip, next to the points
toward the next level.

The score and streaks also go into the chat prompt for the trainer and
nutritionist aspects, so their coaching is grounded in what you actually
logged. The keeper gets the streak counts alone (how many days in a row, and
whether today is logged yet), with no score and no logged values, so it can
answer "how are my streaks doing?". The companion's one-line answer when you
tap it is built from the same streaks and your plan, on the phone.

Streaks also earn points toward levels. See
[Levels, traits and skills](/luna/user-guide/levels-traits-and-skills).

## Home-screen widget (Android, optional)

On Android you can add a small Luna widget to your home screen. It is off
until you add it. It shows two numbers the app has already fetched from the
score it shows you (your longest current streak in days, and your level), and
tapping it opens the app. Until the app has a score, it reads "Open Luna" with
no number. A home screen can be seen by other people, so the widget never shows
conversation text, meals, health data or names, and it makes no network calls.
Signing out clears the two numbers.
