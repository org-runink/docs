---
type: API Reference
title: "Schedules (and the deprecated metering service)"
description: "SchedulesService keeps briefs (recurring and event-triggered fetches), brief suggestions and public-event triggers; MeteringService is deprecated."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 25
resource: "https://docs.runink.org/face/docs/developer-guide/api/metering-schedules/"
---

# Schedules (and the deprecated metering service)

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

`SchedulesService` keeps
the recurring fetches that the FACE app shows as **Briefs** (Fetch section). In the protos a
brief is a `Schedule`. `MeteringService` is deprecated: FACE does not charge by usage,
and every figure it returns is 0.

## Summary

| Service | RPC | Kind | Purpose |
| --- | --- | --- | --- |
| SchedulesService | **ListSchedules** | Unary | List schedules |
| SchedulesService | **CreateSchedule** | Unary | Create an active schedule |
| SchedulesService | **UpdateSchedule** | Unary | Replace a schedule's title, description and frequency |
| SchedulesService | **SetScheduleActive** | Unary | Pause or resume a schedule |
| SchedulesService | **DeleteSchedule** | Unary | Delete a schedule |
| SchedulesService | **ListBriefSuggestions** | Unary | Briefs suggested from the caller's own activity |
| SchedulesService | **DismissBriefSuggestion** | Unary | Dismiss a suggestion for the caller |
| SchedulesService | **ReviseBriefProposal** | Unary | Edit a chat-proposed brief before approval |
| SchedulesService | **ListPublicEventTopics** | Unary | Topics a public-event trigger can listen to |
| SchedulesService | **CheckPublicEvents** | Unary | Poll public events now (admin) |
| SchedulesService | **RunBriefFromPublicEvent** | Unary | Run a brief from one found event (admin) |

## MeteringService (deprecated)

Full name `semantics.v1.MeteringService`. Kept only so existing clients keep working; do not
build on it. `GetResourceUsage` returns 0 for every figure, with the reason in
`unmeasured_reason`: show that reason, never a 0 as a cost. `GetComputeBudget` and
`SetComputeBudget` read and set a legacy figure that gates nothing: a fetch is never refused
because of it, and `SetComputeBudget` refuses a reader.

## SchedulesService

Full name `semantics.v1.SchedulesService`.

A schedule triggers a fetch at a fixed interval. Its `title` is sent as the fetch command, and it
runs on the managed runner under a short-lived service-account session. Schedules are stored
durably and fire on the control plane only.

> **Note:** Firing a schedule runs a real fetch only when the operator has enabled scheduled execution on the
> deployment. Otherwise each due run is recorded as `<time> — skipped (execution disabled)`, with
> `last_run_success: false`, and `run_count` does not increase.

**Frequency.** `frequency` is free text. The server reads the interval from it, case-insensitively:

| Text contains | Interval |
| --- | --- |
| `6 hour` | 6 hours |
| `hour` | 1 hour |
| `dail` or `day` | 1 day |
| `week` | 1 week |
| `month` | 30 days |
| `custom` | 1 day |
| anything else, or empty | 1 hour |

The stored label is the text you sent, with its first letter capitalised and the rest lowercase.
On create, an empty `frequency` is labelled `Daily` but, per the table, fires **hourly**. Send an
explicit frequency.

If a run is still in progress when the schedule is next due, that interval is skipped.

**Event triggers.** A schedule whose **`trigger`** is `event` has no interval: it
runs when the connection's **data listener** has seen
`min_events` matching events, `debounce_seconds` after the first of them, at most once per
`cooldown_seconds`, and never while its previous run is in progress. The run is a fetch with
`trigger_type: TRIGGER_TYPE_EVENT` and `job_id` `event:<schedule id>:<first>-<last position>`;
the schedule's **`event_state`** records the events that fired it and the
run's transaction id. The fetch carries those events (`trigger_events`, with
`trigger_connection_id`); the runner reads the rows they name back and the run's analysis
reports, per rule, which of them conform or break it (`last_fire_rules`). Only the control
plane's event trigger can set `trigger_events`: a client-set value is cleared on receipt.
Creating or resuming an event schedule turns the connection's listener on; pausing or
deleting the last active one on that connection turns it off.

### ListSchedules

```proto
rpc ListSchedules(ListSchedulesRequest) returns (ListSchedulesResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** None beyond authentication.

Returns every schedule. The first time a new instance starts, it may already hold example
schedules.

#### Request: ListSchedulesRequest

No fields.

#### Response: ListSchedulesResponse

| Field | Type | Description |
| --- | --- | --- |
| `schedules` | `repeated` **`Schedule`** | All schedules. |
| `listeners` | `repeated` **`DataListenerMetering`** | Every connection whose data listener is on, with the state the runner last reported and the usage metered. Listing never dials the runner. |

### CreateSchedule

```proto
rpc CreateSchedule(CreateScheduleRequest) returns (Schedule);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `INVALID_ARGUMENT` if `title` is empty or the trigger is invalid (an unknown kind, no connection, a debounce outside 0–3600 s, a cooldown outside 60–86400 s, an operation other than `INSERT`, `UPDATE`, `DELETE` or `PRODUCE`). `NOT_FOUND` if the trigger names no connection on this instance.

Creates an **active** schedule whose first run is one interval from now. The id is a slug of the
title, with `-2`, `-3` and so on added when the slug is taken.

#### Request: CreateScheduleRequest

| Field | Type | Description |
| --- | --- | --- |
| `title` | `string` | Required. Also the fetch command the schedule runs. |
| `description` | `string` | Free-text description. |
| `frequency` | `string` | Interval text. See **Frequency**. Ignored for an event trigger. |
| `trigger` | **`ScheduleTrigger`** | Optional. Absent or `time` makes a time schedule. |
| `notify` | **`ScheduleNotify`** | Who the runs tell, and when. Unset means the schedule tells nobody. |
| `first_run_unix` | `int64` | When the first run fires, for a time schedule. It must fall after now and within one interval of it. 0 means one interval from now. Refused on an event trigger. |
| `persona_id` | `string` | The persona the brief is for. Empty means nobody in particular. |
| `connection_ids` | `repeated string` | The connections the brief reads. Each must be a connection on this instance (`INVALID_ARGUMENT` names one that is not). Empty means every connection, at each run. |
| `public_sources` | `PublicSourceChoice` | The public sources the brief reads (`source_ids`); each must be one `ConfigService.ListPublicSources` lists. Unset means the server's default at each run. |
| `suggestion_id` | `string` | The brief suggestion this schedule is saved from. The server finds it again in the caller's own activity and stores its provenance. A suggestion the caller was not offered is refused. |

#### Response

The created **`Schedule`**.

### UpdateSchedule

```proto
rpc UpdateSchedule(UpdateScheduleRequest) returns (Schedule);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `INVALID_ARGUMENT` if `title` is empty. `NOT_FOUND` if no schedule has `id`.

Replaces the title and description with the values sent, so an empty description clears it. An
empty `frequency` keeps the current one. If the frequency changes and the schedule is active, the
next run is one new interval from now. The run history and the active flag cannot be changed
here.

#### Request: UpdateScheduleRequest

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | The schedule to edit. |
| `title` | `string` | Required. New title. |
| `description` | `string` | New description. Replaces the old one. |
| `frequency` | `string` | New interval text. Empty keeps the current frequency. |
| `trigger` | **`ScheduleTrigger`** | Optional. Changing the trigger discards events counted under the old one. |
| `notify` | **`ScheduleNotify`** | Replaced like the other fields. Unset means the schedule tells nobody. |
| `persona_id` | `string` | Replaced. Empty means nobody in particular. |
| `connection_ids` | `repeated string` | Replaced. Empty means every connection, at each run. |
| `public_sources` | **`PublicSourceChoice`** | Replaced like every other field: unset = the server's default. |

#### Response

The updated **`Schedule`**.

### SetScheduleActive

```proto
rpc SetScheduleActive(SetScheduleActiveRequest) returns (Schedule);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `NOT_FOUND` if no schedule has `id`.

Resuming schedules the next run one interval from now. Pausing clears the next run
(`next_run_unix: 0`, `next_run: "Manual Resume Req."`).

#### Request: SetScheduleActiveRequest

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | The schedule. |
| `active` | `bool` | `true` to resume, `false` to pause. |

#### Response

The updated **`Schedule`**.

### DeleteSchedule

```proto
rpc DeleteSchedule(DeleteScheduleRequest) returns (DeleteScheduleResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** None. An unknown id returns `success: false`.

#### Request: DeleteScheduleRequest

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | The schedule to delete. |

#### Response: DeleteScheduleResponse

| Field | Type | Description |
| --- | --- | --- |
| `success` | `bool` | `true` if a schedule was deleted. |

### Brief suggestions

A brief can be suggested from a person's own recent activity. Suggestions are built from the
caller's own recent chat turns and fetch questions, each generalised by a fixed template (no
model) and carrying the words it came from. A brief already saved, or dismissed by this person,
is not suggested again. To save one, call `CreateSchedule` with `suggestion_id`. All three RPCs
below are open to any signed-in role: the handler scopes them to the caller.

#### ListBriefSuggestions

```proto
rpc ListBriefSuggestions(ListBriefSuggestionsRequest) returns (ListBriefSuggestionsResponse);
```

| Request field | Type | Description |
| --- | --- | --- |
| `limit` | `int32` | At most this many. Default 5, at most 10. |

| Response field | Type | Description |
| --- | --- | --- |
| `suggestions` | `repeated BriefSuggestion` | Each has `id` (stable for the same topic and persona; what a dismissal and a save name), `question`, `topic` (`claims`, `fulfilment`, `routes`, `inventory`, `trade`, `hazmat` or `market`), `frequency` (`Daily`, `Weekly` or `Monthly`), `persona_id`, and its provenance: `source_kind` (`chat` or `fetch`), `source_text` and `source_unix`. |
| `unread` | `repeated string` | An activity source that could not be read, in words. The list is then what the others gave, and says so. It is never "no activity". |

#### DismissBriefSuggestion

```proto
rpc DismissBriefSuggestion(DismissBriefSuggestionRequest) returns (DismissBriefSuggestionResponse);
```

Remembers, for the caller only, that a suggestion is not wanted. Request: `suggestion_id`.
Response: `dismissed`.

#### ReviseBriefProposal

```proto
rpc ReviseBriefProposal(ReviseBriefProposalRequest) returns (ActionCard);
```

Applies the person's edits (cadence, time, persona and channel) to a brief the chat proposed
(`ActionCard.brief_proposal`) before they approve it. Only the person it was proposed to may
revise it. Nothing is scheduled here. Request: `action_id` and `proposal`.

### Public events

A schedule with an event trigger whose `source` is `public_event` listens to public events (news and Federal Register documents) and runs when one is
relevant to the estate. The work is done by the tenant's managed runner and metered as compute
units. Every event carries its source's publisher, licence and terms.

| RPC | Auth | What it does |
| --- | --- | --- |
| `ListPublicEventTopics` | Any signed-in role | The topics a public-event trigger can listen to (`id`, `label`, `terms`), each source's publisher, licence and terms, and the default relevance threshold. |
| `CheckPublicEvents` | Org admin | Polls the listener now and returns the events relevant to this estate (`relevant`, best first), or, when none is, the closest misses with their scores. Request: `topics` (empty means every topic) and `relevance_threshold` (0 means the default). If the listener cannot check, `refused` says why. |
| `RunBriefFromPublicEvent` | Org admin | Runs a public-event brief from one event a check found. Request: `schedule_id` (empty means the only active one) and `event_id`. Response: the `schedule` and an `outcome`. |

## Messages

### Schedule

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Schedule id, a slug of the title. |
| `title` | `string` | Title. Also the fetch command. |
| `description` | `string` | Description. |
| `frequency` | `string` | Frequency label. |
| `next_run` | `string` | Human-readable next-run label, for example `in 6h`. |
| `last_run_success` | `bool` | Whether the last run succeeded. |
| `active` | `bool` | Whether the schedule fires. |
| `interval_seconds` | `int64` | Interval the executor uses. |
| `next_run_unix` | `int64` | Next due time. 0 when paused. |
| `last_run` | `string` | Human-readable last-run label, with `— failed` or `— skipped (execution disabled)` appended when relevant. |
| `run_count` | `int64` | Runs attempted. Skipped runs are not counted. |
| `trigger` | **`ScheduleTrigger`** | `time` or `event`, with the event condition. |
| `event_state` | **`ScheduleEventState`** | For an event trigger: what is pending and what fired it last. |
| `notify` | **`ScheduleNotify`** | Who the runs tell, and when. Unset, or every channel off, means nobody is told. |
| `last_notify` | **`ScheduleNotifyOutcome`** | What the last run's notice did. |
| `persona_id` | `string` | The persona the brief is for. Empty for nobody in particular. |
| `connection_ids` | `repeated string` | The connections the brief reads. Empty means every connection the instance has when the run fires. An event brief also reads its trigger's connection, first. |
| `connection_names` | `map<string, string>` | The names of those connections when the brief was saved (id to name), so a run can name one that has since gone. |
| `public_sources` | **`PublicSourceChoice`** | The public sources the brief reads (PublicSourceChoice); unset = the server's default at each run. |
| `provenance` | **`BriefProvenance`** | Where the brief came from (BriefProvenance): suggested by FACE from the person's activity and saved by them, or created from the chat. |

### ScheduleNotify

A brief's "tell me" setting. The notice goes to the numbers set in Settings › Integrations ›
Channels, and by email from the mailbox connected there.

| Field | Type | Description |
| --- | --- | --- |
| `whatsapp` | `bool` | Legacy. WhatsApp is no longer a FACE channel and the app no longer offers it; the field remains on the wire only so older saved briefs still load. Do not set it. |
| `call` | `bool` | Place a call. |
| `email` | `bool` | Email the notice from the instance's own mailbox to that mailbox's address. |
| `condition` | `string` | When to tell: `always` (the default), `decisions` (the run drafted at least one Twins decision), `approval` (at least one decision needs a person's approval), or `at_stake` (a decision states at least `min_at_stake` dollars at stake; a decision stating none never counts). |
| `min_at_stake` | `double` | The threshold for `at_stake`. |

### ScheduleNotifyOutcome

What the last run flagged and what its notice did.

| Field | Type | Description |
| --- | --- | --- |
| `transaction_id` | `string` | The run. |
| `status` | `string` | `waiting` (the run has not finished), `sent`, `partly_sent`, `not_needed` (the condition did not hold) or `not_sent`. |
| `detail` | `string` | Why, in words. |
| `at_unix` | `int64` | When. |
| `measured` | `bool` | `false` means the run's decisions could not be read. The counts below are then 0 and mean "not measured", never "none". |
| `decisions` | `int32` | Pending Twins decisions the run drafted. |
| `needs_approval` | `int32` | Of those, how many need a person's approval. |
| `at_stake_stated` | `bool` | `false` means no decision stated an amount at stake. |
| `max_at_stake` | `double` | The largest amount at stake a decision stated. |
| `channels` | `repeated ScheduleNotifyChannel` | One entry per channel: `channel` (`call` or `email`; a legacy `whatsapp` value can appear on briefs saved before the channel was removed), `sent` (the carrier or mail provider accepted it; not proof of delivery) and `detail`. |

### ScheduleTrigger

| Field | Type | Description |
| --- | --- | --- |
| `kind` | `string` | `time` (the default) or `event`. |
| `connection_id` | `string` | Event: the connection whose data listener feeds the schedule. |
| `min_events` | `int64` | Event: matching events needed for a run. Default 1. |
| `debounce_seconds` | `int64` | Event: wait this long after the first pending event. 0–3600. |
| `cooldown_seconds` | `int64` | Event: at least this long between two runs. 60–86400, default 600. |
| `match_source` | `string` | Event: only tables or topics starting with this, case-insensitive. Empty counts every source. |
| `match_op` | `string` | Event: `INSERT`, `UPDATE`, `DELETE` or `PRODUCE`. Empty counts every operation. |
| `source` | `string` | Event: what feeds it. `data` (the default, also empty) is the connection's data listener. `public_event` is the public-event listener, which polls licensed public sources (GDELT and the US Federal Register) and passes on each event whose relevance to this instance's estate reaches `relevance_threshold`. For `public_event`, `connection_id`, `match_source` and `match_op` are unused. |
| `topics` | `repeated string` | `public_event`: the topics listened to (ids from `ListPublicEventTopics`). Empty means every topic. |
| `relevance_threshold` | `int32` | `public_event`: the relevance (0-100) an event must reach. 0 means the default, 50. |

### ScheduleEventState

| Field | Type | Description |
| --- | --- | --- |
| `pending_events` | `int64` | Matching events waiting for a run. |
| `first_pending_unix` | `int64` | When the first of them arrived. |
| `last_fired_unix` | `int64` | When the schedule last fired. 0 if never. |
| `last_fire_events` | `int64` | How many events fired it. |
| `last_fire_sample` | `repeated` **`DataEvent`** | The events that fired it, at most 25 (the first and the newest), oldest first. |
| `last_fire_transaction_id` | `string` | The run's analysis transaction id. |
| `last_fire_outcome` | `string` | `running`, `ran`, `skipped: …` or `failed: …`; once the analysis has finished, `ran; analysed: …` or `ran; analysis produced nothing: …`. |
| `last_fire_rules` | `repeated` **`EventRuleResult`** | The rule results the run's analysis attributed to the triggering rows. Empty until it finishes. |
| `last_fire_rows` | `repeated` **`TriggerRowRef`** | The rows the runner read back for the run. |
| `last_fire_job_id` | `string` | The run's `job_id`. |
| `last_fire_actions_measured` | `bool` | What the last run put on Actionable Twins: its action cards, counted once its Twins agent ended. |
| `last_fire_actions` | `int32` | Reported with `last_fire_actions_measured`. What the last run put on Actionable Twins: its action cards, counted once its Twins agent ended. |
| `last_fire_actions_note` | `string` | Reported with `last_fire_actions_measured`. What the last run put on Actionable Twins: its action cards, counted once its Twins agent ended. |
| `pending_public_events` | `repeated` **`PublicEvent`** | A public-event trigger (ScheduleTrigger.source "public_event"): the relevant events waiting for the debounce, newest last, and what fired the last run: the event, the estate terms it matched, the questions inferred from them and what the run answered. |
| `last_fire_public` | **`PublicEventFire`** | Last fire public. The proto gives no further description. |
| `public_polled_unix` | `int64` | The public-event listener's last poll on the managed runner: when, and what it said (events read, metering), or why it could not poll. |
| `public_listener_note` | `string` | Reported with `public_polled_unix`. The public-event listener's last poll on the managed runner: when, and what it said (events read, metering), or why it could not poll. |

### EventRuleResult

One rule result attributed to the rows that fired a run. Only keys that were triggering rows
are kept; a rule that cites none is not listed.

| Field | Type | Description |
| --- | --- | --- |
| `rule_id` | `string` | The rule's id, as on the Why page. |
| `name` | `string` | The rule's name. |
| `category` | `string` | For example `Finance`. |
| `status` | `string` | `Aligned`, `Drift`, `Shadow` or `Missing`. |
| `severity` | `string` | The rule's severity. |
| `logic_plain_english` | `string` | What the rule says. |
| `evidence_keys` | `repeated string` | Keys of the triggering rows the result is about. |

### TriggerRowRef

| Field | Type | Description |
| --- | --- | --- |
| `table` | `string` | `schema.table`. |
| `key_column` | `string` | The business-key column. |
| `key` | `string` | The key. |
| `found` | `bool` | `false`: no row has that key any more (deleted, or pruned since). |

### DataEvent

One change a data listener saw: its coordinates, never its values.

| Field | Type | Description |
| --- | --- | --- |
| `index` | `int64` | The listener's own count of this event since it started on the runner. |
| `position` | `string` | A ledger sequence number, or `topic:partition:offset`. |
| `source` | `string` | Table or topic. |
| `op` | `string` | `INSERT`, `UPDATE`, `DELETE`, or `PRODUCE` for Kafka. |
| `key` | `string` | The row's business key, or the record's key. |
| `key_column` | `string` | The column `key` is a value of. Empty for a Kafka record. |
| `at_unix_ms` | `int64` | When the change happened, by the source's clock. |
| `bytes` | `int64` | Bytes read for this event. |

### DataListenerMetering

| Field | Type | Description |
| --- | --- | --- |
| `connection_id`, `connection_name` | `string` | The connection. |
| `status` | `DataListenerStatus` | The runner's last report: `state` (`starting`, `listening`, `degraded`, `not_listening`, `disabled`), `reason`, `mechanism`, `last_event_unix_ms`, `position`. |
| `events_metered`, `bytes_metered`, `listening_seconds_metered` | `int64` | Cumulative across runner restarts. Events and seconds are recorded in the usage ledger as `listener_events` and `listener_seconds`. |
| `billed_to` | `string` | The purchaser account the usage is recorded against, or `platform`. |
| `polled_unix` | `int64` | When the runner last reported. |
| `metering_note` | `string` | Why the usage is not attributed to a purchaser, when it is not. |
