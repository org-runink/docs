---
type: Guide
title: "Data model"
description: "The records LUNA keeps for a person, and the rules that keep them honest."
tags: [luna, developer, developer-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Developer Reference"
x-runink-order: 10
resource: "https://docs.runink.org/luna/docs/developers/data-model/"
---

# Data model

The records LUNA keeps for one person, at the level an integrator needs.

## One journal per account

Everything LUNA keeps about a person is encrypted and private to that account.
Every record is tied to the account behind the signed-in session, and a
request with no account is refused rather than guessed. Nothing is shared
between accounts. The store is append-only: an edit is a newer record that
supersedes the old one, and a deletion is a marker that hides it.

## The records

| Record | Holds |
| --- | --- |
| Chat turns | What was said, typed or spoken, which aspect answered, and whether it could be saved |
| Habit events | Workouts, meal adherence, step counts, extra steps, level-ups, the steps goal |
| Training plans and logged sets | Plans of catalogue movements; each set's reps, load, effort and note |
| Meal plans and pantry items | Targets and example meals; label values you entered or confirmed |
| Profile and inner context | Body mass, height, goals, units, preferences, tone; your own baseline, stressors and strategies |
| Body readings and wearable days | Scale and tape readings with their source, sleep and activity summaries from Health Connect |
| Activities | Summaries of tracked walks, runs and rides (never the route) |
| Pets | Typed pet records, weights and vet history, kept exactly as typed |
| Avatars | The chosen form, or your uploaded video loops |
| Knowledge | Short facts Luna holds about you (goals, preferences, limits, routines, what helped), each with its source: said by you, or noticed by Luna |
| Conscience traces | The record of each safety check on a proposal: codes and counts, never what you said |
| Memory | A keyword index of earlier conversations, for recall |
| Plan and budget state | Whether the account is free or paid, and a paid account's daily server turns |

## What you can see and change

- **Memory screen.** `ListKnowledge` shows what Luna remembers with its source. You can edit a fact in your own words, forget one, or forget everything after typing a phrase.
- **Stated or noticed.** Allergies, injuries and pain are never recorded from what Luna notices. They are recorded only when you state them (Luna offers to remember, and only your yes writes it) or enter them on the memory screen.
- **Export.** `ExportSets` returns your logged sets as JSON or CSV.
- **Erase.** The app can ask Runink's storage to erase what LUNA keeps for the account, after a typed phrase. It may not remove everything: some bookkeeping records stay by design, and the app shows what is left.

## Rules the data model keeps

- **No invented health data.** Steps come from the phone, loads from logged sets, nutrition numbers from your entries or from a label you confirmed. Events are never backdated.
- **Sources stay attached.** A body reading says whether it was typed, read from a photo or came from Health Connect. Ratios are marked calculated and are zero unless every input is real.
- **Photo readings are proposals.** Tape-measure and scale-screen photos are never stored; only the figures you confirm are saved.
- **Honest persistence.** A reply that could not be saved is marked "not saved".
- **Data minimisation.** Each aspect is given only the records it needs for the message.
- **Encryption.** Data is encrypted at rest with keys held by Runink's storage layer.
