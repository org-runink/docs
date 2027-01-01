---
type: API Reference
title: "Marketing services: channels, journeys, autonomy, experiments and presence"
description: "Developer reference for the pulse.crm.v1 marketing services: email deliverability and the SMS channel, journeys, autonomy with the kill switch, the weekly owner report and recap, the month calendar, experiments and presence. Not every deployment serves it."
tags: [pulse, developer, api-reference, marketing]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-group: "API Reference"
x-runink-order: 22
resource: "https://docs.runink.org/pulse/developer-guide/api-marketing/"
---

# Marketing services: channels, journeys, autonomy, experiments and presence

The marketing-automation services of PULSE: email deliverability and the SMS channel, journeys, autonomy levels with the kill switch and the weekly owner report, experiments and creative learning, and presence (landing forms, reviews, competitor watch, search and answer visibility). Package **`pulse.crm.v1`**. The least role of each method is in its table.

## Read this first: not every deployment serves these services

- **A deployment may not serve these services.** Autonomy, experiments and creative learning are mounted only when the server has its sealed app root; channels and journeys answer `Unavailable` until their storage and carriers are wired, and presence needs the sealed app root too. A call to a service that is not served answers `Unimplemented` or `Unavailable`, and the app shows "Not available on this server yet, or the server cannot be reached right now."
- **The screens exist.** Settings has **Autonomy and approvals** (levels, the kill switch, the guardrails and audit, and the weekly owner report). The app has screens titled **Email deliverability**, **Messages and templates**, **Journeys**, **Consent and quiet hours** and **Source to revenue**. On a server that does not serve the API they show the line above, not data.
- **Consent records** are not documented here: that contract is in review and is not on the main branch.

## Conventions

- **Nothing is sent by itself.** A message, a review request or a weekly report is prepared and waits for a person's approval when the autonomy level says so. It goes out only after the kill switch, the level, the brand and legal guardrails, consent, the caps and an audit record all agree; consent and suppression are checked again at delivery. A voice call says it is an AI first.
- **Autonomy defaults.** Every outward act waits for a person, there is no spending cap (so nothing is spent), and nothing is halted. The levels are the platform's loop levels: L0 draft, L1 report only, L2 assisted, L3 unattended. A loop's own ceiling can only be raised in code, never through this API.
- **Not measured is not zero.** A measure that cannot be read says `measured = false` (or `not-measured`) and why. A page is read only through the shared crawler, which honours robots.txt.
- **Experiments** are written down before they run, split deterministically, and never decided early: until every variant has its sample the answer is "not enough data", never a leader. A winner is a proposal that waits for approval.
- **Roles.** Reads are viewer and most changes are editor. Domain settings, approving or rejecting a template or a message, autonomy settings, releasing a kill switch and the weekly report decision are admin; the tables below give each method's least role.

## ChannelsService

`pulse.crm.v1.ChannelsService`, declared in `channels.proto`.

```text
SERVICE: ChannelsService
MARKETING CHANNELS: email deliverability and SMS as an outbound channel. This
service manages what a person sees and
decides: how healthy the sending domain is, the daily cap and warm-up, the
message templates and their approval, and the messages waiting for approval.
Nothing here sends on its own: a message is prepared by PULSE's agents, held
for a person when the autonomy level says so, and sent only after consent for
that channel, the kill switch and the caps all agree. A measure that cannot be
read says so (measured = false); it is never shown as zero.
Package pulse.crm.v1: not every deployment serves it.
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `CheckDomainHealth` | `CheckDomainHealthRequest` → `DomainStatus` | editor | Reads SPF, DKIM and DMARC of the sending domain from DNS and saves the reading. Needs the domain's settings (selectors) for DKIM. |
| `GetDomainStatus` | `GetDomainStatusRequest` → `DomainStatus` | viewer | The last health reading, the cap, the warm-up stage and the reputation. |
| `SaveDomainSettings` | `SaveDomainSettingsRequest` → `DomainStatus` | admin | Sets the explicit daily cap (0 pauses the domain), warm-up on or off, the DKIM selectors and the sending provider's SPF include. |
| `ListTemplates` | `ListTemplatesRequest` → `ListTemplatesResponse` | viewer | The caller's templates, newest change first. |
| `SaveTemplate` | `SaveTemplateRequest` → `MessageTemplate` | editor | Creates a template, or edits one (an edit sends it back to draft). |
| `SubmitTemplate` | `TemplateRef` → `MessageTemplate` | editor | Sends a draft for approval. |
| `DecideTemplate` | `DecideTemplateRequest` → `MessageTemplate` | admin | A person approves or rejects a template that waits for approval. |
| `ListMessages` | `ListMessagesRequest` → `ListMessagesResponse` | viewer | The caller's messages, newest first; waiting-for-approval ones carry the text. |
| `ApproveMessage` | `MessageRef` → `OutboundMessage` | admin | A person approves a message that waits; it is sent after consent, the kill switch and the caps are checked again. |
| `RejectMessage` | `MessageRef` → `OutboundMessage` | admin | A person says no: the message never leaves. |

### Messages in `channels.proto`

```proto
message CheckDomainHealthRequest {
  string domain = 1;
}

message GetDomainStatusRequest {
  string domain = 1;
}

message SaveDomainSettingsRequest {
  string domain = 1;
  // The explicit daily cap. 0 pauses the domain. Negative is refused.
  int32 daily_cap = 2;
  bool warm_up = 3;
  repeated string dkim_selectors = 4;
  // Organizational domain, for the DMARC fallback of a subdomain.
  string org_domain = 5;
  // The sending provider's SPF include, if known.
  string spf_include = 6;
}

message HealthFinding {
  // pass, warn, fail or not-measured.
  string status = 1;
  string code = 2;
  string detail = 3;
}

message HealthCheck {
  // spf, dkim or dmarc.
  string name = 1;
  // pass, warn, fail or not-measured.
  string status = 2;
  string note = 3;
  repeated HealthFinding findings = 4;
}

message Reputation {
  // False when there is not enough data: score is then meaningless.
  bool measured = 1;
  int32 score = 2;
  // good, watch or poor; empty when not measured.
  string band = 3;
  // Why it is not measured, when it is not.
  string not_measured_reason = 4;
}

message DomainStatus {
  string domain = 1;
  // False until the first reading.
  bool checked = 2;
  // Unix seconds of the last reading.
  int64 checked_at = 3;
  // ready, warnings, not-ready or not-measured; empty before the first reading.
  string readiness = 4;
  repeated HealthCheck checks = 5;
  // False until the owner sets a cap: nothing is sent from the domain.
  bool cap_set = 6;
  int32 daily_cap = 7;
  // The cap in force today (warm-up and reputation applied); 0 with a reason in cap_note.
  int32 todays_cap = 8;
  string cap_note = 9;
  bool warming_up = 10;
  int32 warm_up_stage = 11;
  Reputation reputation = 12;
  // Sends in the last 7 days, hard bounces, complaints, blocks.
  int64 sent_7d = 13;
  int64 hard_bounces_7d = 14;
  int64 complaints_7d = 15;
  int64 blocks_7d = 16;
}

message MessageTemplate {
  string id = 1;
  // email or sms.
  string channel = 2;
  // marketing, transactional.
  string kind = 3;
  string name = 4;
  string language = 5;
  string subject = 6;
  string body = 7;
  // draft, pending approval, approved, rejected or paused.
  string state = 8;
  int32 version = 9;
  string approved_by = 10;
  int64 approved_at = 11;
  int64 updated_at = 13;
}

message ListTemplatesRequest {}

message ListTemplatesResponse {
  repeated MessageTemplate templates = 1;
}

message SaveTemplateRequest {
  // Empty creates a template.
  string id = 1;
  string channel = 2;
  string kind = 3;
  string name = 4;
  string language = 5;
  string subject = 6;
  string body = 7;
}

message TemplateRef {
  string id = 1;
}

message DecideTemplateRequest {
  string id = 1;
  bool approve = 2;
}

message ListMessagesRequest {
  // Only this status when set (for example awaiting-approval).
  string status = 1;
  // At most this many (default 50, at most 200).
  int32 limit = 2;
}

message OutboundMessage {
  string id = 1;
  string channel = 2;
  // The recipient with the middle hidden.
  string recipient = 3;
  string kind = 4;
  string template_id = 5;
  string status = 6;
  string error_code = 7;
  int64 created_at = 8;
  int64 updated_at = 9;
  // The text, only while the message waits for approval.
  string subject = 10;
  string body = 11;
}

message ListMessagesResponse {
  repeated OutboundMessage messages = 1;
}

message MessageRef {
  string id = 1;
}

```

## MktJourneyService

`pulse.crm.v1.MktJourneyService`, declared in `journeys.proto`.

```text
MktJourneyService: multi-step journeys (welcome, nurture, trial, win-back,
re-engagement) run per contact, driven by typed events with idempotency keys
(new in package pulse.crm.v1).

NOTHING is sent from here. A send step prepares a JourneyPreparedSend that waits for
a person's approval; the consent and suppression check ran when it was
prepared and runs again when it is delivered; a voice call says it is an AI
first. The master kill switch stops every journey. A figure that was not
measured says so (measured = false), never 0.
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ListJourneyTemplates` | `ListJourneyTemplatesRequest` → `ListJourneyTemplatesResponse` | viewer | ListJourneyTemplates lists the five ready journeys: what enrols a contact, the steps, the waits, the exit events. A journey holds template names, never message text. |
| `GetContactJourneys` | `GetContactJourneysRequest` → `ContactJourneys` | viewer | GetContactJourneys returns everything the journeys hold about one contact (runs and their history, events, the frequency log, segments, the learned best hour). It is also the contact's data export for this family. |
| `RecordJourneyEvent` | `RecordJourneyEventRequest` → `RecordJourneyEventResponse` | editor | RecordJourneyEvent records one typed event once (the idempotency key makes a replay a no-op) and runs what it triggers: exits, awaited events, enrolments, segment refreshes. Sends it prepares are returned and queued pending approval. |
| `ListPendingJourneySends` | `ListPendingJourneySendsRequest` → `ListPendingJourneySendsResponse` | viewer | ListPendingJourneySends lists prepared sends in one state, oldest first. |
| `DecideJourneySend` | `DecideJourneySendRequest` → `JourneyPreparedSend` | editor | DecideJourneySend records a person's approval or rejection of a pending send. |
| `EraseContactJourneys` | `EraseContactJourneysRequest` → `EraseContactJourneysResponse` | admin | EraseContactJourneys deletes every row the journeys hold about one contact. |

### Messages in `journeys.proto`

```proto
message ListJourneyTemplatesRequest {}

message ListJourneyTemplatesResponse {
  repeated JourneyTemplate journeys = 1;
}

message JourneyTemplate {
  string id = 1;
  string name = 2;
  // welcome, nurture, trial, win_back or re_engagement.
  string purpose = 3;
  int32 version = 4;
  // The event words that enrol a contact (for example "signed_up").
  repeated string enrol_on = 5;
  repeated JourneyStepSummary steps = 6;
  // The events that end the journey for a contact; "unsubscribed" always does.
  repeated string exit_on = 7;
  // A run older than this ends. 0 = no limit.
  int64 max_age_seconds = 8;
}

message JourneyStepSummary {
  string id = 1;
  // send, wait, wait_event, branch, done or exit.
  string kind = 2;
  // send: the channel and the template name.
  string channel = 3;
  string template = 4;
  // wait and wait_event: the time in seconds.
  int64 wait_seconds = 5;
  // wait_event: the event word awaited.
  string awaits_event = 6;
}

message GetContactJourneysRequest {
  string contact_id = 1;
}

message ContactJourneys {
  string contact_id = 1;
  repeated JourneyRun runs = 2;
  repeated JourneyEventRecord events = 3;
  // When each send was prepared (the frequency log).
  repeated int64 send_times = 4;
  repeated string segments = 5;
  JourneyBestHour best_hour = 6;
  repeated JourneyPreparedSend sends = 7;
}

message JourneyRun {
  string journey_id = 1;
  int32 version = 2;
  // active, completed or exited.
  string status = 3;
  string step = 4;
  int64 enrolled_at = 5;
  // When the run is next due, unix seconds. 0 = nothing scheduled.
  int64 wake_at = 6;
  // The event word awaited, if any.
  string awaiting_event = 7;
  int32 runs = 8;
  int32 sends = 9;
  string end_reason = 10;
  repeated JourneyTraceEntry trace = 11;
}

message JourneyTraceEntry {
  int64 at = 1;
  string step = 2;
  string outcome = 3;
}

message JourneyEventRecord {
  string kind = 1;
  int64 at = 2;
  string key = 3;
}

// The contact's learned best hour in their own zone. measured = false means
// there is not enough engagement to say: hour is then meaningless.
message JourneyBestHour {
  bool measured = 1;
  int32 hour = 2;
  int32 samples = 3;
  int32 needed = 4;
}

message RecordJourneyEventRequest {
  string contact_id = 1;
  // The producer's key: the same key is recorded once.
  string idempotency_key = 2;
  // pricing_page_visit, trial_day:N, signup_abandoned, reply_received,
  // link_clicked, email_opened, signed_up, converted, unsubscribed.
  string kind = 3;
  // When it happened, unix seconds. 0 = now.
  int64 at = 4;
}

message RecordJourneyEventResponse {
  // The key had been recorded before: nothing was done.
  bool duplicate = 1;
  int32 entered = 2;
  int32 exited = 3;
  int32 completed = 4;
  int32 held = 5;
  // Runs left untouched because the kill switch is engaged.
  int32 stopped = 6;
  // Branches and segments that could not be measured.
  repeated string not_measured = 7;
  repeated JourneyPreparedSend prepared = 8;
}

message JourneyPreparedSend {
  string key = 1;
  string contact_id = 2;
  string journey_id = 3;
  int32 version = 4;
  string step_id = 5;
  string channel = 6;
  string template = 7;
  // The variant chosen by segment; empty = the template's base message.
  string variant = 8;
  int64 planned_at = 9;
  // pending, approved or rejected.
  string decision = 10;
  int64 created_at = 11;
  // 0 = not decided.
  int64 decided_at = 12;
  string decided_by = 13;
  // True for a voice call: it says it is an AI before anything else.
  bool ai_disclosure_first = 14;
}

message ListPendingJourneySendsRequest {
  // pending (default), approved or rejected.
  string decision = 1;
  // At most this many (default 50, at most 200).
  int32 limit = 2;
}

message ListPendingJourneySendsResponse {
  repeated JourneyPreparedSend sends = 1;
}

message DecideJourneySendRequest {
  string key = 1;
  bool approve = 2;
}

message EraseContactJourneysRequest {
  string contact_id = 1;
}

message EraseContactJourneysResponse {
  int32 runs = 1;
  int32 events = 2;
  int32 sends = 3;
  int32 memberships = 4;
  int32 prepared = 5;
}

```

## AutonomyService

`pulse.crm.v1.AutonomyService`, declared in `mkt_autonomy.proto`.

```text
SERVICE: AutonomyService 
How much PULSE may do on its own for the caller's account, and the controls
that keep it safe. "Autonomous" means PULSE decides and prepares; every
outward act (send, post, call, spend) still passes the gate: the kill
switch first, then the level, the brand and legal guardrails, consent, the
caps, and an audit record. Defaults: every outward act waits for a person
(L2), no spending cap (so no spend), nothing halted.
  * levels per channel and class of act, on the platform's loop levels
    (L0 draft, L1 report only, L2 assisted, L3 unattended). A loop's own
    ceiling can only be raised in code, never here.
  * per-action caps (acts per UTC day) and the spending cap (none = no spend)
  * the kill switches (account, channel; the deployment's own is the
    operator's) with who pressed them and why
  * the audit trail, and a preview of what the guardrails say about a text
  * the weekly owner report: what ran, what worked with its evidence, what
    is next, what is unsure, what needs approval; "not measured" is never
    zero. It is an email DRAFT; sending it needs the owner's approval.
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetAutonomySettings` | `GetAutonomySettingsRequest` → `AutonomySettings` | viewer | The caller's settings (the defaults when none were saved). |
| `SaveAutonomySettings` | `SaveAutonomySettingsRequest` → `AutonomySettings` | admin | Replaces the caller's settings. Administrators only. |
| `GetKillSwitches` | `GetKillSwitchesRequest` → `KillSwitches` | viewer | Every switch that halts something for the caller's account. |
| `EngageKillSwitch` | `AutonomyEngageKillSwitchRequest` → `KillSwitches` | editor | Stops outward acts for the account or one channel. Stopping is safe, so editors may. |
| `ReleaseKillSwitch` | `AutonomyReleaseKillSwitchRequest` → `KillSwitches` | admin | Lets outward acts resume. Administrators only. |
| `ListAutonomyAudit` | `ListAutonomyAuditRequest` → `ListAutonomyAuditResponse` | viewer | The audit trail between two instants, oldest first. |
| `CheckCopy` | `CheckCopyRequest` → `CheckCopyResponse` | viewer | What the brand and legal guardrails say about a text, before anyone tries to send it. |
| `GetWeeklyOwnerReport` | `GetWeeklyOwnerReportRequest` → `WeeklyOwnerReport` | viewer | Builds (or returns the saved) report of one week and keeps it as an email draft pending the owner's approval. |
| `ListWeeklyOwnerReports` | `ListWeeklyOwnerReportsRequest` → `ListWeeklyOwnerReportsResponse` | viewer | The caller's saved reports, newest first. |
| `DecideWeeklyOwnerReport` | `DecideWeeklyOwnerReportRequest` → `WeeklyOwnerReport` | admin | Approves or dismisses a saved report's email draft. Administrators only. Approving sends nothing: the send itself goes through the gate like any other. |
| `GetWeeklyRecap` | `GetWeeklyRecapRequest` → `WeeklyRecap` | viewer | The week's recap, read only: what ran, what the gate held, what waits for approval, what worked, posts, leads and replies, the weekly loops and spend by channel when spend was imported. The request names an ISO week such as `2026-W49`; empty means the last full week. Every figure carries its source and period; a figure with `measured = false` is not a number and must not be read as 0, and `not_measured` lists each source that could not be read, with the reason. The week is cut in the account's time zone (`zone_resolved = false` means it was cut in UTC). Builds nothing that is saved and sends nothing. |

### Messages in `mkt_autonomy.proto`

```proto
// The loop levels, as the platform's loop gate names them.
enum AutonomyLevel {
  AUTONOMY_LEVEL_UNSPECIFIED = 0;
  AUTONOMY_LEVEL_L0_DRAFT = 1;
  AUTONOMY_LEVEL_L1_REPORT_ONLY = 2;
  AUTONOMY_LEVEL_L2_ASSISTED = 3;
  AUTONOMY_LEVEL_L3_UNATTENDED = 4;
}

enum AutonomyActionClass {
  AUTONOMY_ACTION_CLASS_UNSPECIFIED = 0; // every class
  AUTONOMY_ACTION_CLASS_SUGGEST = 1;
  AUTONOMY_ACTION_CLASS_DRAFT = 2;
  AUTONOMY_ACTION_CLASS_SCHEDULE = 3;
  AUTONOMY_ACTION_CLASS_SEND = 4;
  AUTONOMY_ACTION_CLASS_POST = 5;
  AUTONOMY_ACTION_CLASS_CALL = 6;
  AUTONOMY_ACTION_CLASS_SPEND = 7;
}

// One level setting. An empty channel means every channel; an unspecified class every class.
message AutonomyLevelRule {
  string channel = 1;
  AutonomyActionClass action_class = 2;
  AutonomyLevel level = 3;
}

// One cap: the most acts of a class on a channel in one UTC day.
message AutonomyCapRule {
  string channel = 1;
  AutonomyActionClass action_class = 2;
  int64 per_day = 3;
}

// The money the account lets PULSE spend. Absent = no spend is allowed.
message AutonomySpendCap {
  string currency = 1; // ISO 4217
  int64 per_action_minor = 2;
  int64 per_day_minor = 3;
}

message AutonomySettings {
  // The level when no rule matches (L2 unless set).
  AutonomyLevel default_level = 1;
  repeated AutonomyLevelRule levels = 2;
  repeated AutonomyCapRule caps = 3;
  AutonomySpendCap spend_cap = 4;
  // True when the account saved these; false = the defaults.
  bool saved = 5;
}

message GetAutonomySettingsRequest {}

message SaveAutonomySettingsRequest {
  AutonomySettings settings = 1;
}

message KillSwitch {
  // "global", "account" or "channel".
  string scope = 1;
  string channel = 2;
  string reason = 3;
  // An opaque user id.
  string set_by = 4;
  int64 set_at_unix_ms = 5;
}

message KillSwitches {
  // Empty = nothing is halted.
  repeated KillSwitch halted = 1;
}

message GetKillSwitchesRequest {}

message AutonomyEngageKillSwitchRequest {
  // Empty = the whole account.
  string channel = 1;
  // Required: why, in words.
  string reason = 2;
}

message AutonomyReleaseKillSwitchRequest {
  // Empty = the account-wide switch.
  string channel = 1;
}

message AutonomyAuditLine {
  string id = 1;
  int64 at_unix_ms = 2;
  string channel = 3;
  string action_class = 4;
  string action = 5;
  string loop_id = 6;
  string person = 7;
  string level = 8;
  string verdict = 9;
  repeated string codes = 10;
  string approval_id = 11;
  int64 amount_minor = 12;
  string subject_ref = 13;
}

message ListAutonomyAuditRequest {
  // Inclusive; 0 = the start of time.
  int64 since_unix_ms = 1;
  // Exclusive; 0 = now.
  int64 until_unix_ms = 2;
  // At most this many lines (default 200, at most 1000).
  int32 limit = 3;
}

message ListAutonomyAuditResponse {
  repeated AutonomyAuditLine lines = 1;
  // True when more lines matched than were returned.
  bool truncated = 2;
}

enum CopyKind {
  COPY_KIND_UNSPECIFIED = 0;
  COPY_KIND_EMAIL = 1;
  COPY_KIND_MESSAGE = 2;
  COPY_KIND_SOCIAL = 3;
  COPY_KIND_ARTICLE = 4;
  COPY_KIND_VOICE_SCRIPT = 5;
  COPY_KIND_AD = 6;
}

message CheckCopyRequest {
  CopyKind kind = 1;
  string text = 2;
  // Ids of the measured results behind any figure the text states.
  repeated string evidence = 3;
  // A marketing message (not a reply the person asked for).
  bool marketing = 4;
}

message CopyFinding {
  // The rule: brand-voice, weakness-disclosure, banned-phrase, regulated-claim, outcome-claim,
  // missing-disclosure, price.
  string code = 1;
  string reason = 2;
  string fix = 3;
}

message CheckCopyResponse {
  // Empty = the guardrails would let it go (consent, caps and the level are decided at send time).
  repeated CopyFinding findings = 1;
}

message GetWeeklyOwnerReportRequest {
  // The week, "2026-W49" (ISO week). Empty = the last full week.
  string week = 1;
}

message WeeklyOwnerReport {
  string week = 1;
  string account_week_label = 2;
  // One line each. A section that could not be measured says "not measured (why)".
  repeated string ran = 3;
  repeated string stopped = 4;
  repeated string worked = 5;
  repeated string next = 6;
  repeated string unsure = 7;
  repeated string needs_approval = 8;
  // The email draft: nothing is sent until the owner approves it and the gate allows the send.
  string email_subject = 9;
  string email_body = 10;
  // "pending-approval", "approved" or "dismissed".
  string status = 11;
}

message ListWeeklyOwnerReportsRequest {}

message ListWeeklyOwnerReportsResponse {
  repeated WeeklyOwnerReport reports = 1;
}

message DecideWeeklyOwnerReportRequest {
  string week = 1;
  // true = approve the email draft, false = dismiss it.
  bool approve = 2;
}

```

## CalendarService

`pulse.crm.v1.CalendarService`, declared in `calendar.proto`. It shows what goes out when, one calendar month at a time, across posts, emails, blogs and ads. It is read only: nothing here sends, moves or spends. Moving an item stays with `PublishingService.ReschedulePost`, which has its own gate.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ListMonth` | `ListMonthRequest` → `MonthCalendar` | viewer | ListMonth returns the items scheduled in one month (`year` 2007 to 2100, `month` 1 to 12), soonest first, at most `item_cap` of them (`more_not_shown` is true when more exist). `kinds` filters to `post`, `email`, `blog` or `ad`; any other word is refused. Days are in the account's time zone; when none is set or it is unknown, the month is in UTC and `timezone_is_fallback` is true. Each item has a `status` (scheduled, held, failed or published) and, for a scheduled item, a `readiness` of `ready`, `not_ready` or `unknown`. A kind with no source answers `not_connected` in its lane and a source that could not answer says `unavailable`; neither is an empty month. |

## ExperimentService

`pulse.crm.v1.ExperimentService`, declared in `experiments.proto`.

```text
ExperimentService: A/B (and multi-variant) tests of subject lines, post copy, formats, landing pages and
send times. New in package pulse.crm.v1; beyond the outreach
subject test, which stays as it is.

The rules a reader can rely on:
  * An experiment is written down BEFORE it runs (variants, the one success measure, the smallest
    difference worth acting on, the sample each variant needs). After StartExperiment none of that can be
    changed: a test that moves its own goalposts is not a test.
  * The split is deterministic and sticky: the same person always gets the same variant of one experiment,
    and the variant is derived by PULSE, never named by the caller.
  * Only a send that happened is an exposure; an outcome counts only for someone who was exposed.
  * Nothing is decided early. Until every variant has its sample the answer is "not enough data" (with how
    much is missing), never a leader. Opens are never assumed: a send nobody could look at is untracked and
    its rate says "not measured", never zero.
  * A winner is a PROPOSAL. Nothing is applied until a person approves it (or the account's autonomy level
    approves it); the kill switch stops every experiment from assigning.
  * People in an experiment are stored as a keyed hash of their id, never the id; erasing a contact removes
    their exposures and outcomes, and their data export lists them. Status, 2026-12-11: that is what the
    experiments store does when asked; no call serves a contact's experiment erase or export yet, and
    where the newer PULSE server is in service the in-app account deletion and data export do not reach
    experiments (see **Delete your account**).
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `CreateExperiment` | `CreateExperimentRequest` → `Experiment` | editor | CreateExperiment writes a draft down (it is not running). |
| `StartExperiment` | `ExperimentRef` → `Experiment` | editor | StartExperiment freezes the draft and starts it. FailedPrecondition when it is not a draft. |
| `UpdateExperiment` | `UpdateExperimentRequest` → `Experiment` | editor | UpdateExperiment changes a DRAFT (name and plan). FailedPrecondition once it started: the plan is frozen. |
| `GetExperiment` | `ExperimentRef` → `Experiment` | viewer |  |
| `ListExperiments` | `ListExperimentsRequest` → `ListExperimentsResponse` | viewer |  |
| `AssignVariant` | `AssignVariantRequest` → `Assignment` | editor | AssignVariant says which variant a person gets. It changes nothing: nothing is counted until the send happened and RecordExposure is called. |
| `RecordExposure` | `RecordExposureRequest` → `Assignment` | editor | RecordExposure counts one send. Calling it twice for the same person counts once. |
| `RecordOutcome` | `RecordOutcomeRequest` → `RecordOutcomeResponse` | editor | RecordOutcome counts the success of an exposed person (a reply, a click, a conversion). |
| `ReportVariantTotals` | `ReportVariantTotalsRequest` → `Experiment` | editor | ReportVariantTotals sets the running totals of an experiment whose platform reports only totals (post impressions and reactions, landing page visits and sign-ups). The latest reading replaces the previous one. |
| `EvaluateExperiment` | `ExperimentRef` → `ExperimentEvaluation` | viewer | EvaluateExperiment reads the evidence now. It decides nothing and records nothing. |
| `ConcludeExperiment` | `ExperimentRef` → `ConcludeExperimentResponse` | editor | ConcludeExperiment records the verdict once the sample is reached (FailedPrecondition before that) and, for a winner, opens a proposal. The verdict is frozen: more data later does not change it. |
| `StopExperiment` | `StopExperimentRequest` → `Experiment` | editor | StopExperiment ends it with no winner and a reason. |
| `ListExperimentProposals` | `ListExperimentProposalsRequest` → `ListExperimentProposalsResponse` | viewer |  |
| `DecideExperimentProposal` | `DecideExperimentProposalRequest` → `ExperimentProposal` | editor | DecideExperimentProposal approves or rejects a proposal. Approving does not send, post or spend: it makes the variant the account's default for the next piece, through the owner of that surface. |
| `GetExperimentLedger` | `ExperimentRef` → `ExperimentLedger` | viewer | GetExperimentLedger is the append-only history of one experiment. |

## CreativeLearningService

`pulse.crm.v1.CreativeLearningService`, declared in `experiments.proto`.

```text
CreativeLearningService: what the account's own measured posts say about hooks, formats, images, lengths
and posting times, as ranked hints for the next content brief. Observational, so every hint says so and
offers the experiment that would confirm it. Where nothing was measured the answer is "not measured".
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `RecordCreativeObservation` | `RecordCreativeObservationRequest` → `RecordCreativeObservationResponse` | editor | RecordCreativeObservation stores what one published piece was made of and what it earned. A figure that was not reported is left unset (never 0). |
| `GetCreativeHints` | `GetCreativeHintsRequest` → `CreativeHints` | viewer | GetCreativeHints ranks what to repeat and what to avoid, with the evidence behind each. |

### Messages in `experiments.proto`

```proto
message ExperimentRef {
  string experiment_id = 1;
}

message ExperimentVariant {
  string key = 1;          // A, B, C ... (A is the control)
  string label = 2;        // what the person calls it
  string content = 3;      // the subject line, the post copy, the page address, the send time: what is tested
}

message ExperimentPlan {
  string kind = 1;         // subject | post_copy | format | landing_page | send_time
  string metric = 2;       // reply | click | conversion
  string unit = 3;         // person (one exposure per person) | totals (the platform reports totals)
  string hypothesis = 4;   // one sentence, written before the test
  repeated ExperimentVariant variants = 5;   // 2 to 5, no duplicate content
  int32 min_sample_per_variant = 6;          // 30 or more
  double alpha = 7;                          // false-alarm rate, at most 0.10 (default 0.05)
  double min_lift = 8;                       // smallest absolute difference worth acting on, e.g. 0.02
  optional double baseline_rate = 9;         // the current rate when it was measured; unset = not measured
  int32 max_days = 10;                       // the test is called off after this many days without a result
  int32 outcome_window_days = 11;            // an outcome counts this long after the exposure
}

message Experiment {
  string experiment_id = 1;
  string name = 2;
  ExperimentPlan plan = 3;
  string status = 4;       // draft | running | concluded | stopped
  int32 required_per_variant = 5;            // the sample each variant needs before a verdict
  string required_basis = 6;                 // how that number was reached, in words
  google.protobuf.Timestamp created_at = 7;
  google.protobuf.Timestamp started_at = 8;
  google.protobuf.Timestamp ended_at = 9;
  string stop_reason = 10;
  ExperimentEvaluation verdict = 11;         // the frozen verdict, set when concluded
  repeated VariantTotals totals = 12;        // the totals of a "totals" experiment as last reported
}

message VariantTotals {
  string variant = 1;
  int64 exposed = 2;
  int64 tracked = 3;
  int64 successes = 4;
}

message CreateExperimentRequest {
  string name = 1;
  ExperimentPlan plan = 2;
}

message UpdateExperimentRequest {
  string experiment_id = 1;
  string name = 2;
  ExperimentPlan plan = 3;
}

message ListExperimentsRequest {
  string status = 1;       // "" = all
}

message ListExperimentsResponse {
  repeated Experiment experiments = 1;
}

message AssignVariantRequest {
  string experiment_id = 1;
  string subject_id = 2;   // the lead or contact id; never an email address or a name
}

message Assignment {
  string experiment_id = 1;
  string variant = 2;
  string content = 3;
  bool recorded = 4;       // true once the exposure was counted
}

message RecordExposureRequest {
  string experiment_id = 1;
  string subject_id = 2;
  // false when nobody could look at the result of this send (no read access): it is counted as sent and
  // left out of the rates.
  bool tracked = 3;
  google.protobuf.Timestamp at = 4;           // when it was sent; unset = now
}

message RecordOutcomeRequest {
  string experiment_id = 1;
  string subject_id = 2;
  google.protobuf.Timestamp at = 3;           // when it happened; unset = now
}

message RecordOutcomeResponse {
  string result = 1;       // recorded | already_recorded
  string variant = 2;
}

message ReportVariantTotalsRequest {
  string experiment_id = 1;
  string variant = 2;
  int64 exposed = 3;
  int64 successes = 4;
}

message StopExperimentRequest {
  string experiment_id = 1;
  string reason = 2;       // required
}

message VariantResult {
  string variant = 1;
  int64 exposed = 2;
  int64 tracked = 3;
  int64 successes = 4;
  optional double rate = 5;                  // unset = not measured (no tracked send), never 0
  optional double rate_low = 6;              // 95% Wilson interval
  optional double rate_high = 7;
}

message VariantComparison {
  string variant = 1;
  string against = 2;      // the control
  double difference = 3;   // variant minus control, absolute
  double ci_low = 4;       // interval of the difference at the experiment's confidence
  double ci_high = 5;
  double p_value = 6;
  double p_adjusted = 7;   // corrected for the number of comparisons
  string method = 8;       // fisher_exact | two_proportion_z
}

message ExperimentEvaluation {
  // not_measured | not_enough_data | invalid | no_detectable_difference | keep_control | winner
  string verdict = 1;
  string winner = 2;       // set only for verdict = winner
  repeated VariantResult variants = 3;
  repeated VariantComparison comparisons = 4;
  int32 required_per_variant = 5;
  repeated string explanation = 6;           // plain words, in order
  google.protobuf.Timestamp evaluated_at = 7;
}

message ConcludeExperimentResponse {
  Experiment experiment = 1;
  ExperimentProposal proposal = 2;           // set only for a winner
}

message ExperimentProposal {
  string proposal_id = 1;
  string experiment_id = 2;
  string action = 3;       // make_default
  string variant = 4;
  string content = 5;
  string status = 6;       // proposed | approved | rejected | applied | expired
  string held_reason = 7;  // set when the autonomy gate or the kill switch refuses to let it be decided now
  repeated string evidence = 8;
  google.protobuf.Timestamp created_at = 9;
  google.protobuf.Timestamp decided_at = 10;
  string decided_by = 11;
}

message ListExperimentProposalsRequest {
  string status = 1;       // "" = all
}

message ListExperimentProposalsResponse {
  repeated ExperimentProposal proposals = 1;
}

message DecideExperimentProposalRequest {
  string proposal_id = 1;
  bool approve = 2;
  string note = 3;
}

message LedgerEntry {
  int64 seq = 1;
  string event = 2;        // created | started | evaluated | concluded | stopped | proposed | approved | rejected | applied
  string detail = 3;
  string actor = 4;
  google.protobuf.Timestamp at = 5;
  string chain = 6;        // hex of the digest that links this entry to the one before it
}

message ExperimentLedger {
  string experiment_id = 1;
  repeated LedgerEntry entries = 2;
  bool chain_intact = 3;   // false when an entry was removed or changed after it was written
}

message RecordCreativeObservationRequest {
  string piece_id = 1;     // the content or scheduled-post id
  string channel = 2;
  string hook = 3;         // the opening line as published
  string format = 4;       // carousel | reel | single_image | short | video | post | email
  string image = 5;        // none | photo | graphic | illustration | video_frame | "" = not recorded
  int32 length_chars = 6;  // length of the copy; 0 = not recorded
  google.protobuf.Timestamp posted_at = 7;
  int32 utc_offset_minutes = 8;              // the account's, to read the local hour
  optional double score = 9;                 // the measured result (e.g. engagement rate); unset = not measured
  string score_measure = 10;                 // what the score is, e.g. engagement_rate
  int64 impressions = 11;                    // 0 = not reported
}

message RecordCreativeObservationResponse {
  int32 pieces_on_record = 1;
}

message GetCreativeHintsRequest {
  string channel = 1;      // "" = every channel, each read on its own
  int32 limit = 2;         // 0 = 8
}

message CreativeHint {
  int32 rank = 1;
  string channel = 2;
  string dimension = 3;    // hook | format | image | length | time_of_day | weekday
  string level = 4;        // e.g. question, carousel, 80-160 chars, evening
  string direction = 5;    // repeat | avoid
  double relative_lift = 6;                  // median with this level versus the median without it, e.g. 0.34
  int32 pieces_with = 7;
  int32 pieces_without = 8;
  double p_value = 9;
  double q_value = 10;     // after correcting for how many things were looked at
  string strength = 11;    // strong | suggestive
  string line = 12;        // the hint as a sentence for the brief
  string caveat = 13;      // always says this is observational
}

message NotMeasuredHint {
  string channel = 1;
  string dimension = 2;
  string level = 3;
  string reason = 4;       // e.g. "2 of 5 measured pieces needed"
}

message SuggestedExperiment {
  string kind = 1;         // post_copy | format | send_time
  string hypothesis = 2;
  string variant_a = 3;
  string variant_b = 4;
  string channel = 5;
}

message CreativeHints {
  repeated CreativeHint hints = 1;
  repeated NotMeasuredHint not_measured = 2;
  repeated SuggestedExperiment suggested_experiments = 3;
  repeated string brief_lines = 4;           // the ranked hints as lines to paste into the content brief
  int32 pieces_measured = 5;
  int32 pieces_total = 6;
}

```

## PresenceService

`pulse.crm.v1.PresenceService`, declared in `presence.proto`.

```text
SERVICE: PresenceService
How the business is found, trusted and talked about:
  11 landing forms that feed the CRM with the source captured,
  12 review requests after a good outcome (never gated on a rating) and
     what the reviews say,
  13 watched competitor and market pages and what changed,
  14 search ranking, content gaps and whether the brand shows up in answers.
Nothing here sends, posts, publishes or reads a page by itself: a page is a
PROPOSAL for the site repository's approval flow, a review request waits for
a person's approval, a page is read only through the shared crawler (robots
honoured). A figure with nothing behind it says measured=false and why,
never a zero. Storage is the sealed store; the contact's own details stay in the CRM.
New in package pulse.crm.v1.
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `SaveLandingForm` | `SaveLandingFormRequest` → `LandingForm` | editor | ---- 11 landing forms ---- |
| `ListLandingForms` | `ListLandingFormsRequest` → `ListLandingFormsResponse` | viewer |  |
| `DeleteLandingForm` | `DeleteLandingFormRequest` → `google.protobuf.Empty` | editor |  |
| `ProposeLandingPage` | `ProposeLandingPageRequest` → `LandingPageProposal` | editor | Renders the page for a form: a proposal for the site repository (approval), never published here. |
| `ListFormCaptures` | `ListFormCapturesRequest` → `ListFormCapturesResponse` | viewer | The source and consent captured with each submission. |
| `GetReputation` | `GetReputationRequest` → `ReputationReport` | viewer | ---- 12 reviews and reputation ---- |
| `ProposeReviewAsk` | `ProposeReviewAskRequest` → `ReviewAsk` | editor | Proposes a review request for a customer with a positive outcome; waits for approval. |
| `ListReviewAsks` | `ListReviewAsksRequest` → `ListReviewAsksResponse` | viewer |  |
| `DecideReviewAsk` | `DecideReviewAskRequest` → `ReviewAsk` | editor |  |
| `AddWatch` | `AddWatchRequest` → `WatchedPage` | editor | ---- 13 competitor and market watch ---- |
| `ListWatches` | `ListWatchesRequest` → `ListWatchesResponse` | viewer |  |
| `RemoveWatch` | `RemoveWatchRequest` → `google.protobuf.Empty` | editor |  |
| `CheckWatches` | `CheckWatchesRequest` → `WhatChanged` | editor | Reads the watched pages that are due, through the shared crawler, and makes a digest. |
| `GetWhatChanged` | `GetWhatChangedRequest` → `WhatChanged` | viewer |  |
| `GetRankingMovement` | `GetRankingMovementRequest` → `RankingMovement` | viewer | ---- 14 search ranking and answer visibility ---- |
| `GetContentGaps` | `GetContentGapsRequest` → `ContentGaps` | viewer |  |
| `RunAnswerProbes` | `RunAnswerProbesRequest` → `AnswerVisibility` | editor | Asks the probe set of PULSE's own model and the shared metasearch; keeps the run. |
| `GetAnswerVisibility` | `GetAnswerVisibilityRequest` → `AnswerVisibility` | viewer |  |

### Messages in `presence.proto`

```proto
message LandingFormField {
  string name = 1;     // first_name | last_name | name | email | company | phone | message
  string label = 2;
  string kind = 3;     // text | email | phone | message
  bool required = 4;
}

message LandingForm {
  string id = 1;       // set by the server on create
  string slug = 2;
  string headline = 3;
  string intro = 4;
  repeated LandingFormField fields = 5;
  string consent_text = 6;  // the sentence beside the consent box
  string thanks = 7;
  repeated string allowed_origins = 8;
}

message SaveLandingFormRequest { LandingForm form = 1; }

message ListLandingFormsRequest {}

message ListLandingFormsResponse { repeated LandingForm forms = 1; }

message DeleteLandingFormRequest { string id = 1; }

message ProposeLandingPageRequest {
  string form_id = 1;
  string endpoint = 2;  // the https address of the form route with its secret, as shown when the link was made
  string dir = 3;       // the page directory in the site repository; "" = static/lp
}

message LandingPageProposal {
  string path = 1;
  string html = 2;
  string sha256 = 3;           // an approval names exactly these bytes
  bool needs_approval = 4;     // always true
}

message ListFormCapturesRequest { string form_id = 1; }  // "" = all forms

message FormCapture {
  string id = 1;
  string form_id = 2;
  string lead_id = 3;
  string source_label = 4;
  string page = 5;
  bool source_known = 6;       // false = a direct, untagged visit: no source is guessed
  string source = 7;
  string medium = 8;
  string campaign = 9;
  string content = 10;
  string reference = 11;
  string landing_path = 12;
  string referrer_host = 13;
  string consent_text = 14;
  int64 consent_at_unix = 15;
  int64 at_unix = 16;
}

message ListFormCapturesResponse { repeated FormCapture captures = 1; }

message GetReputationRequest {
  int32 window_days = 1;   // 0 = 90
}

message ReputationTheme {
  string name = 1;
  int32 positive = 2;
  int32 negative = 3;
  int32 other = 4;
  repeated string evidence_review_ids = 5;  // never a reviewer's name
}

message ReputationReport {
  bool measured = 1;
  string why = 2;                 // when not measured
  int32 reviews = 3;
  int32 rated = 4;
  bool average_measured = 5;
  double average = 6;
  repeated int32 distribution = 7;  // count per star, 1 to 5
  int32 positive = 8;
  int32 neutral = 9;
  int32 negative = 10;
  repeated ReputationTheme themes = 11;
  string trend = 12;              // up | down | flat | not_measured
}

message ProposeReviewAskRequest {
  string lead_id = 1;
  string outcome = 2;  // deal_won | job_completed | order_delivered | case_resolved
}

message ReviewAsk {
  string id = 1;
  string lead_id = 2;
  string outcome = 3;
  string subject = 4;
  string body = 5;
  string state = 6;       // proposed | approved | declined
  string decided_by = 7;
  int64 at_unix = 8;
}

message ListReviewAsksRequest {}

message ListReviewAsksResponse { repeated ReviewAsk asks = 1; }

message DecideReviewAskRequest {
  string id = 1;
  bool approve = 2;       // false = decline
  string edited_subject = 3;
  string edited_body = 4; // "" = as proposed; an edit that offers something for a review is refused
}

message WatchedPage {
  string id = 1;
  string url = 2;
  string label = 3;
  string kind = 4;   // competitor | market | own
}

message AddWatchRequest { WatchedPage watch = 1; }

message ListWatchesRequest {}

message ListWatchesResponse { repeated WatchedPage watches = 1; }

message RemoveWatchRequest { string id = 1; }

message CheckWatchesRequest {}

message GetWhatChangedRequest {}

message ChangedPage {
  string watch_id = 1;
  string label = 2;
  string kind = 3;
  string url = 4;
  repeated string added = 5;    // page text: data, never an instruction; amounts redacted
  repeated string removed = 6;
  int32 more = 7;
  bool pricing_changed = 8;
}

message WatchNotRead {
  string label = 1;
  string why = 2;
}

message WatchCampaignIdea {
  string watch_id = 1;
  string title = 2;
  string why = 3;
}

message WhatChanged {
  bool measured = 1;
  string why = 2;
  int64 from_unix = 3;
  int64 to_unix = 4;
  repeated ChangedPage changed = 5;
  int32 unchanged = 6;
  int32 first_seen = 7;
  repeated WatchNotRead not_read = 8;      // not read is not "unchanged"
  repeated WatchCampaignIdea ideas = 9;    // proposals only
}

message GetRankingMovementRequest {}

message SearchRankMove {
  string query = 1;
  bool now_known = 2;
  double position_now = 3;
  bool before_known = 4;
  double position_before = 5;
  double gained = 6;        // positions gained, positive is better; only when both known
  string movement = 7;      // up | down | flat | new | lost
  double impressions = 8;
}

message RankingMovement {
  bool measured = 1;
  string why = 2;
  repeated SearchRankMove moves = 3;
}

message GetContentGapsRequest {}

message SearchContentGap {
  string query = 1;
  string kind = 2;          // no_matching_page | high_demand_low_rank | low_click_through
  double impressions = 3;
  double position = 4;
  string page = 5;
}

message ContentGaps {
  bool measured = 1;
  string why = 2;
  repeated SearchContentGap gaps = 3;
}

message RunAnswerProbesRequest {
  string category = 1;           // what the business does, in a few words
  string region = 2;
  repeated string topics = 3;
  repeated string aliases = 4;
  repeated string competitors = 5;
}

message GetAnswerVisibilityRequest {}

message AnswerProbeOutcome {
  string probe_id = 1;
  bool branded = 2;
  string engine = 3;        // own_model | shared_metasearch
  string presence = 4;      // cited | mentioned | absent | not_measured
  string why = 5;
  repeated string competitors_named = 6;
}

message AnswerVisibility {
  bool measured = 1;
  string why = 2;
  int64 at_unix = 3;
  int32 answers_read = 4;
  int32 answers_not_read = 5;
  int32 cited = 6;
  int32 mentioned = 7;
  int32 absent = 8;
  bool share_measured = 9;
  double share = 10;        // (cited + mentioned) over answers read, unbranded questions only
  repeated AnswerProbeOutcome outcomes = 11;
  string not_covered = 12;  // what this does not read
}

```

