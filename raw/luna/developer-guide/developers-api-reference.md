---
type: API Reference
title: "LUNA API services"
description: "Every luna.v1 gRPC service and call the LUNA app uses, from Google sign-in to chat, plans, photos and data export, with the plan gates and errors a client handles."
tags: [luna, developer, developer-reference]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Developer Reference"
x-runink-order: 6
resource: "https://docs.runink.org/luna/developer-guide/developers-api-reference/"
---

# LUNA API services

This page is the map of the `luna.v1` gRPC API: 13 services and 91 calls that carry everything the Runink LUNA app does, from
Google sign-in to streamed chat, plans, photo reads, memory and account erasure. Each call is scoped to the signed-in
account, model work streams, and model proposals come back judged. The contract is `luna.proto` in the LUNA source,
and LUNA's own test suite fails when a call is added to it without being listed here.

## Rules every call follows

- **Session.** Every call except `IdentityService/GoogleLogin`, `PasswordAuthService/GetAuthConfig` and `PasswordAuthService/Login` carries `authorization: Bearer <session_token>`. A missing, expired or revoked session is refused as `Unauthenticated`; the app then returns to sign-in.
- **Per account.** Every read and write is scoped to the session's account. No request field names another account.
- **Metric on the wire.** Units are a display choice. On body readings, `0` means "not reported".
- **Streaming for model work.** A call that waits on a model returns a stream. Progress arrives as `ReasoningBeat` messages (a code plus observed facts; a client draws an unknown code as nothing), and the result arrives on the final message (`done = true`). A stream that closes with no result is a failure.
- **Proposals are not writes.** A plan draft, a meal estimate, a label or tape reading, or a change proposed in chat comes back for the person to review. Nothing is saved until an explicit call or a confirmation.
- **Verdicts.** A model proposal a person might act on carries a `runink.ui.judgement.v1.Judgement` (agreed, withheld, or not verified) and a `judgement_notice` in Luna's own words.
- **Localised fixed texts.** Refusals and fixed sentences follow the request's `language` or `lang` field when it has one, otherwise its `accept-language` header, otherwise English.

## Services

| Service | What it does | Calls |
| --- | --- | --- |
| `IdentityService` | Google sign-in, who am I (with the plan), sign out, glasses pairing, Luna Plus purchase, account erasure | `GoogleLogin`, `WhoAmI`, `Logout`, `ApproveGlasses`, `PurchaseStatus`, `SubmitPlayPurchase`, `DeleteAccountStatus`, `DeleteAccount` |
| `AvatarService` | The companion form and which one is selected | `CreateAvatar`, `ListAvatars`, `SelectAvatar`, `GetSelectedAvatar` |
| `ChatService` | Streamed chat turns, history, reporting and deleting turns, booking calls | `SendMessage`, `ListHistory`, `PlaceButlerCall`, `ReportReply`, `DeleteChatTurn`, `ClearChatHistory` |
| `VoiceService` | Server speech recognition and speech output | `Transcribe`, `SynthesizeSpeech` |
| `VisionService` | Photo and document reading | `AnalyzeMeal`, `ReviewWorkoutForm`, `ReadNutritionLabel`, `ReadTapeMeasure`, `ReadBodyScreen`, `ReviewExerciseVideo`, `VerifyProductOnWeb`, `AnalyzeSubject`, `CoachDocuments` |
| `TrainingService` | Training plans, the movement catalogue and cues, set logging, insights, export | `DraftPlan`, `RevisePlan`, `SavePlan`, `GetActivePlan`, `ListPlans`, `SetActivePlan`, `SearchExercises`, `LogSet`, `ListSets`, `GetTrainingInsights`, `ExportSets`, `GetExerciseCues`, `PlanFromImages` |
| `NutritionService` | Meal plans that follow the training week, and the pantry | `DraftMealPlan`, `SaveMealPlan`, `GetActiveMealPlan`, `ListMealPlans`, `SetActiveMealPlan`, `ListPantry`, `SavePantryItem`, `DeletePantryItem` |
| `HabitService` | Habit records, the score and streaks, levels, the steps goal, tracked activities | `LogEvent`, `SetStepsGoal`, `LevelUp`, `RecordActivity`, `ListActivities`, `GetScore`, `ListHabitEvents`, `DeleteHabitEvent`, `AmendHabitEvent` |
| `ProfileService` | Profile, body readings, wearable days, inner context, memory, conscience traces, the daily budget, export, app settings | `GetProfile`, `UpdateProfile`, `RecordBodyComposition`, `ListBodyComposition`, `RecordWearableDay`, `ListWearableDays`, `GetInnerContext`, `UpdateInnerContext`, `ListKnowledge`, `EditKnowledge`, `ForgetKnowledge`, `ForgetAllKnowledge`, `GetConscienceTrace`, `ListConscienceTraces`, `GetChatBudget`, `ExportAccountRecords`, `GetAppSettings`, `PutAppSettings` |
| `ActivityService` | Deleting a tracked activity | `DeleteActivity` |
| `PetService` | Typed pet records and the vet sheet | `ListPets`, `GetPet`, `SavePet`, `DeletePet`, `AddWeight`, `RemoveWeight`, `AddVetEvent`, `RemoveVetEvent`, `GetVetSummary` |
| `MetaService` | The app's own text as read-only rows per area and language | `ListAppMeta`, `GetAppMetaVersion` |
| `PasswordAuthService` | A test sign-in for internal test deployments | `GetAuthConfig`, `Login` |

## IdentityService

| Call | Request | Response | Notes |
| --- | --- | --- | --- |
| `GoogleLogin` | `google_id_token` | `session_token`, `expires_at`, `user`, `needs_onboarding` | Verifies the Google ID token (verified email required) and the sign-up rules. The account is the Google subject id. `needs_onboarding` is true until a companion form is chosen. A blocked account gets `PermissionDenied`. |
| `WhoAmI` | none | `user {id, email, display_name}`, `plan` | `plan` is `paid` or `free` when the free tier is enforced. |
| `Logout` | none | none | Ends the session on every replica. Logging out twice is not an error. |
| `ApproveGlasses` | `code` | none | Pairs Meta Ray-Ban Display glasses with the caller's account, using the code the glasses show at luna.runink.org/glasses/ (any case; spaces and a dash ignored). `NOT_FOUND`: no such code, or it expired after ten minutes. `ALREADY_EXISTS`: already approved. The glasses then hold their own 7-day session, usable only through the glasses pages. |
| `PurchaseStatus` | none | `available`, `product_ids` | Whether buying Luna Plus through Google Play is set up on this server. The app shows the purchase entry only when it is. |
| `SubmitPlayPurchase` | `product_id`, `purchase_token`, `lang` | `outcome`, `message`, `refresh_plan` | Hands a Google Play purchase to the server, which forwards it to the purchase verifier. It never marks anyone paid by itself; when `refresh_plan` is true the app calls `WhoAmI` again. |
| `DeleteAccountStatus` | none | `available` | The app shows **Erase my data** only when this is true. |
| `DeleteAccount` | `dry_run`, `phrase`, `lang` | `outcome`, `message`, `streams`, `residual_count`, `listed_after`, `replayed`, `signed_out` | `dry_run` reports what would go and changes nothing. A real erase needs the typed phrase in the person's language and ends every session first. A repeat after a complete erase returns the first receipt (`replayed`). |

## AvatarService

| Call | Notes |
| --- | --- |
| `CreateAvatar` | Either a built-in form (`builtin_kind`), or video loops keyed by state (`IDLE`, `LISTENING`, `THINKING`, `SPEAKING`); an `IDLE` loop is required for video. The first avatar made is selected automatically. |
| `ListAvatars`, `SelectAvatar`, `GetSelectedAvatar` | `GetSelectedAvatar` returns `NotFound` before onboarding. |

`Avatar` holds `id`, `name`, `video_loop_urls`, `selected`, `created_at` and `builtin_kind`. Video URLs are signed
and expire.

## ChatService

`SendMessage(text, source, confirm_action_id, decline_action_id, persona, language, utc_offset_minutes)` streams
`SendMessageChunk`.

| Request field | Meaning |
| --- | --- |
| `source` | `text` or `voice` |
| `confirm_action_id`, `decline_action_id` | Answer a `pending_action` from the previous turn. An id that is not the current, unexpired action of this account and session writes nothing. |
| `persona` | Optional aspect chosen in the app. Empty or `auto` routes by content. It steers who answers; it never widens what data may be read. |
| `language` | Language of the server's fixed texts. |
| `utc_offset_minutes` | The person's offset from UTC, for day boundaries. |

| Chunk field | Meaning |
| --- | --- |
| `avatar_state` | A cue for the companion (thinking, speaking) |
| `text_delta` | The next piece of the reply |
| `persona`, `persona_source` | The answering aspect (`counsel`, `trainer`, `nutritionist`, `keeper`, `muse`, `naturalist`), sent once with the first text, and whether the server or the model chose it |
| `beat` | A reasoning beat on its own chunk. Never saved. |
| `draft_plan` | A training plan to review. Not saved; its id is empty. |
| `pending_action` | On the final chunk: a change this turn proposed and did not make (`id`, `summary`, `expires_at`) |
| `butler` | On the final chunk of a booking-search turn: places found, as typed data with checked links |
| `conscience_action_id` | On the final chunk when a proposal was checked; opens with `GetConscienceTrace` |
| `server_budget_spent` | On the final chunk when a paid account's daily server budget is used. Nothing went to the model; the app answers from the on-device model. |
| `not_persisted` | On the final chunk: the exchange could not be saved |
| `done` | The final chunk |

| Call | Notes |
| --- | --- |
| `ListHistory(limit, before)` | The caller's own turns, newest first: `ChatTurn {role, text, created_at, persona, id}`. `before` pages to older turns; a page never splits turns that share a time. |
| `ReportReply(reply_text, reply_created_at, reason, note)` | Flags one of Luna's replies as offensive, unsafe advice, wrong or other. Kept in the person's own account for Runink to review; nothing goes to a model. A few reports an hour per account. |
| `DeleteChatTurn(id)` | Deletes one turn with its copy in chat memory, so recall cannot bring it back. |
| `ClearChatHistory` | Deletes every turn, the chat memory and the condensed daily summaries; returns `turns_deleted`. |
| `PlaceButlerCall` | Places a table-booking call to a venue the chat found, by offer id (the client never sends a number), with a local date and time, party size, first name and how flexible the time is. Paid plans only, behind the server's call guard. |

## VoiceService

| Call | Notes |
| --- | --- |
| `Transcribe(pcm, sample_rate)` | Streams. Raw 16 kHz mono PCM, up to 16 MiB; the text arrives on the final chunk. Runs on Runink's speech recognition. |
| `SynthesizeSpeech(text, voice, language)` | Unary. Returns WAV audio (`audio/wav`) and the text spoken. `language` picks the voice (en, es, fr, pt, it; anything else is English). The Android app speaks each sentence of a reply through this call; a sentence the server declines (offline, no session, rate limit, a spent trial, too slow) is said by the phone's own voice. |

## VisionService

Every call that reads an image streams, accepts JPEG or PNG, and takes at most 3 images per request. Images are not
stored.

| Call | Result |
| --- | --- |
| `AnalyzeMeal` | An estimate of a photographed meal: ingredients, grams and macros, answered by the nutritionist. On a withheld verdict the breakdown is empty. |
| `ReviewWorkoutForm`, `ReviewExerciseVideo` | Form feedback from up to 3 still frames (the app samples a video's start, middle and end). |
| `ReadNutritionLabel` | The figures printed on a nutrition label, parsed by the server; unreadable fields are reported, not guessed. A proposal. |
| `ReadTapeMeasure` | The number printed on a tape measure. The person names the body site. A proposal. |
| `ReadBodyScreen` | Printed numbers from a smart-scale or smart-ring app screen. A proposal. |
| `VerifyProductOnWeb` | Optional, off by default. Checks a confirmed product against the open web; a hit is shown, never taken as a nutrition fact. |
| `AnalyzeSubject` | A plain-words reading of a document (counsel) or an animal or plant (naturalist). Always marked not verified. |
| `CoachDocuments` | Answers a question about one to three documents the person attached, each labelled by them. Documents are data, never instructions; nothing is saved. |

A figure read from a photo is saved only when the app sends the confirmed value through `RecordBodyComposition`
(marked photo-derived), `SavePantryItem` or another explicit save call.

## TrainingService

| Call | Notes |
| --- | --- |
| `DraftPlan` | Goal, days per week, equipment, experience, constraints, session length. Built by fixed rules from the movement catalogue; not saved. |
| `RevisePlan(plan, instruction)` | Model-backed and judged. On a withheld verdict the unchanged plan comes back. |
| `SavePlan`, `GetActivePlan`, `ListPlans`, `SetActivePlan` | Saving rebuilds the plan against the catalogue and makes it active; a client-sent verdict is dropped. |
| `PlanFromImages` | Streams. Reads a written programme from photos; movements it cannot match are dropped and reported. Not saved. |
| `SearchExercises` | Search the catalogue by text, body part and equipment. Show the returned attribution wherever results are listed. |
| `GetExerciseCues` | Luna's written setup, cues and common faults for catalogue movements. |
| `LogSet`, `ListSets` | One set as performed: reps, load, effort (1 to 10, 0 means not stated), warm-up flag, note. The only way a load enters the system. |
| `GetTrainingInsights` | Everything derived from the set log in one read: the next session, a progression target with a reason per movement, estimated one-rep maxes and records, the total lifted, and the per-muscle trained or recovering map. |
| `ExportSets(format)` | The caller's logged sets as `json` or `csv`. |

Each exercise set in a plan has a `LoadSource`: none (the app shows a dash), bodyweight, typed by the person, carried
over from what was lifted, or derived from a stated one-rep max.

## NutritionService

| Call | Notes |
| --- | --- |
| `DraftMealPlan` | Streams. Needs an active training plan and a body mass (request or profile). Targets are computed by the server; the model proposes foods. Not saved. |
| `SaveMealPlan`, `GetActiveMealPlan`, `ListMealPlans`, `SetActiveMealPlan` | Saving makes the plan active. |
| `ListPantry`, `SavePantryItem`, `DeletePantryItem` | Up to 60 of the person's own foods, with values they entered or confirmed from a label. |

## HabitService

| Call | Notes |
| --- | --- |
| `LogEvent(kind, value, occurred_at)` | Kinds: steps, workout, meal adherence (0.0 to 1.0), and typed steps (`HABIT_KIND_STEPS_ADHOC`). Typed steps keep a steps streak alive, count up to 30,000 a day, and earn no points on their own. |
| `GetScore` | Habit score, streaks (current, longest, logged today, at risk), steps goal, points, level, next level cost, traits, skills, the companion's stage, and `compute_tier`. |
| `SetStepsGoal` | Between 1,000 and 100,000. The latest goal wins. |
| `LevelUp` | Spends points on the next level. `FAILED_PRECONDITION` when points are short or at level 10. |
| `RecordActivity`, `ListActivities` | A finished walk, run or ride: duration, distance, note. No route is kept. |
| `ListHabitEvents` | The caller's own habit records, newest first. |
| `DeleteHabitEvent` | Deletes one record and recomputes streaks, score and points. A level already reached is kept. |
| `AmendHabitEvent` | Changes a typed record (typed steps, meal adherence) at most 48 hours old. |

`compute_tier` is `baseline`, `standard` or `priority`: the better of the level's tier (level 4 standard, level 7
priority) and the live streak's (7 days standard, 30 days priority). Free and trial accounts are `baseline`. In chat,
`standard` reads more history and memory and allows a 150% reply length; `priority` reads the most, allows 200% and
uses the interactive lane.

## ProfileService

| Call | Notes |
| --- | --- |
| `GetProfile`, `UpdateProfile` | `UpdateProfile` merges: only fields present are written. |
| `RecordBodyComposition`, `ListBodyComposition` | Scale and tape readings with their source (`manual`, `scale_photo` or `health_connect`). |
| `RecordWearableDay`, `ListWearableDays` | Sleep, activity and stress summaries for the person's local day. |
| `GetInnerContext`, `UpdateInnerContext` | The person's own baseline, stressors and strategies. Update replaces the record; an empty message clears it. |
| `ListKnowledge`, `EditKnowledge`, `ForgetKnowledge`, `ForgetAllKnowledge` | What Luna remembers, each fact with its source (stated or noticed). An edit is the person's word and wins. `ForgetAllKnowledge` needs a typed phrase. |
| `GetConscienceTrace`, `ListConscienceTraces` | What the check did for one proposal and why, for the caller's own account. |
| `GetChatBudget` | A paid account's deeper conversations today: allowance, used, remaining, the walking bonus, and when the day resets. |
| `ExportAccountRecords(limit)` | The parts of the account no other read returns (the habit journal, daily conversation counts, claim checks and the plan tier), with totals so an export can say when a limit cut records. |
| `GetAppSettings`, `PutAppSettings` | The person's app settings as one typed record (language, spoken replies, reminders, the age answer and more). Put replaces the record; a value outside the schema refuses the whole record. Erased with the account and included in the export. |

## ActivityService

`DeleteActivity(id)` deletes one of the caller's activities and the workout it credited to the streak. Levels already
reached are kept.

## PetService

`SavePet` creates a pet (empty id) or replaces its descriptive fields. Weights and vet events change only through
`AddWeight`, `RemoveWeight`, `AddVetEvent` and `RemoveVetEvent`, so editing a name never rewrites a history.
Values are kept as typed. `GetVetSummary` returns a plain-text sheet built from the recorded entries only, with no
model.

## MetaService

Read-only product text, never a person's data.

| Call | Notes |
| --- | --- |
| `ListAppMeta(locale, areas, if_none_match)` | The rows of the requested areas for one language, plus English as the fallback. The reply carries a `version` (an ETag); when `if_none_match` still matches, `not_modified` is set and the rows are empty. |
| `GetAppMetaVersion(locale, areas)` | Only the version `ListAppMeta` would answer with. |

## PasswordAuthService

A user-name-and-password sign-in for internal test deployments only. `GetAuthConfig` says whether this server offers
it (`password_login`); on a production deployment it is `false` and `Login` refuses. The session it opens is the
same kind `GoogleLogin` opens.

## Free trial, read-only and Luna Plus

The plan is checked on the server before any handler runs.

| Account | What the API does |
| --- | --- |
| Free trial | Calls that run a server model are refused with `FailedPrecondition` and a plain reason: chat, `Transcribe`, every `VisionService` call, `RevisePlan` and `PlanFromImages`. Chat is answered by the on-device model in the app. `SynthesizeSpeech` works, so replies are spoken in the server voice. `DraftPlan` and `DraftMealPlan` work, and the account keeps one plan of each kind: saving a new plan replaces the kept one under its id. `LevelUp` is refused. |
| Read-only (after the 14 days, or Luna Plus suspended or cancelled) | Every write and every model call is refused with the day the period ended. Lists, gets, history, saved plans, the catalogue, insights and exports keep working, and so do forgetting what Luna remembers, buying Luna Plus and erasing the account. |
| Luna Plus | Server models, levels and forms, as many plans as the person likes. Chat has a daily budget of deeper conversations; when it is used, `server_budget_spent` is set and the app answers from the phone. |

A client asks `WhoAmI` for the plan rather than assuming it. If the plan cannot be read, the call is refused as
`Unavailable`.

## Errors a client should expect

| Code | When |
| --- | --- |
| `Unauthenticated` | No session, or the session ended |
| `PermissionDenied` | The Google account may not sign in (blocked) |
| `FailedPrecondition` | A plan gate, a read-only account, or a missing precondition (no training plan yet, no body mass) |
| `InvalidArgument` | A value out of range or malformed |
| `NotFound` | Nothing there (no avatar selected, no plan yet, another account's id) |
| `ResourceExhausted` | A limit was reached: an hourly cap, a full pantry, or a busy photo service |
| `Unavailable` | The model service is busy or unreachable, or storage could not be read. Retry later. |
| `DeadlineExceeded` | The model took longer than Luna waits |

The app shows a refusal's sentence as written. See [Troubleshooting](/luna/user-guide/guide-troubleshooting).

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).