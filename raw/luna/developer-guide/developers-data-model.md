---
type: Guide
title: "LUNA data model"
description: "The records LUNA keeps for a person, and the rules that keep them honest."
tags: [luna, developer, developer-reference]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Developer Reference"
x-runink-order: 7
resource: "https://docs.runink.org/luna/developer-guide/developers-data-model/"
---

# LUNA data model

What LUNA keeps for one person, how it is stored, and how a client can see, change or erase it.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Inner context**: three lists you write yourself (baseline, stressors, strategies) that change what Luna suggests.

## One journal per account

Everything LUNA keeps about a person is encrypted and private to that account.
Every record is tied to the account behind the signed-in session, and a
request with no account is refused rather than guessed. Nothing is shared
between accounts. The store is append-only: an edit is a newer record that
supersedes the old one, and a deletion is a marker that hides it.

## How the records are stored on BARN

LUNA keeps its records in **BARN**, Runink's storage engine, in two separate groups of tables (a BARN *group* is a set of tables that is committed together):

- **`luna`** holds a person's data, in ten record families, one table each: `chat_turns`, `habit_events`, `avatars`, `plans`, `body`, `training_log`, `pets`, `judgements`, `server_turns` and `conscience_trace`.
- **`luna-appmeta`** holds only product text (labels, strings, menus and value sentences, per area and language). No person's data is ever in it. See [LUNA architecture](/luna/developer-guide/architecture).

Within a person's family tables:

- **Clear columns hold only ids, kinds, times and flags.** They say that a record exists, what kind it is, when it happened and whether it is active; they never carry what you said, a health number, a plan or a name.
- **Record content lives only in the sealed column.** Conversation text, health numbers, plan bodies, avatar names and pet details are encrypted there, and the sealed value is bound to its table and row, so it cannot be moved to another record. The e-mail address is in no table; a row is keyed by a hash of the account.
- **Deletion is a tombstone.** A row is never overwritten or removed; an edit is a newer row and a deletion is a marker that hides the older one. Erasing an account is a separate, explicit request (see below).

Which family holds what:

| Family | Clear columns (ids, kinds, times, flags) | Sealed content |
| --- | --- | --- |
| `chat_turns` | role, source (typed or spoken), aspect, time | what was said |
| `habit_events` | kind, time | the event's value (it is health data) |
| `avatars` | id, built-in kind, selected flag | the name and the video loop keys |
| `plans` | id, kind, linked id, active flag | the plan body (training or meals) |
| `body` | id, kind, time of the fact | the record's body |
| `training_log` | id, kind, time of the fact | the logged set |
| `pets` | pet id, kind, entry id | the pet's name, weights and vet notes |
| `judgements` | kind, a health flag, a presented flag | subject, claim, verdict, reasons and evidence count |
| `server_turns` | the local day | the running count of server turns used that day |
| `conscience_trace` | action id, gate, verdict word (allow, warn, block) | the trace of the check |

## The records, as a person sees them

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

- **Memory screen.** The memory screen shows what Luna remembers with its source. You can edit a fact in your own words, forget one, or forget everything after typing a phrase.
- **Stated or noticed.** Allergies, injuries and pain are never recorded from what Luna notices. They are recorded only when you state them (Luna offers to remember, and only your yes writes it) or enter them on the memory screen.
- **Export.** The set log can export your logged sets as JSON or CSV.
- **Erase.** The app can ask Runink's storage to erase what LUNA keeps for the account, after a typed phrase. It may not remove everything: some bookkeeping records stay by design, and the app shows what is left.

## Rules the data model keeps

- **No invented health data.** Steps come from the phone, loads from logged sets, nutrition numbers from your entries or from a label you confirmed. Events are never backdated.
- **Sources stay attached.** A body reading says whether it was typed, read from a photo or came from Health Connect. Ratios are marked calculated and are zero unless every input is real.
- **Photo readings are proposals.** Tape-measure and scale-screen photos are never stored; only the figures you confirm are saved.
- **Honest persistence.** A reply that could not be saved is marked "not saved".
- **Data minimisation.** Each aspect is given only the records it needs for the message.
- **Encryption.** Record content is encrypted at rest with keys held by Runink's storage layer; clear columns never hold content.
