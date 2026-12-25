---
type: Guide
title: "LUNA data model"
description: "What LUNA keeps for a person and how: encrypted per-account records in BARN, append-only history, 90-day conversation retention, and full control to see, change, export and erase."
tags: [luna, developer, developer-reference]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Developer Reference"
x-runink-order: 7
resource: "https://docs.runink.org/luna/developer-guide/developers-data-model/"
---

# LUNA data model

Everything Runink LUNA keeps for a person is encrypted, private to their account and stored on Runink's own BARN storage. The
records are append-only, so nothing is silently overwritten; the person can see, change, export and erase what is
kept; and conversations are condensed after 90 days so Luna keeps the context without keeping every word. This page
describes the records and the rules that keep them honest.

## One account, one private journal

Every record is tied to the account behind the signed-in session, and a request with no account is refused rather than
guessed. The account is the Google account itself (its subject id), so a reused email address never inherits another
person's data. Nothing is shared between accounts. The store is append-only: an edit is a newer record that supersedes
the old one, and a deletion is a marker that hides it.

## How the records are stored on BARN

LUNA keeps its records in **BARN**, Runink's storage engine, in two separate groups of tables (a BARN *group* is a set
of tables committed together):

- **`luna`** holds a person's data, in ten record families, one table each: `chat_turns`, `habit_events`, `avatars`, `plans`, `body`, `training_log`, `pets`, `judgements`, `server_turns` and `conscience_trace`.
- **`luna-appmeta`** holds only product text (labels, menus and fixed sentences, per area and language). No person's data is ever in it.

Within a person's tables:

- **Clear columns hold only ids, kinds, times and flags.** They say that a record exists, what kind it is, when it happened and whether it is active. They never carry what someone said, a health number, a plan or a name.
- **Record content lives only in the sealed column.** Conversation text, health numbers, plan bodies, avatar names and pet details are encrypted there, and each sealed value is bound to its table and row, so it cannot be moved to another record. The email address is in no table.
- **Deletion is a tombstone.** An edit is a newer row and a deletion is a marker that hides the older one. Erasing an account is a separate, explicit request (see below).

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

Alongside these, each account has a sealed settings record and a stream of condensed daily conversation summaries
(below).

## The records, as a person sees them

| Record | Holds |
| --- | --- |
| Chat turns | What was said, typed or spoken, which aspect answered, and whether it could be saved |
| Conversation summaries | For each day older than 90 days, a short summary of what the person said |
| Habit events | Workouts, meal adherence, step counts, typed steps, level-ups, the steps goal |
| Training plans and logged sets | Plans of catalogue movements; each set's reps, load, effort and note |
| Meal plans and pantry items | Targets and example meals; label values the person entered or confirmed |
| Profile and inner context | Body mass, height, goals, units, preferences, tone; the person's own baseline, stressors and strategies |
| Body readings and wearable days | Scale and tape readings with their source; sleep and activity summaries from Health Connect |
| Activities | Summaries of tracked walks, runs and rides (never the route) |
| Pets | Typed pet records, weights and vet history, kept exactly as typed |
| Avatars | The chosen form, or uploaded video loops |
| Knowledge | Short facts Luna holds about the person (goals, preferences, limits, routines, what helped), each with its source: said by them, or noticed by Luna |
| Conscience traces | The record of each check on a proposal |
| Memory | A keyword index of earlier conversations and summaries, for recall |
| App settings | Language, spoken replies, reminders, the age answer and other choices, so nothing is kept on the phone |
| Plan and budget state | Whether the account is free or paid, and a paid account's daily server conversations |
| Reported replies | Replies the person flagged, kept for Runink to review |

## Retention

- **Conversations: 90 days, then a summary.** Once a day, each day of conversation older than 90 days is condensed into one summary of what the person said (Luna's replies are not kept) and added to their long-term memory. The raw turns are removed only after the summary has been written and read back, so nothing is lost on the way.
- **Everything else: until the person removes it.** Plans, sets, habits, body readings, pets and settings stay until the person deletes them or erases the account.
- **Clearing the chat history** removes the turns, the chat memory and the summaries.

## What a person can see and change

- **Memory screen.** Shows what Luna remembers with its source. A fact can be edited in the person's own words, forgotten, or everything forgotten after typing a phrase.
- **Stated or noticed.** Allergies, injuries and pain are recorded only when the person states them (Luna offers to remember, and only a yes writes it) or enters them on the memory screen.
- **History.** One message, or the whole history, can be deleted.
- **Habit records.** A record can be deleted, and a typed one corrected within 48 hours; streaks, score and points are recomputed.
- **Export.** Logged sets as JSON or CSV, and the rest of the account's records.
- **Erase.** The app asks Runink's storage to erase what LUNA keeps for the account, after a typed phrase. A few bookkeeping records stay by design, and the app shows what is left.

## Rules the data model keeps

- **No invented health data.** Steps come from Health Connect or are recorded as typed steps, loads from logged sets, nutrition numbers from the person's entries or a label they confirmed. Events are never backdated.
- **Sources stay attached.** A body reading says whether it was typed, read from a photo or came from Health Connect. Ratios are marked calculated and are zero unless every input is real.
- **Photo readings are proposals.** Tape-measure and scale-screen photos are never stored; only the figures the person confirms are saved.
- **Honest persistence.** A reply that could not be saved is marked "not saved".
- **Data minimisation.** Each aspect is given only the records it needs for the message.
- **Encryption.** Record content is encrypted at rest with keys held by Runink's storage layer; clear columns never hold content.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).
