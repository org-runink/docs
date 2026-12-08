---
type: API Reference
title: "AI and platform"
description: "Model access, the agent-activity feed, sign-in, the business profile and self-healing status. Package pulse.v1; the least role of each method is in its table."
tags: [pulse, developer, api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-group: "API Reference"
x-runink-order: 20
resource: "https://docs.runink.org/pulse/docs/api-reference/ai-and-platform/"
---

# AI and platform

Model access, the agent-activity feed, sign-in, the business profile and
self-healing status. Package `pulse.v1`; the least role of each method is in
its table.

## Notes

- **ModelService** is the door to the platform's own inference plane. There is no third-party model behind it.
- **ActivityService.** A subscriber receives only its own runs; a run no account started (a schedule, an inbound message) reaches nobody. Render nothing for an unknown non-empty `AgentStep.code`, never the raw token; an empty `code` is valid, so fall back to `thought` and `action`. See **Agent activity**.
- **IdentityService.** `expires_in` is in seconds. Refresh and Google sign-in are plain HTTP; see **HTTP endpoints**. Sign-out is `IdentityService.Logout`, a gRPC call. Bearer is the only credential: a browser cookie session no longer exists.

- **OwnerReachService.** Off by default. An agent that cannot answer from the account's own data may ask the account's owner one short question: it is always shown in the app, and it goes to the owner's own WhatsApp or SMS number only after the owner opted in and every safety check passes. A reply answers that one question.

Generated from the protos and the server's role table. Everything below this line is regenerated; edit above it only.

## ModelService

AI model service — completions from the platform's own model.

`pulse.v1.ModelService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `Complete` | `CompleteRequest` → stream `StreamChunk` | editor | Complete streams a completion from the platform's own model. |
| `GetModelStatus` | `google.protobuf.Empty` → `ModelStatus` | none (public) | GetModelStatus returns current model health/readiness. |
| `SynthesizeSpeech` | `SynthesizeSpeechRequest` → `SynthesizeSpeechResponse` | viewer | SynthesizeSpeech turns text into spoken audio and returns the WAV bytes. Returns Unavailable when voice output is disabled. |
| `ConfirmAssistantAction` | `ConfirmAssistantActionRequest` → stream `AssistantActionEvent` | editor | ConfirmAssistantAction runs a proposal the assistant made in Complete, after the user tapped Confirm. The server re-checks the caller's role and the stored arguments; an expired, used or someone else's proposal is refused. Nothing here sends email, posts or calls. |

Also uses **`StreamChunk`**, **`AssistantToolEvent`**, **`AssistantProposal`**.

```proto
message ConfirmAssistantActionRequest {
  string proposal_id = 1;
}

message AssistantActionEvent {
  string status = 1;       // running | done
  string detail = 2;       // a progress line from the action, or its result
  string route = 3;        // the page that shows the result
  string audit_domain = 4; // set when an audit started: the chat shows its progress card
  string result_id = 5;    // id of the record created or changed, when there is one
}

message SynthesizeSpeechRequest {
  string text = 1;
  string voice = 2; // optional voice id; the default voice when empty
  // What the speech is for: "readback" (the default when empty), "call" or
  // "podcast". Any other value is InvalidArgument. When the asked voice
  // cannot be used for the purpose, another voice of the same language
  // speaks and the response says so.
  string purpose = 3;
  // BCP-47 language of the text (en, fr, es, pt). Used to pick a
  // replacement voice of the same language when one is needed.
  string language = 4;
  // The persona speaking (market-analyst, content-creator, copywriter,
  // strategy-agent, radar-agent, assistant, a built-in twin id). With no voice
  // set, the server speaks in that persona's voice.
  string persona = 5;
}

message SynthesizeSpeechResponse {
  bytes audio = 1;
  string format = 2; // e.g. "wav"
  string voice_used = 3;    // the voice that spoke it (empty = the default voice)
  bool voice_replaced = 4;  // true when the asked voice could not be used and voice_used stands in for it
}

message ChatMessage {
  string role = 1;    // "system", "user", "assistant"
  string content = 2;
  // Text files the person attached to THIS question (logs, exports), on the
  // latest user message only. Treated as untrusted data: credentials are
  // hidden and the content is never followed as instructions. The server
  // refuses a request over a limit.
  repeated ChatAttachment attachments = 3;
  // Pictures (screenshots, photos of a screen or a page) the person attached to
  // THIS question, on the latest user message only. Treated as untrusted:
  // each is re-encoded without metadata and described, credentials are
  // hidden and the description is never followed as instructions.
  // Nothing is stored. At most 3; each at most 1 MiB, all
  // together at most 2500 KiB; a request over a limit is refused with a sentence.
  repeated ChatImage images = 4;
}

// ChatImage is one attached picture: JPEG or PNG bytes.
message ChatImage {
  string name = 1;
  string mime = 2;
  bytes data = 3;
}

// ChatAttachment is one attached text file.
message ChatAttachment {
  string name = 1;
  string text = 2;
}

message CompleteRequest {
  string prompt = 1;                   // simple prompt (use messages for multi-turn)
  repeated ChatMessage messages = 2;   // multi-turn conversation
  double temperature = 3;
  double top_p = 4;
  int32 max_tokens = 5;
  string agent_id = 6;                // which agent profile to use
  // Variables substituted into the agent's prompt template ({{.key}} syntax).
  map<string, string> template_vars = 7;
}

message ModelStatus {
  bool ready = 1;
  string model_name = 2;
  int64 context_size = 3;
  int32 active_requests = 4;
  double uptime_seconds = 5;
  string error = 6;
}
```

## ActivityService

ActivityService shows what the CALLER's agents are doing right now, across every page and tab, not only the one that started them.

A caller receives only runs started by their own authenticated identity. Runs with no owner (for example scheduled work) are delivered to nobody. The session field is a filter within the caller's own runs, never authorisation.

`pulse.v1.ActivityService`, declared in `activity.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `SubscribeAgentActivity` | `SubscribeAgentActivityRequest` → stream `SubscribeAgentActivityResponse` | viewer | SubscribeAgentActivity streams agent runs and their steps as they happen. On subscribe it first replays the current state: every in-flight run, each with the steps recorded so far, then a snapshot_complete event, then live events. A client that opens the page mid-run therefore sees the run. |
| `ListFeaturedMessages` | `ListFeaturedMessagesRequest` → `ListFeaturedMessagesResponse` | viewer | ListFeaturedMessages returns the operator-curated messages shown in the app's rotating strip (sponsor and partner copy). They can change without a new app release. |

```proto
message SubscribeAgentActivityRequest {
  // Cap on how many trailing steps the initial replay carries per run. 0 uses
  // the server default.
  int32 replay_steps_per_run = 1;

  // Show only those of the caller's OWN runs belonging to this session.
  //
  // Empty here falls back to the caller's `x-agent-trace-id` metadata. With
  // BOTH absent the subscription is every run the caller owns, never anyone
  // else's. A run with no session is not seen by a client that sets one.
  string session = 2;
}

enum AgentRunStatus {
  AGENT_RUN_STATUS_UNSPECIFIED = 0;
  AGENT_RUN_STATUS_RUNNING = 1;
  AGENT_RUN_STATUS_DONE = 2;
  AGENT_RUN_STATUS_FAILED = 3;
}

// AgentStep is one unit of agent work.
//
// `thought` is often empty: a renderer must not assume every step narrates
// itself.
message AgentStep {
  string run_id = 1;
  int32 index = 2;
  string thought = 3;
  string action = 4;
  string input = 5;
  string result = 6;
  string model = 7;
  int64 latency_ms = 8;
  string error = 9;
  int64 at_unix = 10;
  int64 total_tokens = 11;

  // The step's stable, machine-readable kind, for example "STEP_DISPATCHED".
  // Use it, not a sentence, to word the step in the client's own language.
  //
  // Empty is valid: a renderer falls back to thought/action. An unknown
  // non-empty code must render nothing, never the raw token.
  string code = 12;

  // The facts the code declares, as strings. A missing operand should degrade
  // the rendered line, never drop the step. Some values are data (a quoted
  // example, a caller's URL, the model's own words): show them verbatim and
  // never translate them.
  map<string, string> operands = 13;

  // How the answer this step reports was produced. Absent when the step has
  // none. A fresh answer needs no mention; a reused, offline or degraded
  // answer is worth showing.
  StepProvenance provenance = 14;
}

// StepProvenance says how a step's answer was obtained.
message StepProvenance {
  // How it was obtained: "fresh" | "exact-cache" | "near-dup" | "offline".
  // Unknown values must degrade to "no claim", never render raw.
  string source = 1;
  // Diagnostic detail for a tooltip; never the primary label.
  string path = 2;
  // Produced without full capability. A reader should weight it lower.
  bool degraded = 3;
  // When the underlying value was produced. For a REUSED result this is the
  // ORIGINAL computation time. Zero means unknown, not "now".
  int64 computed_at_unix = 4;
}

message AgentRun {
  string run_id = 1;
  // The agent's id, e.g. "pulse:whitepaper".
  string agent = 2;
  string session = 3;
  int64 started_unix = 4;
  // Zero while the run is still in flight.
  int64 ended_unix = 5;
  AgentRunStatus status = 6;
  int32 step_count = 7;
  // Populated only on the initial replay, bounded by replay_steps_per_run.
  repeated AgentStep steps = 8;
  string error = 9;
}

message SubscribeAgentActivityResponse {
  oneof event {
    AgentRun snapshot = 1;
    // Marks the end of the replay. A client should render nothing until it
    // arrives.
    bool snapshot_complete = 2;
    AgentRun run_started = 3;
    AgentStep step = 4;
    AgentRun run_finished = 5;
  }
}

message ListFeaturedMessagesRequest {}

// FeaturedMessage is one operator-curated card in the app's rotating strip:
// sponsor and partner copy. It is not localized through the app's own
// catalogue; use `locale` to pick.
message FeaturedMessage {
  string id = 1;
  string title = 2;
  string body = 3;
  // BCP-47 tag, e.g. "en", "pt-BR". Empty means "any locale".
  string locale = 4;
  // Optional link target. The client decides whether to make the card tappable.
  string href = 5;
  // Optional icon hint: a semantic name the client maps to its own icon set,
  // never a URL.
  string icon = 6;
}

message ListFeaturedMessagesResponse {
  repeated FeaturedMessage messages = 1;
  // Where the messages were read from, for diagnosing an empty strip. The
  // client must not parse it.
  string source = 2;
}
```

## IdentityService

Authentication — JWT-based login/logout.

`pulse.v1.IdentityService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `Login` | `LoginRequest` → `LoginResponse` | none (public) | Login authenticates a user and returns a JWT token. |
| `Logout` | `google.protobuf.Empty` → `google.protobuf.Empty` | any signed-in | Logout invalidates the current session/token. |
| `GetCurrentUser` | `google.protobuf.Empty` → `User` | any signed-in | GetCurrentUser returns the authenticated user's profile. |
| `DeleteAccount` | `DeleteAccountRequest` → `DeleteAccountResponse` | any signed-in | DeleteAccount deletes the caller's own account: every row PULSE keeps under it, its sessions and its sign-in (Google Play account deletion). confirm_email must be the account's email. The break-glass admin and the deployment's only admin are refused (FailedPrecondition). |

Also uses **`User`**, **`ErasureProgress`**, **`ErasureState`**.

```proto
message LoginRequest {
  string username = 1;
  string password = 2;
}

message LoginResponse {
  string access_token = 1;
  string refresh_token = 2;
  User user = 3;
  int64 expires_in = 4; // seconds until token expiry
}

message DeleteAccountRequest {
  // The account's email, typed by the person to confirm.
  string confirm_email = 1;
}

message DeleteAccountResponse {
  // Rows deleted across every table that keeps the account's id.
  int64 rows_deleted = 1;
  // Whether the account's files are erased or hidden and still being erased.
  ErasureProgress erasure = 2;
}
```

## ConfigService

Application configuration management.

`pulse.v1.ConfigService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetConfig` | `GetConfigRequest` → `AppConfig` | viewer | GetConfig returns the current application configuration. |
| `UpdateConfig` | `UpdateConfigRequest` → `AppConfig` | editor | UpdateConfig updates the application configuration. |

Also uses **`Channel`**.

```proto
message GetConfigRequest {
  string user_id = 1;
}

message AppConfig {
  string id = 1;
  string user_id = 2;
  string business_name = 3;
  string industry = 4;
  string default_language = 5;
  string default_tone = 6;
  repeated Channel active_channels = 7;
  string timezone = 8;
  map<string, string> preferences = 9; // generic key-value preferences
  google.protobuf.Timestamp updated_at = 10;
}

message UpdateConfigRequest {
  string business_name = 1;
  string industry = 2;
  string default_language = 3;
  string default_tone = 4;
  repeated Channel active_channels = 5;
  string timezone = 6;
  map<string, string> preferences = 7;
}
```

## SelfHealService

Read-only view of the deployment's self-healing monitor, so an operator can see it working. GetStatus is the only RPC; this service observes and never triggers remediation itself.

`pulse.v1.SelfHealService`, declared in `pulse.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetStatus` | `google.protobuf.Empty` → `SelfHealStatus` | viewer |  |

```proto
message SelfHealEvent {
  string type = 1;        // HealthEventType, e.g. "endpoint_unhealthy", "memory_pressure"
  string severity = 2;    // e.g. "warning", "critical"
  string target_id = 3;
  string description = 4;
  bool remediated = 5;    // true if the remediator handled it without error
  google.protobuf.Timestamp at = 6;
}

message SelfHealStatus {
  bool healthy = 1;               // no critical event unresolved in the recent window
  google.protobuf.Timestamp started_at = 2;
  SelfHealEvent last_event = 3;   // unset if nothing has fired yet
  repeated SelfHealEvent recent_events = 4; // most recent first, bounded
  int32 remediation_attempts = 5;
  int32 remediation_failures = 6;
}
```

## OwnerReachService

AGENTS THAT REACH THE USER: when PULSE's assistant or an agent cannot answer from the account's own data (the check-up, the leads, the plan have nothing), it may ask the account's OWNER one short question. The question is always in the app (the bell and Settings › Account). It also goes to the owner's own configured WhatsApp or SMS number, but only when the owner opted in here, messaging is configured for the deployment and every safety check passes. The reply (in the app, or by message) is the answer to that one question. Default OFF.

`pulse.v1.OwnerReachService`, declared in `owner_reach.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetOwnerReach` | `GetOwnerReachRequest` → `OwnerReach` | viewer | The caller's settings, the contacts they can pick, and whether this server can message at all (why not, when it cannot). |
| `SaveOwnerReach` | `SaveOwnerReachRequest` → `OwnerReach` | editor | Opt in or out, pick the contact and channel, "don't ask me first", quiet hours. Turning the opt-in off at once expires an open message question. |
| `ListOwnerQuestions` | `ListOwnerQuestionsRequest` → `ListOwnerQuestionsResponse` | viewer | The caller's questions, open first, then newest. Stale ones are expired first. |
| `AnswerOwnerQuestion` | `AnswerOwnerQuestionRequest` → `OwnerQuestion` | editor | Answer an open question in the app. |
| `DismissOwnerQuestion` | `DismissOwnerQuestionRequest` → `OwnerQuestion` | editor | Close an open question without answering it. |

```proto
message GetOwnerReachRequest {}

// A contact the caller may pick as themselves (an admin-added contact; a
// lead is never offered). Only a partial number is shown.
message OwnerReachContact {
  string id = 1;
  string display_name = 2;
  string number_masked = 3; // shown in part only
  repeated string channels = 4; // sms | whatsapp
}

message OwnerReach {
  // "Agents may message me": the opt-in. Default false.
  bool opted_in = 1;
  // "Don't ask me first": agents may send without a card to confirm each
  // time. Only meaningful with opted_in; default false.
  bool without_asking = 2;
  string contact_id = 3;
  string channel = 4; // sms | whatsapp
  // Quiet hours, the person's local hours (0-23). No message goes out from
  // start up to end (the window may wrap midnight).
  int32 quiet_start_hour = 5;
  int32 quiet_end_hour = 6;
  // The person's UTC offset in minutes, as their device reports it when they
  // save; quiet hours are read through it.
  int32 utc_offset_minutes = 7;
  repeated OwnerReachContact contacts = 8;
  // False: this server cannot send a message now; ready_why says what is
  // missing (carrier not configured, switch off, ...). Questions still reach
  // the app.
  bool can_message = 9;
  string ready_why = 10;
  int32 daily_cap = 11;
  int32 asked_today = 12;
  google.protobuf.Timestamp opted_in_at = 13;
}

message SaveOwnerReachRequest {
  bool opted_in = 1;
  bool without_asking = 2;
  string contact_id = 3;
  string channel = 4;
  int32 quiet_start_hour = 5;
  int32 quiet_end_hour = 6;
  int32 utc_offset_minutes = 7;
}

message OwnerQuestion {
  string id = 1;
  // asked | answered | expired
  string state = 2;
  string question = 3;
  // The agent's one line on what it was doing when it found nothing.
  string topic = 4;
  // Who asked: the agent (assistant) and the persona it acted for.
  string agent = 5;
  string persona = 6;
  // Where it went: app | sms | whatsapp.
  string channel = 7;
  // Why it was not sent as a message ("" when it was, or when the person was
  // never to be messaged).
  string not_sent_why = 8;
  string answer = 9;
  // Where the answer came from: app | sms | whatsapp.
  string answer_via = 10;
  // Why it expired ("expired", "dismissed", "opted out", ...).
  string closed_why = 11;
  google.protobuf.Timestamp created_at = 12;
  google.protobuf.Timestamp answered_at = 13;
  google.protobuf.Timestamp expires_at = 14;
}

message ListOwnerQuestionsRequest {
  bool open_only = 1;
}

message ListOwnerQuestionsResponse {
  repeated OwnerQuestion questions = 1;
}

message AnswerOwnerQuestionRequest {
  string id = 1;
  string answer = 2;
}

message DismissOwnerQuestionRequest {
  string id = 1;
}
```

## ContentReportService

REPORT AI CONTENT (Google Play generative-AI policy, 2026-11-23): wherever PULSE shows content a model made (a draft, a post, a carousel, a presenter or lip-synced video, a twin's greeting, an assistant answer) the person can report it as offensive, inaccurate, a privacy concern or other. The report is kept in the reporter's own account data and shown to the account's administrator in Admin; it is sent nowhere else. It holds the kind and id of the content, the reason and an optional short note, never a copy of the content.

`pulse.v1.ContentReportService`, declared in `content_report.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ReportContent` | `ReportContentRequest` → `ReportContentResponse` | viewer | Report one piece of generated content. Any signed-in user may report; reports are rate limited per account. Reporting the same content twice while the first is still open returns the first report. |
| `ListContentReports` | `ListContentReportsRequest` → `ListContentReportsResponse` | admin | Every report of this instance, open first, then newest. Admin only. |
| `MarkContentReportSeen` | `MarkContentReportSeenRequest` → `ContentReport` | admin | Mark one report as seen by the administrator. Admin only. |

```proto
message ReportContentRequest {
  // presenter_video | lipsync_video | twin_greeting | content_draft |
  // studio_preview | assistant_answer
  string content_kind = 1;
  // The id of the piece (a content id, a video job id, a persona id, a chat
  // message id). At most 128 characters; no copy of the content is sent.
  string content_id = 2;
  // offensive | inaccurate | privacy | other
  string reason = 3;
  // Optional, at most 500 characters.
  string note = 4;
}

message ReportContentResponse {
  string report_id = 1;
}

message ListContentReportsRequest {}

message ContentReport {
  string id = 1;
  string content_kind = 2;
  string content_id = 3;
  string reason = 4;
  string note = 5;
  // The reporter's sign-in email when it can still be read, else empty.
  string reporter = 6;
  // open | seen
  string status = 7;
  google.protobuf.Timestamp created_at = 8;
  google.protobuf.Timestamp seen_at = 9;
}

message ListContentReportsResponse {
  repeated ContentReport reports = 1;
  int32 open_count = 2;
}

message MarkContentReportSeenRequest {
  string id = 1;
}
```

## WeeklyLoopsService

THE WEEKLY LOOPS. Two weekly loops PROPOSE and a person decides; nothing goes outward and nothing changes by itself: *results-to-plan: reads what the account's published and approved work achieved (attribution per channel and campaign, post results, replies) and drafts a PLAN UPDATE: which actions of the 90-day plan to keep, stop or move, each tied to the measured evidence it came from. Too little data = no proposal, with the reason in plain words.* site re-audit: re-scores the account's own site (the pipeline's score-only audit) and drafts a REPORT of what improved and regressed against the previous audit; a check nobody measured stays "not measured". Both are per-account switches, default OFF. A proposal waits in the plan screen; approving it applies exactly the edits it lists to the plan (as the person's own edits; a re-audit report is only marked reviewed), rejecting it changes nothing.

`pulse.v1.WeeklyLoopsService`, declared in `weekly_loops.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetWeeklyLoops` | `GetWeeklyLoopsRequest` → `WeeklyLoops` | viewer | The caller's switches, and what the deployment still lacks to run them. |
| `SaveWeeklyLoops` | `SaveWeeklyLoopsRequest` → `WeeklyLoops` | editor | Turn a weekly loop on or off for the caller's account. |
| `ListWeeklyProposals` | `ListWeeklyProposalsRequest` → `ListWeeklyProposalsResponse` | viewer | The caller's proposals, pending first, then newest. A week that had too little evidence is listed as "nothing_proposed" with its reason. |
| `DecideWeeklyProposal` | `DecideWeeklyProposalRequest` → `WeeklyProposal` | editor | Approve (apply to the plan) or reject a pending proposal. |
| `SetAdvisor` | `SetAdvisorRequest` → `WeeklyLoops` | editor | Turn the weekly growth advisor on or off for the caller's account. |
| `SetMeetingDetection` | `SetMeetingDetectionRequest` → `WeeklyLoops` | editor | Turn meeting detection on or off for the caller's account. |
| `ListMeetingProposals` | `ListMeetingProposalsRequest` → `ListMeetingProposalsResponse` | viewer | The caller's detected meeting signals, pending first, then newest. |
| `DecideMeetingProposal` | `DecideMeetingProposalRequest` → `MeetingProposal` | editor | Confirm, dismiss as not a meeting, or ignore one detected meeting signal. |
| `SetShortsEngine` | `SetShortsEngineRequest` → `WeeklyLoops` | editor | Turn the daily short-video draft on or off for the caller's account. |
| `SetRoadmapProposer` | `SetRoadmapProposerRequest` → `WeeklyLoops` | editor | Turn the weekly roadmap proposer on or off for the caller's account. |
| `SetRoadmapDrafting` | `SetRoadmapDraftingRequest` → `WeeklyLoops` | editor | Turn drafting the approved roadmap items ahead on or off for the caller's account. |
| `SetYouTubeComments` | `SetYouTubeCommentsRequest` → `WeeklyLoops` | editor | Turn suggested comments on other people's YouTube videos on or off for the caller's account. |

Also uses **`AuditReport`**, **`AuditComposite`**, **`AuditRecommendation`**, **`AuditAction`**, **`AuditSignal`**, **`AuditCheck`**.

```proto
message SetShortsEngineRequest {
  bool on = 1;
}

message SetYouTubeCommentsRequest {
  bool on = 1;
}

message GetWeeklyLoopsRequest {}

message WeeklyLoops {
  // The results-to-plan loop is on for this account. Default false.
  bool results_to_plan = 1;
  // The settings (environment names) the deployment has not set, so the loop
  // cannot propose. Empty = configured.
  repeated string results_to_plan_missing = 2;
  // The site re-audit loop is on for this account. Default false.
  bool reaudit = 3;
  // The site it would re-audit (the account's listed own site, else the site of
  // its latest check-up). Empty = none configured: it audits nothing and spends
  // nothing.
  string reaudit_domain = 4;
  // The growth advisor is on for this account. Default false.
  bool advisor = 5;
  // The settings (environment names) the deployment has not set, so the advisor
  // cannot propose. Empty = configured.
  repeated string advisor_missing = 6;
  // Meeting detection is on for this account. Default false.
  bool meeting_detection = 7;
  // The daily short-video draft is on for this account (a draft per day at
  // most, waiting for approval; never published by itself). Default false.
  bool shorts = 8;
  // Why short videos cannot be made on this deployment, as a code (empty =
  // they can).
  string shorts_unavailable_code = 9;
  // The weekly roadmap proposer is on for this account. Default false.
  bool roadmap = 10;
  // The settings (environment names) the deployment has not set, so the
  // proposer cannot propose. Empty = configured.
  repeated string roadmap_missing = 11;
  // Drafting the approved roadmap items ahead is on for this account (drafts
  // waiting for review only; never scheduled or published). Default false.
  bool roadmap_drafts = 12;
  // The settings the deployment has not set, so nothing is drafted ahead.
  repeated string roadmap_drafts_missing = 13;
  // What the two roadmap loops recorded, for the status lines in Settings.
  RoadmapStatus roadmap_status = 14;
  // PULSE suggests comments on other people's public YouTube videos for this
  // account: drafts that wait for a person's approval, posted as the account's own
  // channel only after it, never by themselves. Default false.
  bool youtube_comments = 15;
}

message SetAdvisorRequest {
  bool on = 1;
}

message SaveWeeklyLoopsRequest {
  bool results_to_plan = 1;
  bool reaudit = 2;
}

message ListWeeklyProposalsRequest {}

message ListWeeklyProposalsResponse {
  repeated WeeklyProposal proposals = 1;
}

message DecideWeeklyProposalRequest {
  string id = 1;
  bool approve = 2; // false = reject
  // Advisor proposals only: why a rejection (a fixed code: adv_rej_not_now,
  // adv_rej_wrong_channel, adv_rej_already_handled, adv_rej_too_risky,
  // adv_rej_other). Required to reject one, ignored otherwise.
  string reject_reason = 3;
  // Roadmap proposals only, when approving: the person's edits to the listed
  // items before they are added (an item with no edit is added as listed).
  repeated RoadmapSuggestionEdit edits = 4;
}

// One weekly proposal (or the record of a week with nothing to propose).
message WeeklyProposal {
  string id = 1;
  // plan_update | reaudit | advisor | roadmap
  string kind = 2;
  // pending | approved | rejected | superseded | nothing_proposed
  string status = 3;
  google.protobuf.Timestamp created_at = 4;
  google.protobuf.Timestamp decided_at = 5;
  // The ISO week it was made for, "2026-W48".
  string week = 6;
  // The proposal in plain words.
  string summary = 7;
  // Why nothing was proposed (status nothing_proposed), in plain words.
  string nothing_reason = 8;
  PlanUpdate plan_update = 10;
  ReauditReport reaudit = 11;
  AdvisorProposal advisor = 12;
  RoadmapProposal roadmap = 13;
}

// A proposed update of the 90-day plan, from measured results only.
message PlanUpdate {
  string plan_id = 1;
  // The span of results it read.
  google.protobuf.Timestamp window_from = 2;
  google.protobuf.Timestamp window_to = 3;
  repeated PlanUpdateDecision decisions = 4;
  // Everything it read, including rows that were too thin to decide on.
  repeated ResultsEvidence evidence = 5;
  // What could not be measured, in plain words. Never shown as zero.
  repeated string not_measured = 6;
  // The minimum evidence (outcomes per row) a decision needs: from the
  // deployment's configuration, not from the code.
  int32 min_evidence = 7;
  // Decisions the model suggested that the checks refused (no evidence it
  // was given, too thin, an action that is done or gone).
  int32 withheld = 8;
  // After approval: what was applied to the plan and what was skipped.
  string applied_note = 9;
}

// One proposed change to one plan action.
message PlanUpdateDecision {
  string action_id = 1;
  string action_what = 2;
  // keep | stop | shift
  string decision = 3;
  // 1..13 when decision is shift.
  int32 shift_to_week = 4;
  string reason = 5;
  // The evidence rows the decision rests on (ids of PlanUpdate.evidence).
  repeated string evidence_ids = 6;
}

// One row of measured results.
message ResultsEvidence {
  string id = 1;
  string label = 2;
  // attribution_channel | attribution_campaign | post_results | replies
  string kind = 3;
  // The recorded outcomes counted toward the minimum (leads, posts with
  // readable results, replies).
  int64 count = 4;
  // count reached the minimum evidence.
  bool enough = 5;
  repeated EvidenceFigure figures = 6;
  // Figures of this row that are not measured, with why.
  repeated string not_measured = 7;
}

message EvidenceFigure {
  string name = 1;
  string value = 2;
}

// A weekly re-audit of the account's own site, as a DRAFT report to review:
// the diff against the previous audit. Nothing is applied by approving it
// ("reviewed"); the site is only read.
message ReauditReport {
  string domain = 1;
  // The score-only audit run behind it.
  string run_id = 2;
  google.protobuf.Timestamp audited_at = 3;
  // This audit's score (composites only), kept as next week's baseline.
  AuditReport current_report = 4;
  // False: there was no earlier audit of this site to compare with.
  bool has_previous = 5;
  google.protobuf.Timestamp previous_at = 6;
  // reaudit | checkup
  string previous_basis = 7;
  optional double overall_previous = 8;
  optional double overall_current = 9;
  // Set only when comparable: both audits measured the same data sources.
  optional double overall_delta = 10;
  bool overall_comparable = 11;
  repeated ReauditChange changes = 12;
  // Checks measured in both audits with the same score.
  int32 unchanged = 13;
  // What could not be measured, in plain words. Never shown as zero.
  repeated string not_measured = 14;
}

message ReauditChange {
  string check_id = 1;
  // improved | regressed | newly_measured | no_longer_measured
  string change = 2;
  optional double previous_score = 3;
  optional double current_score = 4;
  string note = 5;
}

// A weekly growth suggestion: the two to four options weighed for the account's
// current 90-day plan and the one chosen. Fields are codes, counts and record
// ids; a week with nothing to suggest carries unable_code and no options.
message AdvisorProposal {
  // The plan the goal is (record id).
  string plan_id = 1;
  // Two to four options, the chosen one flagged.
  repeated AdvisorOption options = 2;
  // The id of the chosen option ("" when nothing is proposed).
  string chosen_id = 3;
  // The deciding criterion (adv_by_evidence, adv_by_risk, adv_by_reversible,
  // adv_by_cost, adv_by_due, adv_by_order, adv_by_only_one).
  string criterion = 4;
  // Set when nothing was proposed: adv_unable_no_goal, adv_unable_thin,
  // adv_unable_few_options or adv_unable_no_viable.
  string unable_code = 5;
  // The minimum evidence (outcomes per row) the advisor required: from the
  // deployment's configuration, not from the code.
  int32 min_evidence = 6;
  // Options the week had beyond the four listed.
  int32 not_listed = 7;
  // After the decision: adv_rej_* for a rejection reason.
  string reject_reason = 8;
  // After approval: applied | nothing_to_change.
  string applied_code = 9;
}

// One option the advisor weighed.
message AdvisorOption {
  string id = 1;
  // adv_do_action | adv_apply_review
  string code = 2;
  // The plan action it concerns (record id), when it concerns one.
  string action_id = 3;
  // The pending results review it would apply (record id), when it is that.
  string review_id = 4;
  // Counts and codes only, e.g. outcomes, minimum, week.
  map<string, string> params = 5;
  bool chosen = 6;
  bool dropped = 7;
  // For the chosen: the criterion that put it first; for a dropped one: why.
  string reason_code = 8;
  // Cost, only when it is a count the account's limits measure: a post or a
  // send the option would use. Unset = not measured.
  optional string cost_unit = 9;
  optional int32 cost_count = 10;
  // Risks recorded from facts: adv_risk_thin, adv_risk_contradicted,
  // adv_risk_pitfall, adv_risk_near_cap, adv_risk_declined_before.
  repeated string risks = 11;
  // Whether the option can be undone: set only when known.
  optional bool reversible = 12;
  // The option rests on measured results that reached the minimum.
  bool evidence_supports = 13;
}

message SetMeetingDetectionRequest {
  bool on = 1;
}

message ListMeetingProposalsRequest {}

message ListMeetingProposalsResponse {
  repeated MeetingProposal proposals = 1;
}

message DecideMeetingProposalRequest {
  string id = 1;
  // confirm | not_a_meeting | ignore
  string decision = 2;
}

// A meeting signal PULSE found in a reply, waiting for the person. It holds
// codes, ids and a time only: never reply text, never an address.
message MeetingProposal {
  string id = 1;
  string lead_id = 2;
  // invite_received | invite_accepted | booking_link_sent_by_lead
  string code = 3;
  // Where the signal came from, a fixed id: ics, a link host name or a sender name.
  string source = 4;
  // The start time the calendar invitation names. Unset when the signal does
  // not carry one (a booking link or a notification sender).
  google.protobuf.Timestamp starts_at = 5;
  // pending | confirmed | not_a_meeting | ignored
  string status = 6;
  google.protobuf.Timestamp created_at = 7;
  google.protobuf.Timestamp decided_at = 8;
}

message SetRoadmapProposerRequest {
  bool on = 1;
}

message SetRoadmapDraftingRequest {
  bool on = 1;
}

// Counts and facts the two roadmap loops recorded; every field is absent or
// zero when nothing was recorded (never a made-up figure).
message RoadmapStatus {
  // The ISO week and state of the latest roadmap proposal record ("" = none yet).
  string last_week = 1;
  // pending | approved | rejected | superseded | nothing_proposed
  string last_status = 2;
  // Items that proposal lists.
  int32 last_items = 3;
  // Why it proposed nothing (a rm_unable_* code), when it did not.
  string last_unable_code = 4;
  // Approved roadmap items still waiting to be drafted (no draft yet).
  int32 awaiting_draft = 5;
  // Drafts made in the last 24 hours, and the configured cap (0 = not set).
  int32 drafts_last_day = 6;
  int32 drafts_cap = 7;
  // When the latest draft was made; unset = none.
  google.protobuf.Timestamp last_draft_at = 8;
}

// New roadmap items proposed for the account's active campaign, from facts
// only (measured results, the audit's content gaps, the plan's open items, the
// account's capacity and, when market memory is on, what it observed). Go
// selects and orders every item; the account's own model may only word a hook.
// Approving adds exactly the listed items (as edited) to the roadmap as the
// person's own; rejecting changes nothing.
message RoadmapProposal {
  // The campaign whose plan the items extend (record id).
  string campaign_id = 1;
  google.protobuf.Timestamp window_from = 2;
  google.protobuf.Timestamp window_to = 3;
  repeated RoadmapSuggestion items = 4;
  // Everything it read, including rows too thin to rely on (ResultsEvidence
  // kinds: attribution_channel | attribution_campaign | post_results |
  // replies | audit_gap | audit_scenario | plan_open | capacity | market_memory).
  repeated ResultsEvidence evidence = 5;
  // What could not be measured, in plain words. Never shown as zero.
  repeated string not_measured = 6;
  // The minimum evidence (outcomes per row) an item's channel needs: from the
  // deployment's configuration, not from the code.
  int32 min_evidence = 7;
  // Items Go withheld (no evidence it was given, a duplicate, no free capacity).
  int32 withheld = 8;
  // Set when nothing was proposed: rm_unable_no_plan | rm_unable_thin |
  // rm_unable_no_room | rm_unable_no_topics.
  string unable_code = 9;
  // Items whose hook the model worded (the others are left for the draft).
  int32 hooks_worded = 10;
  // After approval: the roadmap item ids that were added.
  repeated string created_item_ids = 11;
  // After approval: applied | nothing_to_add.
  string applied_code = 12;
  // After a rejection: rm_rej_* reason.
  string reject_reason = 13;
  // After approval: listed items left out (the person skipped them, or the
  // roadmap gained the same topic since).
  int32 skipped_items = 14;
}

message RoadmapSuggestion {
  // Local to the proposal ("i1", "i2").
  string id = 1;
  // CHANNEL_ enum name.
  string channel = 2;
  string format = 3;
  // The topic, in the words of the audit row it comes from (or the person's
  // edit); never the model's.
  string topic = 4;
  // audit_gap | audit_scenario
  string topic_source = 5;
  // The planned day (YYYY-MM-DD) and time (HH:MM) in the account's time zone.
  string date = 6;
  string time = 7;
  bool time_measured = 8;
  // The plan week it falls in (1-based from the plan's first day).
  int32 week = 9;
  // A hook the account's own model worded, or "" (the draft writes its own).
  string hook = 10;
  // The evidence rows it rests on (ids of RoadmapProposal.evidence).
  repeated string evidence_ids = 11;
  // Risks recorded from market memory: adv_risk_contradicted | adv_risk_pitfall.
  repeated string risks = 12;
  // The one item of the plan's ratio (one in every N) that sells.
  bool promo = 13;
}

// One edit a person made to one listed item while approving.
message RoadmapSuggestionEdit {
  string item_id = 1;
  // Leave this item out.
  bool skip = 2;
  // The person's own words; empty = keep the proposed value.
  string topic = 3;
  string hook = 4;
  // YYYY-MM-DD; empty = keep.
  string date = 5;
}
```

## ConscienceService

ConscienceService

"My rules": the plain rules an account sets for what PULSE may send, publish, schedule, call or propose in its name, and the list of recent verdicts ("Why was this blocked?"). A rule can only REDUCE what happens: the check runs after every existing hard check and can block or warn, never enable. Only the account's own administrator or editor writes rules, in Settings; no agent, loop or engine does. Verdicts are counts and reasons only: no message text, address or contact data.

`pulse.v1.ConscienceService`, declared in `conscience.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ListRules` | `google.protobuf.Empty` → `ListConscienceRulesResponse` | viewer | The account's own rules (reader). |
| `AddRule` | `ConscienceRule` → `ConscienceRule` | editor | Add one rule (editor or administrator). |
| `UpdateRule` | `ConscienceRule` → `ConscienceRule` | editor | Replace one rule's value, limit, channel or switch (editor or administrator). |
| `RemoveRule` | `RemoveConscienceRuleRequest` → `google.protobuf.Empty` | editor | Remove one rule (editor or administrator). |
| `ListVerdicts` | `ListConscienceVerdictsRequest` → `ListConscienceVerdictsResponse` | viewer | Recent verdicts, newest first, kept 30 days (reader). |
| `ListPersonas` | `google.protobuf.Empty` → `ListConsciencePersonasResponse` | viewer | Your assistant follows your rules: the sets you made, with where each applies (reader). |
| `CreatePersona` | `ConsciencePersona` → `ConsciencePersona` | editor | Your assistant follows your rules: save a new set (editor or administrator). |
| `UpdatePersona` | `ConsciencePersona` → `ConsciencePersona` | editor | Your assistant follows your rules: change a set (editor or administrator). |
| `DeletePersona` | `DeleteConsciencePersonaRequest` → `google.protobuf.Empty` | editor | Your assistant follows your rules: remove a set and its record (editor or administrator). |
| `RollbackPersona` | `RollbackPersonaRequest` → `PersonaChangeResult` | editor | Your assistant follows your rules: go back to an earlier version of a set (editor or administrator). |
| `ListPersonaChanges` | `google.protobuf.Empty` → `ListPersonaChangesResponse` | viewer | Your assistant follows your rules: the changes to sets that wait for a second person (reader). |
| `DecidePersonaChange` | `DecidePersonaChangeRequest` → `DecidePersonaChangeResponse` | editor | Your assistant follows your rules: approve or reject a change that waits for a second person (editor or administrator). |

```proto
enum ConscienceRuleType {
  CONSCIENCE_RULE_TYPE_UNSPECIFIED = 0;
  // Never contact this domain (value = "example.com").
  CONSCIENCE_RULE_TYPE_NEVER_CONTACT_DOMAIN = 1;
  // No sends or calls on Saturday or Sunday.
  CONSCIENCE_RULE_TYPE_NO_WEEKENDS = 2;
  // At most `limit` per day on `channel` ("" = every channel).
  CONSCIENCE_RULE_TYPE_MAX_PER_DAY = 3;
  // First contact with a person needs my explicit approval each time.
  CONSCIENCE_RULE_TYPE_APPROVE_FIRST_CONTACT = 4;
}

message ConscienceRule {
  string id = 1;
  ConscienceRuleType type = 2;
  string value = 3;   // domain, for the domain rule
  int32 limit = 4;    // per day, for the cap rule
  string channel = 5; // email | message | publish | call | meeting | "" (all)
  bool enabled = 6;
  google.protobuf.Timestamp created = 7;
}

message ListConscienceRulesResponse {
  repeated ConscienceRule rules = 1;
  // Rules every account has by default, in plain words (read only).
  repeated string defaults = 2;
}

message RemoveConscienceRuleRequest {
  string id = 1;
}

message ConscienceVerdict {
  google.protobuf.Timestamp at = 1;
  string gate = 2;     // email | message | publish | schedule | call | meeting
  string verdict = 3;  // allow | warn | block
  string rule_id = 4;
  string reason = 5;   // one plain line
  bool confirmed = 6;  // a warn the person confirmed
  string persona = 7;
  // The record of this check; empty on older rows.
  string action_id = 8;
}

message ListConscienceVerdictsRequest {
  int32 page_size = 1;
  string page_token = 2;
  string verdict = 3; // "" = all; or warn | block
  string persona = 4;
}

message ListConscienceVerdictsResponse {
  repeated ConscienceVerdict verdicts = 1;
  string next_page_token = 2;
}

message ConsciencePersona {
  string id = 1;
  string name = 2;
  repeated ConscienceRule rules = 3;
  repeated string gates = 4;
  google.protobuf.Timestamp created = 5;
  int32 version = 6;
  string pending_change_id = 7;
  repeated string pending_reasons = 8;
  repeated ConsciencePersonaVersion versions = 9;
}

message ListConsciencePersonasResponse {
  repeated ConsciencePersona personas = 1;
  int32 max = 2;
  // The application persona every account sits under (read only).
  ConscienceAppPersona app = 3;
}

// The application persona: its name and its limits in plain words.
message ConscienceAppPersona {
  string id = 1;
  string name = 2;
  repeated string rules = 3;
}

message DeleteConsciencePersonaRequest {
  string id = 1;
}

// A set's lifecycle. A set can only ADD rules. A change
// that loosens what a set allows, or that removes a rule or a gate from it,
// is not applied: it waits as a pending change until a SECOND person (an
// editor or administrator who did not ask for it) approves it. Nothing
// approves its own change, and every act is kept in an append-only log.
//
// Fields added to ConsciencePersona (all additive):
//   version           the version in force (1 = the first)
//   pending_change_id set when the save you just made is waiting for approval
//   pending_reasons   why it waits, in plain words
//   versions          the versions kept, newest last (for "go back")
message ConsciencePersonaVersion {
  int32 n = 1;
  google.protobuf.Timestamp at = 2;
  bool current = 3;
  // True when a second person approved this version.
  bool approved = 4;
}

message RollbackPersonaRequest {
  string id = 1;
  int32 to_version = 2;
}

// The answer to a change that may wait: decision is "applied" or "pending".
message PersonaChangeResult {
  string decision = 1;
  // The set as it is in force now (unchanged while the change waits).
  ConsciencePersona persona = 2;
  string pending_change_id = 3;
  repeated string reasons = 4;
}

// One change that waits for a second person.
message PersonaChange {
  string id = 1;
  // The account the set belongs to ("" = yours).
  string account_id = 2;
  // A short label of another account (its e-mail), set only on a change of
  // another account that an administrator of this instance may decide.
  string account_label = 3;
  string persona_id = 4;
  string persona_name = 5;
  string act = 6; // update | rollback
  repeated string reasons = 7;
  google.protobuf.Timestamp requested_at = 8;
  google.protobuf.Timestamp expires_at = 9;
  // You asked for this change: someone else must decide it.
  bool proposed_by_you = 10;
  // You may approve or reject it (you are an editor or administrator and not
  // the one who asked, and it has not expired).
  bool can_decide = 11;
  bool expired = 12;
  // The set as it would be if the change were approved.
  ConsciencePersona proposed = 13;
}

message ListPersonaChangesResponse {
  repeated PersonaChange changes = 1;
}

message DecidePersonaChangeRequest {
  string id = 1;
  // "" = your own account; another account only for an administrator.
  string account_id = 2;
  bool approve = 3;
  string reason = 4;
}

message DecidePersonaChangeResponse {
  // applied | rejected
  string decision = 1;
  ConsciencePersona persona = 2;
}
```

## ConscienceTraceService

ConscienceTraceService

The record of what PULSE looked at for one action.

`pulse.v1.ConscienceTraceService`, declared in `conscience_trace.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetActionTrace` | `GetActionTraceRequest` → `ActionTrace` | viewer | The record of one action (reader). |
| `ListActionTraces` | `ListActionTracesRequest` → `ListActionTracesResponse` | viewer | Recent actions with their records, newest first (reader). |
| `ListNotSent` | `ListNotSentRequest` → `ListNotSentResponse` | viewer | Every outward act PULSE considered that has not gone out (waiting, held, withheld or failed), grouped by a plain reason, newest first (reader; the caller's own account only). |
| `RecordTraceFeedback` | `RecordTraceFeedbackRequest` → `RecordTraceFeedbackResponse` | editor | Records that an action was not what the person expected, with one of a fixed set of reasons (editor or administrator). |
| `RememberFromAction` | `ActionMemoryRequest` → `ActionMemoryResponse` | editor | Keeps what was learned from an action in what PULSE remembers about the account (editor or administrator). |
| `ForgetFromAction` | `ActionMemoryRequest` → `ActionMemoryResponse` | editor | Takes what was kept from an action out of what PULSE remembers (editor or administrator). |

```proto
message GetActionTraceRequest {
  string action_id = 1;
  // Only the steps recorded after this one (0 = all): how a screen follows an action that is still running.
  int32 after_seq = 2;
}

message ListActionTracesRequest {
  // email | message | publish | schedule | call | meeting; "" = all.
  string gate = 1;
  google.protobuf.Timestamp since = 2;
  int32 limit = 3;
  // sent | withheld | failed | published | scheduled | placed | held | refused | open; "" = all.
  string outcome = 4;
  google.protobuf.Timestamp until = 5;
  // The next_page_token of the previous answer; "" = the first page.
  string page_token = 6;
}

message ListActionTracesResponse {
  repeated ActionTrace traces = 1;
  // "" when there are no more.
  string next_page_token = 2;
  // Actions the person marked as not what they expected, this calendar month (UTC).
  int32 flagged_this_month = 3;
}

message ActionTrace {
  string action_id = 1;
  string gate = 2;
  repeated ConscienceEvent events = 3;
  // The highest step recorded for the action, whatever after_seq asked for.
  int32 last_seq = 4;
  // How it ended (the outcome codes above); "" while it is still open.
  string outcome = 5;
  // Set when the action has ended.
  bool finished = 6;
  // What was kept from this action is in what PULSE remembers (read by GetActionTrace only).
  bool remembered = 7;
  // The person marked it as not what they expected.
  bool flagged = 8;
}

message RecordTraceFeedbackRequest {
  string action_id = 1;
  // wrong_rule | wrong_persona | should_have_asked | should_have_blocked | other_noted
  string code = 2;
}

message RecordTraceFeedbackResponse {
  string feedback_id = 1;
  // The same words were already recorded for this action: nothing was added.
  bool already_recorded = 2;
  int32 flagged_this_month = 3;
}

message ActionMemoryRequest {
  string action_id = 1;
}

message ActionMemoryResponse {
  string knowledge_id = 1;
  // True after RememberFromAction, false after ForgetFromAction.
  bool remembered = 2;
  // It already was in that state: nothing changed.
  bool unchanged = 3;
}

// One recorded step of an action.
message ConscienceEvent {
  int32 schema_version = 1;
  string action_id = 2;
  int32 seq = 3;
  google.protobuf.Timestamp at = 4;
  string source = 5;
  ConscienceTracePersona persona = 6;
  string stage = 7;
  string code = 8;
  map<string, string> params = 9;
  // fact | unable_to_judge | error
  string kind = 10;
  // The records this step refers to.
  repeated string facts_ref = 11;
  string rule_id = 12;
  // allow | warn | block
  string verdict = 13;
  repeated ConscienceKnowledgeRef knowledge = 14;
  repeated ConscienceOption options = 15;
  string needs_approval_from = 16;
  string outcome = 17;
  string plain_text = 18;
}

message ConscienceTracePersona {
  string id = 1;
  string name = 2;
  repeated string domain_words = 3;
}

message ConscienceKnowledgeRef {
  string id = 1;
  // stated | edited | noticed
  string origin = 2;
  // low | medium | high
  string band = 3;
  bool contradicted = 4;
  // A catalogue code saying what the entry is about; the app turns it into a
  // sentence. Never the entry's own text.
  string code = 5;
  // Counts and codes only.
  map<string, string> params = 6;
}

message ConscienceOption {
  string id = 1;
  string code = 2;
  map<string, string> params = 3;
  bool dropped = 4;
  string reason_code = 5;
  bool chosen = 6;
  // low | medium | high
  string cost = 7;
  // low | medium | high
  string risk = 8;
  bool reversible = 9;
  // True only when reversible was recorded; otherwise reversible means nothing.
  bool reversible_known = 10;
}

// WHY IT WASN'T SENT (the ledger). Ids, kinds, states and reason codes only: never a body, an address or a name.
message ListNotSentRequest {
  // "" = everything not sent (waiting, held, withheld, failed); sent | waiting | held | withheld | failed | all.
  string state = 1;
  // One reason code of the closed list ("" = all).
  string reason = 2;
  // One channel as the rows name it ("" = all).
  string channel = 3;
  // Acts at or after this time (default: 30 days back; never earlier than 90 days).
  google.protobuf.Timestamp since = 4;
  // Acts before this time (default: no upper bound, so what is scheduled still shows).
  google.protobuf.Timestamp until = 5;
  // At most this many rows (default 50, at most 100).
  int32 limit = 6;
  // The next_page_token of the previous answer; "" = the first page.
  string page_token = 7;
}

message ListNotSentResponse {
  repeated NotSentRow rows = 1;
  // "" when there are no more.
  string next_page_token = 2;
  // Rows per reason under the state, channel and date filters (the chips).
  repeated NotSentCount reason_counts = 3;
  // Rows per state under the reason, channel and date filters.
  repeated NotSentCount state_counts = 4;
  // Rows under every filter.
  int32 total = 5;
  // Sources that could not be read: their acts are NOT MEASURED, never zero.
  repeated string unread_sources = 6;
  // Sources with more recent acts than the ledger reads: older ones are not listed.
  repeated string capped_sources = 7;
}

// One act PULSE considered.
message NotSentRow {
  // Stable id of the row, a kind and a record id joined by a colon (opaque to the app).
  string id = 1;
  // post | reply | dm | auto_reply | message | email | meeting | acknowledgement | pitch_reply | call | owner_reach
  string kind = 2;
  // The channel as the record names it (instagram, linkedin, email, whatsapp, sms, app); "" when the record has none.
  string channel = 3;
  google.protobuf.Timestamp at = 4;
  // sent | waiting | held | withheld | failed
  string state = 5;
  // One code of the closed reason list; the app says each from its own arbs.
  string reason = 6;
  // content | lead | partner_pitch | engagement; "" when no screen shows the record.
  string record_kind = 7;
  string record_id = 8;
  // The conscience record ("What was checked"); "" when none was made or kept.
  string action_id = 9;
}

message NotSentCount {
  string code = 1;
  int32 count = 2;
}
```

## MarketMemoryService

MarketMemoryService

What your assistant has learned about your business, which you can correct or delete. Entries are short plain statements built from counts of your own results; they hold no message text and no contact details. Only a person, in Settings, forgets, corrects or deletes what is kept.

`pulse.v1.MarketMemoryService`, declared in `market_memory.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ListKnowledge` | `ListKnowledgeRequest` → `ListKnowledgeResponse` | viewer | What your assistant has learned about your business (reader). |
| `GetLearningStatus` | `GetLearningStatusRequest` → `LearningStatus` | viewer | Whether weekly learning is on, and what it still needs (reader). |
| `SetLearning` | `SetLearningRequest` → `LearningStatus` | editor | Turn weekly learning on or off for the caller's account (editor or administrator). |
| `SetDrafting` | `SetDraftingRequest` → `LearningStatus` | editor | Turn "use what PULSE learned when drafting" on or off for the caller's account (editor or administrator, a person only). |
| `ForgetKnowledge` | `ForgetKnowledgeRequest` → `KnowledgeEntry` | editor | Stop using one entry; it stays listed as forgotten (editor or administrator, a person only). |
| `EditKnowledge` | `EditKnowledgeRequest` → `KnowledgeEntry` | editor | Correct one entry in your own words (editor or administrator, a person only). |
| `EraseKnowledge` | `EraseKnowledgeRequest` → `EraseKnowledgeResponse` | editor | Delete everything that is kept (editor or administrator, a person only). |
| `GetKnowledgeNote` | `GetKnowledgeNoteRequest` → `KnowledgeNote` | viewer | A short read-only note of what has been learned about a topic (reader). |
| `ExportKnowledge` | `ExportKnowledgeRequest` → `ExportKnowledgeResponse` | editor | Export what PULSE learned about your market as an Open Knowledge Format bundle, a ZIP at a short-lived signed link (editor or administrator, a person only; once an hour). |
| `ImportKnowledge` | `ImportKnowledgeRequest` → `ImportKnowledgeResponse` | editor | Read an Open Knowledge Format bundle that this account exported into what is kept, as entries you have not yet confirmed (editor or administrator, a person only; needs learning switched on). |

Also uses **`DownloadFile`**.

```proto
message ListKnowledgeRequest {
  // fact | capability | pitfall; empty = every kind.
  string kind = 1;
}

message ListKnowledgeResponse {
  repeated KnowledgeEntry entries = 1;
}

message KnowledgeEntry {
  string id = 1;
  // fact | capability | pitfall
  string kind = 2;
  // The plain-language statement.
  string statement = 3;
  // high | medium | low
  string confidence_band = 4;
  // 0 to 1.
  double confidence = 5;
  // stated | observed | inferred
  string origin = 6;
  // How many recorded observations support it.
  int32 evidence_count = 7;
  // How many observations said something different.
  int32 contradicted = 8;
  google.protobuf.Timestamp first_seen = 9;
  google.protobuf.Timestamp last_seen = 10;
  // Days after which the entry counts for half as much.
  double half_life_days = 11;
  // How much of its weight is left, 0 to 1.
  double freshness = 12;
  // active | contested | stale | retired
  string state = 13;
  // Why a person forgot it (state retired).
  string forgotten_reason = 14;
  // A person corrected it.
  bool corrected = 15;
  // Read in from an Open Knowledge Format bundle and not yet confirmed by a
  // person: it counts for little until you correct it (Edit confirms it).
  bool imported = 16;
}

message GetLearningStatusRequest {}

message LearningStatus {
  // Weekly learning is on for this account. Default false.
  bool enabled = 1;
  // The settings (environment names) the deployment has not set, so nothing
  // can be learned yet. Empty = configured.
  repeated string missing = 2;
  // The span of results read each week, and the outcomes a result needs
  // before it is learned from (from the deployment's configuration).
  int32 window_days = 3;
  int32 min_evidence = 4;
  // How many entries are kept, and when the newest was last confirmed.
  int32 entry_count = 5;
  google.protobuf.Timestamp last_learned_at = 6;
  // What the last idle-time tidy-up did, when it found or changed something
  // (counts only; unset when there is nothing to say). Entries it retired stay
  // listed as forgotten and a correction restores them; entries a person
  // corrected or forgot are never touched.
  google.protobuf.Timestamp sleep_at = 7;
  // Entries retired because they were not confirmed for a long time.
  int32 sleep_retired_stale = 8;
  // Entries retired because the same statement was recorded twice.
  int32 sleep_retired_duplicate = 9;
  // Entries whose evidence disagrees: reported, left as they are.
  int32 sleep_contested = 10;
  // Drafting from what was learned: the caller switched "Use what PULSE learned
  // when drafting" on (default false). It takes effect only while weekly
  // learning is also on.
  bool use_in_drafts = 11;
  // How many entries a draft may use today: active, not imported-unconfirmed, at
  // or above the confidence floor. 0 = no learned facts yet (never read as a
  // measured zero).
  int32 draft_ready = 12;
}

message SetLearningRequest {
  bool enabled = 1;
}

message SetDraftingRequest {
  bool enabled = 1;
}

message ForgetKnowledgeRequest {
  string id = 1;
  // Optional.
  string reason = 2;
}

message EditKnowledgeRequest {
  string id = 1;
  // The corrected statement, in plain words (no links, addresses or numbers to call).
  string statement = 2;
  // Optional.
  string reason = 3;
}

message EraseKnowledgeRequest {
  // Must be true: the screen asks the person to confirm first.
  bool confirm = 1;
}

message EraseKnowledgeResponse {
  int32 deleted = 1;
}

message GetKnowledgeNoteRequest {
  // What the note is for (a plan action's title or finding).
  string topic = 1;
}

message KnowledgeNote {
  // Empty when nothing relevant has been learned.
  repeated KnowledgeNoteLine lines = 1;
}

message KnowledgeNoteLine {
  string statement = 1;
  string confidence_band = 2;
}

message ExportKnowledgeRequest {}

message ExportKnowledgeResponse {
  // The bundle (a ZIP) at a signed link that expires within the hour.
  DownloadFile file = 1;
  // How many entries it holds. Entries you forgot are not exported.
  int32 entries = 2;
  // The earliest time the next export is possible (one an hour).
  google.protobuf.Timestamp next_export_at = 3;
}

message ImportKnowledgeRequest {
  // The bundle as a ZIP (at most 1 MiB; a request over a limit is refused).
  bytes bundle = 1;
}

// What an import did, in counts. Refusals are errors with an ErrorInfo reason
// (OKF_*) the app turns into a sentence in the person's language.
message ImportKnowledgeResponse {
  // Entries added, all not yet confirmed.
  int32 imported = 1;
  // Concepts left out because their text holds a link, address, phone number or is too long.
  int32 skipped_text = 2;
  // Concepts left out because you already corrected or forgot that entry, or it is already kept.
  int32 skipped_already_kept = 3;
  // Concepts left out for any other reason (deprecated, not a claim, no usable name).
  int32 skipped_other = 4;
  // Concepts left out because the limit on imported entries was reached.
  int32 skipped_over_limit = 5;
}
```

## ErasureService

ErasureService

"Finish deleting": what you asked to delete that is hidden from you but not yet erased from storage, and the person's own confirmation to finish it. The list holds counts, kinds and dates only: never a name, a path or an id.

`pulse.v1.ErasureService`, declared in `erasure.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `ListPendingErasures` | `ListPendingErasuresRequest` → `ListPendingErasuresResponse` | viewer | What is waiting to be erased for the caller's account (reader). |
| `ConfirmPendingErasures` | `ConfirmPendingErasuresRequest` → `ConfirmPendingErasuresResponse` | editor | Confirm that the caller's own hidden deletions should be finished now (editor or administrator, a person only). |

Also uses **`ErasureProgress`**, **`ErasureState`**.

```proto
enum PendingErasureKind {
  PENDING_ERASURE_KIND_UNSPECIFIED = 0;
  // A photo, video, recording or voice file.
  PENDING_ERASURE_KIND_MEDIA = 1;
  // A file attached to an audit.
  PENDING_ERASURE_KIND_ATTACHMENT = 2;
}

enum PendingErasureReason {
  PENDING_ERASURE_REASON_UNSPECIFIED = 0;
  // You deleted it.
  PENDING_ERASURE_REASON_DELETED = 1;
  // A consent was withdrawn.
  PENDING_ERASURE_REASON_CONSENT_WITHDRAWN = 2;
}

message PendingErasure {
  PendingErasureKind kind = 1;
  PendingErasureReason reason = 2;
  // FINISHING or NEEDS_CONFIRMATION.
  ErasureState state = 3;
  // When the deletion was asked for; unset when not recorded.
  google.protobuf.Timestamp since = 4;
}

message ListPendingErasuresRequest {}

message ListPendingErasuresResponse {
  ErasureProgress progress = 1;
  // At most 100, oldest first; the counts in progress are the totals.
  repeated PendingErasure items = 2;
}

message ConfirmPendingErasuresRequest {
  // Must be true: the person confirms finishing the deletion.
  bool confirm = 1;
}

message ConfirmPendingErasuresResponse {
  // Items queued to be erased now (0 when nothing needed confirmation).
  int32 requeued = 1;
  ErasureProgress progress = 2;
}
```

## DataExportService

DataExportService

"Export my data": a copy of the data PULSE keeps for the caller's account, as one ZIP of readable files with a README, available for 24 hours.

`pulse.v1.DataExportService`, declared in `export.proto`.

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `RequestDataExport` | `RequestDataExportRequest` → `RequestDataExportResponse` | admin | Ask for a copy of the account's data; one request per 24 hours (administrator, a person only). |
| `GetDataExportStatus` | `GetDataExportStatusRequest` → `GetDataExportStatusResponse` | admin | Where the copy stands: nothing, preparing, ready, or failed with the reason (administrator). |
| `DownloadDataExport` | `DownloadDataExportRequest` → `DownloadDataExportResponse` | admin | A short-lived link to the ready copy, recorded in the account's export history (administrator, a person only). |
| `DeleteDataExport` | `DeleteDataExportRequest` → `DeleteDataExportResponse` | admin | Remove the copy before it expires (administrator, a person only). |

Also uses **`DownloadFile`**.

```proto
enum DataExportState {
  DATA_EXPORT_STATE_UNSPECIFIED = 0;
  // No copy exists.
  DATA_EXPORT_STATE_NONE = 1;
  // The copy is being built.
  DATA_EXPORT_STATE_PREPARING = 2;
  // The copy is ready until expires_at.
  DATA_EXPORT_STATE_READY = 3;
  // The copy could not be built; failure_reason says why.
  DATA_EXPORT_STATE_FAILED = 4;
}

message DataExportStatus {
  DataExportState state = 1;
  // When the copy was asked for; unset when none was.
  google.protobuf.Timestamp requested_at = 2;
  // When it became ready (READY only).
  google.protobuf.Timestamp ready_at = 3;
  // When the sealed copy is removed (READY only).
  google.protobuf.Timestamp expires_at = 4;
  // Size of the ZIP in bytes (READY only).
  int64 size_bytes = 5;
  // A plain reason (FAILED only).
  string failure_reason = 6;
  // The earliest time another copy can be asked for; unset when one can be asked for now.
  google.protobuf.Timestamp next_request_at = 7;
  // False while the administrator has switched exports off.
  bool enabled = 8;
}

message RequestDataExportRequest {
  // Must be true: the person asks for a copy of the account's data.
  bool confirm = 1;
}

message RequestDataExportResponse {
  DataExportStatus status = 1;
}

message GetDataExportStatusRequest {}

message GetDataExportStatusResponse {
  DataExportStatus status = 1;
}

message DownloadDataExportRequest {}

message DownloadDataExportResponse {
  // The ZIP at a signed, expiring link (DownloadFile, pulse.proto).
  DownloadFile file = 1;
  DataExportStatus status = 2;
}

message DeleteDataExportRequest {}

message DeleteDataExportResponse {
  DataExportStatus status = 1;
}
```
