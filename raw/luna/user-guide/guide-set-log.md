---
type: Guide
title: "Set log, records and export"
description: "The session runner, what is worked out from your logged sets, exercise cues and exporting your sets."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 16
resource: "https://docs.runink.org/luna/user-guide/guide-set-log/"
---

# Set log, records and export

The set log is where you record each set as you lift it, and where LUNA works out records and cues from it.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

The set log is the record of what you **actually lifted**, set by set. It is the
only way a load enters LUNA: nothing is guessed from your body mass,
experience or goal. Everything on this page is worked out from your own sets,
and recalculated from the raw sets each time, so a corrected or added set
changes the answer.

## The session runner

Open today's session from the Training card (or **⋯ → Training plan →
Training → Start session**). You work through it one set at a time:

- **Tick a set** when it is done. It is saved to the server at that moment. If the save fails, the tick comes back off, so a set that shows as logged is a set that was saved.
- **Set type.** Tap the label at the left of a set to cycle **working**, **warm-up**, **drop** or **timed** (a hold, where the result is seconds). The type is stored with the set.
- **Rest timer.** Rest starts when you tick a set, using the rest time the plan prescribes for that movement (90 seconds when it gives none). A warm-up does not start the timer.
- **Last time.** Each movement shows what you logged last time, with the day.
- **Finish session.** The button reads "Log a set to finish" until you have logged at least one set. Finishing records the day as a workout, so it counts toward the training streak (see [Habits and streaks](/luna/user-guide/guide-habits-and-streaks)).

A logged set holds the movement, its position in the session, the reps, the
load in kg (0 is a valid bodyweight set), and the type. A set can also carry an
effort rating from 1 to 10 and a note. The server stamps the time itself, so a
set is recorded when it is logged and cannot be backdated.

## What Luna works out from your sets

On **⋯ → Training plan → Training** the app shows, in three pills:

- **Targets**: the session that is next and why. A plan on named weekdays follows today; a plan written as an ordered rotation (A, B, C) offers the next unfinished session. A deload week is called out ("Deload week: lighter volume, same weights."). **Suggested next targets** lists, for each movement, the next prescription and the reason for it: a first time (no load suggested), progress, hold or deload. A movement you have never logged gets no load.
- **Records**: an **estimated one-rep max** and personal records per movement, **lifted so far** (load times reps, counting working and drop sets only; warm-ups and bodyweight reps add nothing), and records broken in your latest session. The estimate uses the Epley formula, needs a loaded set of 1 to 12 reps, and says it is an estimate. A first-ever session sets a baseline and never counts as a record.
- **Muscles**: for the last 7 days, whether each muscle is **recovering** (worked in the last 48 hours), **trained** (worked 2 to 7 days ago), or **untrained**. This is a rule-of-thumb window, not a reading of your body. With no sets logged it says "Not measured". A set for a supporting muscle counts half.

Nothing here is a verdict or a medical statement.

## Exercise cues

Long-press a movement under **Suggested next targets**, or tap its book icon
("Form cues for ..."), to see Luna's own written setup, execution cues,
the muscles it works and its common faults, each with a fix. The cues are
written ahead of time and stored with the app's catalogue, so reading them
needs no model and no web request. A movement without written cues says so
instead of showing filler. The cues are not medical advice.

## Export your sets

Under the Training tab, **Copy my sets (CSV)** and **JSON** copy all of your
logged sets to the clipboard, ready to paste into a notes app or a
spreadsheet. The app tells you how many sets were copied and the file name it
would have had, or that there was nothing to copy. It is your own data, and
nothing leaves your phone except the one request to fetch it.

The export is available as CSV or JSON.
