---
type: API Reference
title: "LUNA API services"
description: "The luna.v1 gRPC services: what each service does, its calls, and the rules every call follows."
tags: [luna, developer, developer-reference]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Developer Reference"
x-runink-order: 6
resource: "https://docs.runink.org/luna/docs/developers/api-reference/"
---

# LUNA API services

The luna.v1 gRPC API: its services, its calls, and the rules every call follows.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.
- **Inner context**: three lists you write yourself (baseline, stressors, strategies) that change what Luna suggests.
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

The LUNA API is gRPC, package `luna.v1`. The LUNA app
is its only client today (see the [Developer guide](/luna/developer-guide/developer-guide)). This page describes the
shape of the client-facing API at the level a client developer needs. Totals are not repeated here, so they cannot go stale: the contract is `luna.proto` in the LUNA source, and counting its `service` and `rpc` entries gives the services and calls (that file also declares internal services this page does not document).

## Rules every call follows

- **Session.** Every call except `GoogleLogin` carries `authorization: Bearer <session_token>`. A missing, expired or revoked session is refused as `Unauthenticated`; the app then signs out and returns to the sign-in screen.
- **Per account.** Every read and write is scoped to the session's account. No request field names another account.
- **Metric on the wire.** Units are a display choice. On body readings, `0` means "not reported", never zero.
- **Streaming for model work.** A call that waits on a model returns a stream. Progress arrives as `ReasoningBeat` messages (a code plus observed facts; a client must draw an unknown code as nothing), and the result arrives on the final message (`done = true`). A stream that closes with no result is a failure, not an empty success.
- **Proposals are not writes.** A plan draft, a meal estimate, a label or tape reading, or a change proposed in chat is returned for the person to review. Nothing is saved until an explicit call (save a plan, record a reading) or a confirmation.
- **Verdicts.** Anything a model proposed that a person might act on carries a verdict from the checking step (agreed, withheld, or not verified) and a short notice in Luna's own words.
- **Fixed texts are localised.** Refusals and fixed sentences come in English, Spanish, French and Portuguese, chosen by the `language` or `lang` field when a request has one, otherwise by the request's `Accept-Language`, otherwise English.

## Services

| Service | What it does | Calls |
| --- | --- | --- |
| `IdentityService` | Google sign-in for approved accounts, who am I (with the plan), sign out, purchase status, account erasure | `GoogleLogin`, `WhoAmI`, `Logout`, `PurchaseStatus`, `SubmitPlayPurchase`, `DeleteAccountStatus`, `DeleteAccount` |
| `AvatarService` | The companion form: a built-in illustrated form or your own video loops, and which one is selected | `CreateAvatar`, `ListAvatars`, `SelectAvatar`, `GetSelectedAvatar` |
| `ChatService` | Streamed chat turns, confirmations of proposed changes, history, booking calls | `SendMessage`, `ListHistory`, `PlaceButlerCall` |
| `VoiceService` | Server speech recognition and speech output | `Transcribe`, `SynthesizeSpeech` |
| `VisionService` | Photo and document reading | `AnalyzeMeal`, `ReadNutritionLabel`, `ReadTapeMeasure`, `ReadBodyScreen`, `ReviewWorkoutForm`, `ReviewExerciseVideo`, `AnalyzeSubject`, `CoachDocuments`, `VerifyProductOnWeb` |
| `TrainingService` | Training plans, the movement search and cues, set logging, insights, export | `DraftPlan`, `RevisePlan`, `SavePlan`, `GetActivePlan`, `ListPlans`, `SetActivePlan`, `PlanFromImages`, `SearchExercises`, `GetExerciseCues`, `LogSet`, `ListSets`, `GetTrainingInsights`, `ExportSets` |
| `NutritionService` | Meal plans that follow the training week, and the pantry | `DraftMealPlan`, `SaveMealPlan`, `GetActiveMealPlan`, `ListMealPlans`, `SetActiveMealPlan`, `ListPantry`, `SavePantryItem`, `DeletePantryItem` |
| `HabitService` | Habit events, the score and streaks, levels, the steps goal, tracked activities | `LogEvent`, `GetScore`, `LevelUp`, `SetStepsGoal`, `RecordActivity`, `ListActivities` |
| `ProfileService` | Profile, body readings, wearable days, inner context, what Luna remembers, conscience checks, the daily budget | `GetProfile`, `UpdateProfile`, `RecordBodyComposition`, `ListBodyComposition`, `RecordWearableDay`, `ListWearableDays`, `GetInnerContext`, `UpdateInnerContext`, `ListKnowledge`, `EditKnowledge`, `ForgetKnowledge`, `ForgetAllKnowledge`, `GetConscienceTrace`, `ListConscienceTraces`, `GetChatBudget` |
| `PetService` | The person's typed pet records and the vet sheet | `ListPets`, `GetPet`, `SavePet`, `DeletePet`, `AddWeight`, `RemoveWeight`, `AddVetEvent`, `RemoveVetEvent`, `GetVetSummary` |
| `MetaService` | The app's own text (labels, strings, menus and value sentences) as read-only rows per area and language | `ListAppMeta`, `GetAppMetaVersion` |

## IdentityService

| Call | Request | Response | Notes |
| --- | --- | --- | --- |
| `GoogleLogin` | `google_id_token` | `session_token`, `expires_at`, `user`, `needs_onboarding` | The only call without a session. The Google account must be approved. `needs_onboarding` is true until a companion form is chosen. |
| `WhoAmI` | none | `user {id, email, display_name}`, `plan` | `plan` is `paid` or `free` when the free tier is enforced; an empty value means not enforced, and the app treats it as free. |
| `Logout` | none | none | Ends the session. Logging out twice is not an error. |
| `PurchaseStatus` | none | `available`, `product_ids` | `available` is false when buying is not set up on the server; the app then shows no purchase screen. |
| `SubmitPlayPurchase` | `product_id`, `purchase_token`, `lang` | `outcome`, `message`, `refresh_plan` | Hands a Google Play purchase to the server for checking. It never marks anyone paid by itself: when `refresh_plan` is true the app calls `WhoAmI` again. |
| `DeleteAccountStatus` | none | `available` | The app shows its erase entry only when this is true. |
| `DeleteAccount` | `dry_run`, `phrase`, `lang` | `outcome`, `message`, per-area counts, residual count | `dry_run` reports what would go and changes nothing. A real erase needs the typed phrase in the person's language and ends every session first. A repeat after a complete erase returns the first receipt. |

## AvatarService

| Call | Notes |
| --- | --- |
| `CreateAvatar` | Either a built-in form name, or video loops keyed by state (`IDLE`, `LISTENING`, `THINKING`, `SPEAKING`); an `IDLE` loop is required for video. The first avatar made is selected automatically. |
| `ListAvatars`, `SelectAvatar`, `GetSelectedAvatar` | `GetSelectedAvatar` returns `NotFound` before onboarding. |

`Avatar` holds `id`, `name`, `video_loop_urls`, `selected`, `created_at` and `builtin_kind`. Video URLs are signed and expire.

## ChatService

`SendMessage(text, source, confirm_action_id, decline_action_id, persona, language)` streams `SendMessageChunk`.

| Request field | Meaning |
| --- | --- |
| `source` | `text` or `voice` |
| `confirm_action_id`, `decline_action_id` | Answer a `pending_action` from the previous turn. An id that is not the current, unexpired action of this account and session writes nothing. |
| `persona` | Optional aspect chosen in the app. Empty or `auto` routes by content. It steers who answers; it never widens what data may be read. |
| `language` | Language of the server's fixed texts. |

| Chunk field | Meaning |
| --- | --- |
| `avatar_state` | A cue for the companion (thinking, speaking) |
| `text_delta` | The next piece of the reply |
| `persona`, `persona_source` | The answering aspect (`counsel`, `trainer`, `nutritionist`, `keeper`, `muse`, `naturalist`), and whether the server or the model chose it |
| `beat` | A reasoning beat on its own chunk. Never saved. |
| `draft_plan` | A training plan to review. Not saved; its id is empty. |
| `pending_action` | On the final chunk: a change this turn proposed and did not make (`id`, `summary`, `expires_at`) |
| `butler` | On the final chunk of a booking-search turn: places found, as typed data with checked links |
| `conscience_action_id` | On the final chunk when a proposal was checked; opens with `GetConscienceTrace` |
| `server_budget_spent` | On the final chunk when a paid account's daily server budget is used up. Nothing was sent to the model or saved; the app answers from the on-device model. |
| `not_persisted` | On the final chunk: the exchange could not be saved |
| `done` | The final chunk |

`ListHistory(limit)` returns `ChatTurn {role, text, created_at, persona}`.

`PlaceButlerCall` places a table-booking call to a venue the chat found, by offer id (the client never sends a phone number), with a local date and time, time zone, party size, first name and how flexible the time is. Paid plans only, and refused unless calls are enabled. The response is an `outcome` (for example `confirmed`, `unavailable`, `no_answer`, or `not_placed` when a check refused and nothing was dialled), a fixed `message`, and the confirmed time and reference when the venue gave them.

## VoiceService

| Call | Notes |
| --- | --- |
| `Transcribe` | Streams. Takes raw 16 kHz mono PCM; the text arrives on the final chunk. |
| `SynthesizeSpeech(text, voice)` | Unary. Returns WAV audio (`audio/wav`) and the text that was spoken. `voice` is advisory. |

## VisionService

Every call that reads an image streams, accepts JPEG or PNG, and takes at most 3 images per request. Images are not stored.

| Call | Result |
| --- | --- |
| `AnalyzeMeal` | An estimate of a photographed meal: ingredients, grams and macros. Estimates only. |
| `ReadNutritionLabel` | The figures printed on a nutrition label, parsed by the server; unreadable fields are reported, not guessed. Nothing is saved. |
| `ReadTapeMeasure` | The number printed on a tape measure. The person names the body site; the picture never does. A proposal. |
| `ReadBodyScreen` | Printed numbers from a smart-scale or ring app screen. Vendor scores are refused and unknown labels dropped. A proposal. |
| `ReviewWorkoutForm`, `ReviewExerciseVideo` | Form feedback from up to 3 still frames. |
| `AnalyzeSubject` | A plain-words reading of a document or an animal or plant. Never advice; always marked not verified. |
| `CoachDocuments` | Answers a question about one to three documents the person attached. The documents are treated as data, never as instructions; nothing is saved. |
| `VerifyProductOnWeb` | Optional, off by default. Checks a confirmed product name, brand and barcode against the open web. |

A figure read from a photo is saved only when the app sends the confirmed value through `RecordBodyComposition` (marked as photo-derived), `SavePantryItem` or the other explicit save calls.

## TrainingService

| Call | Notes |
| --- | --- |
| `DraftPlan` | Goal, days per week, equipment, experience, constraints, session length. Returns a plan to review; not saved. Movements come only from the movement catalogue. |
| `RevisePlan(plan, instruction)` | Model-backed and checked. On a dissent the unchanged plan comes back. |
| `SavePlan`, `GetActivePlan`, `ListPlans`, `SetActivePlan` | Saving rebuilds the plan against the catalogue and makes it active. |
| `PlanFromImages` | Streams. Reads a written programme from photos; movements it cannot match are dropped. Not saved. |
| `SearchExercises` | Search the catalogue by text, body part and equipment. Show the returned attribution wherever results are listed. |
| `GetExerciseCues` | Written cues for movements, with coverage counts and a safety note. |
| `LogSet`, `ListSets` | One set as performed: reps, load, effort (1 to 10, 0 means not stated), warm-up flag, note. This is the only way a load enters the system. |
| `GetTrainingInsights` | The next session and per-muscle status, computed from logged sets. |
| `ExportSets(format)` | Your logged sets as `json` or `csv`. |

Each exercise in a plan has a `LoadSource` that says where its load came from: none, bodyweight, typed by the person, carried over from a logged session, or derived from a stated one-rep max.

## NutritionService

| Call | Notes |
| --- | --- |
| `DraftMealPlan` | Streams. Needs an active training plan, and a body mass in the request or profile. Targets are computed by the server, not by a model. Not saved. |
| `SaveMealPlan`, `GetActiveMealPlan`, `ListMealPlans`, `SetActiveMealPlan` | Saving makes the plan active. |
| `ListPantry`, `SavePantryItem`, `DeletePantryItem` | Pantry items hold values the person entered or confirmed from a label. |

## HabitService

| Call | Notes |
| --- | --- |
| `LogEvent(kind, value, occurred_at)` | Kinds: steps, workout, meal adherence (0.0 to 1.0), and ad-hoc steps the phone did not count. |
| `GetScore` | Habit score, streaks (current, longest, logged today, at risk), steps goal, points, level, next level cost, traits, skills, and the companion's form stage. |
| `SetStepsGoal` | Between 1,000 and 100,000. |
| `LevelUp` | Spends points on the next level. Refused when points are short or at the top level. |
| `RecordActivity`, `ListActivities` | A finished walk, run or ride: duration, distance, note. No route is kept. |

## ProfileService

| Call | Notes |
| --- | --- |
| `GetProfile`, `UpdateProfile` | `UpdateProfile` merges: only fields present are written. |
| `RecordBodyComposition`, `ListBodyComposition` | Scale and tape readings with their source (typed, read from a photo, or from Health Connect). Ratios such as waist-to-height are calculated by the server and are 0 unless every input is real. |
| `RecordWearableDay`, `ListWearableDays` | Sleep, activity and stress summaries for the person's local day. |
| `GetInnerContext`, `UpdateInnerContext` | The person's own baseline, stressors and strategies. Update replaces the whole record; an empty message clears it. |
| `ListKnowledge`, `EditKnowledge`, `ForgetKnowledge`, `ForgetAllKnowledge` | What Luna remembers, each fact with its source (stated or noticed). `ForgetAllKnowledge` needs a typed phrase. |
| `GetConscienceTrace`, `ListConscienceTraces` | The record of what the safety check did for one proposal and why, for the caller's own account only. |
| `GetChatBudget` | A paid account's remaining deeper server conversations today, and when the day resets. Read-only. |

## PetService

`SavePet` creates or updates a pet's descriptive fields (name, species, breed, birth date or age note, notes). Weights and vet events change only through `AddWeight`, `RemoveWeight`, `AddVetEvent` and `RemoveVetEvent`, so editing a name can never rewrite a history. Values are kept as typed and never converted. `GetVetSummary` returns a plain-text sheet built from the recorded entries only.

## MetaService

Read-only, and served by the Rust server only (the first, Go server answers "unimplemented"). It carries product text, never a person's data, and it is the way the app reads the labels it draws.

| Call | Notes |
| --- | --- |
| `ListAppMeta(locale, areas)` | The rows of the requested areas for one language, plus English as the fallback. `locale` is a language tag of which only the primary part counts; an empty list of areas means every area; an empty `locale` means every language. The reply carries a version tag (an ETag) so a client can cache and revalidate. |
| `GetAppMetaVersion` | Only the version tag that `ListAppMeta` would answer with, for a cheap revalidation. |

## Free tier, trial and paid plan

The plan is checked on the server before any handler runs.

| Account | What the API does |
| --- | --- |
| Free | Calls that run a server model are refused with `FailedPrecondition` and a plain reason: chat, server speech recognition, every `VisionService` photo and document call, `DraftPlan`, `RevisePlan`, `PlanFromImages` and `DraftMealPlan`. Chat is answered by the on-device model in the app. `LevelUp` is refused and `GetScore` withholds form and skills. |
| Free, 14 days after the account is first seen | Read-only. Every write and every model call is refused with the day the period ended. Signing in and out, every list and get, your history, saved plans, the catalogue, insights and `ExportSets` keep working. Reading, forgetting what Luna remembers, buying the paid plan and erasing the account stay allowed. |
| Paid | Server models, levels and forms. Chat has a daily allowance of deeper server conversations; when it is used, `server_budget_spent` is set and the app answers from the phone. |

A client should ask `WhoAmI` for the plan rather than assume it. If the plan cannot be read, the call is refused as `Unavailable` instead of guessing.

## Errors a client should expect

| Code | When |
| --- | --- |
| `Unauthenticated` | No session, or the session ended |
| `PermissionDenied` | The Google account is not approved |
| `FailedPrecondition` | A plan gate, a read-only account, or a missing precondition (no training plan yet, no body mass) |
| `InvalidArgument` | A value out of range or malformed |
| `NotFound` | Nothing there (no avatar selected, no plan yet, another account's id) |
| `Unavailable` | The model service is busy or unreachable, or storage could not be read. Retry later. |
| `DeadlineExceeded` | The model took longer than Luna waits |

The app shows a refusal's sentence as written. See [Troubleshooting](/luna/user-guide/troubleshooting).
