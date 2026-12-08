---
type: API Reference
title: "CRM services: pipeline, triage and spend"
description: "Developer reference for the pulse.crm.v1 CRM services: the deal pipeline and weekly touch list, inbound triage and vendor pitches, spend control and spend import, attribution and lead scoring. Served only by the Rust server."
tags: [pulse, developer, api-reference, crm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-group: "API Reference"
x-runink-order: 21
resource: "https://docs.runink.org/pulse/docs/api-reference/crm/"
---

# CRM services: pipeline, triage and spend

The CRM services of PULSE: the deal pipeline and the weekly list of people who need a touch, inbound triage (including vendor pitches), spend control, multi-touch attribution and learned lead scoring. Package **`pulse.crm.v1`**, a separate package from `pulse.v1`. The least role of each method is in its table.

## Read this first: served only by the Rust server

- **These services are served only by PULSE's Rust server.** The Go backend does not implement `pulse.crm.v1`. The Rust server is replacing the Go backend, and only part of them is wired to storage there. A call to a service that is not served answers `Unimplemented` or `Unavailable`; the app turns either into the line "Not available on this server yet, or the server cannot be reached right now."
- **The screens exist.** The Leads board has a **Pipeline** page (Stages, Deals, Next steps, Due now, Held back) and a **Classified inbound** section; Settings has **Autonomy and approvals**. On a server that does not serve the API they show the line above, not data. A figure that cannot be read says "Not measured", never zero.
- **Not documented here.** The contracts for consent records and for the contact timeline, duplicate proposals and company grouping are in review and are not on the main branch; this page does not describe them.

## Conventions

- **Nothing sends, calls or posts from these services.** A suggestion is for a person. Every outward act stays approval-gated, and consent and suppression are checked again when something is delivered. A voice call says it is an AI first.
- **A contact is a lead id.** The pipeline keeps no name, address or number of its own; every record is sealed at rest.
- **Not measured is not zero.** A figure with nothing behind it is absent or carries `measured = false`, and says why.
- **Money** is in minor units of one currency. **Nothing is spent** without an explicit cap for the account and the channel and an autonomy level that allows it.
- **Roles.** Reads are viewer and most changes are editor. Setting or removing a spending cap, releasing a kill switch, deciding or executing a spend proposal and erasing a contact are admin; the tables below give each method's least role.

## PipelineService

`pulse.crm.v1.PipelineService`, declared in `pipeline.proto`.

```text
PipelineService: the CRM pipeline (new in package pulse.crm.v1).

Stages per account (default: lead, qualified, meeting, trial, customer, lost),
a deal's stage history, a REQUIRED lost reason, next-step tasks, reminders
("no follow-up in N days"), the weekly "who needs a touch" list with a reason
for each person, and trial-to-paid follow-up.

A contact is the lead's id (LeadService): no name, address or number is kept
here. Every record is sealed at rest. Nothing here sends, calls or
posts: a suggestion is for a person, and every outward action stays
approval-gated (consent and suppression are checked again at send time; a
voice call says it is an AI first).
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetPipeline` | `GetPipelineRequest` → `GetPipelineResponse` | viewer | GetPipeline returns the account's stages and quiet period (the default pipeline until the account saves its own) and the number of deals per stage. |
| `SavePipeline` | `SavePipelineRequest` → `GetPipelineResponse` | editor | SavePipeline replaces the account's stages. Refused when a deal stands in a stage the new list drops, or the rules are broken (see PipelineStage). |
| `ListDeals` | `ListDealsRequest` → `ListDealsResponse` | viewer | ListDeals lists deals, newest change first. The history is in GetDeal. |
| `GetDeal` | `GetDealRequest` → `Deal` | viewer | GetDeal returns one deal with its whole stage history. |
| `CreateDeal` | `CreateDealRequest` → `Deal` | editor | CreateDeal opens a deal for a contact in an open stage (the first by default). |
| `MoveDeal` | `MoveDealRequest` → `Deal` | editor | MoveDeal moves a deal to a stage. The lost stage needs lost_reason; no other stage takes one. |
| `RecordTouch` | `RecordDealTouchRequest` → `Deal` | editor | RecordTouch records that the person followed up (OUTBOUND) or the contact wrote (INBOUND), which is what "no follow-up" and "reply waiting" count from. |
| `SetDealValue` | `SetDealValueRequest` → `Deal` | editor | SetDealValue sets or clears the deal's value. Unset is "not valued", not 0. |
| `CreateTask` | `CreateDealTaskRequest` → `DealTask` | editor | CreateTask sets a next step for a contact or a deal. |
| `ListTasks` | `ListDealTasksRequest` → `ListDealTasksResponse` | viewer | ListTasks lists next steps, soonest due first. |
| `UpdateTask` | `UpdateDealTaskRequest` → `DealTask` | editor | UpdateTask completes, dismisses or reschedules a task. |
| `ListReminders` | `ListDealRemindersRequest` → `ListDealRemindersResponse` | viewer | ListReminders computes what is due now: tasks due, deals with no follow-up for the quiet period, trials ending or ended. A read; it sends nothing. |
| `GetTouchList` | `GetTouchListRequest` → `TouchList` | viewer | GetTouchList returns the week's "who needs a touch" list: the stored one when the weekly pass made it, else one built now (stored = false). |
| `StartTrial` | `StartTrialRequest` → `Trial` | editor | StartTrial records a trial for a deal and moves the deal to the trial stage. |
| `ListTrials` | `ListTrialsRequest` → `ListTrialsResponse` | viewer | ListTrials lists trials with how they ended. |
| `UpdateTrial` | `UpdateTrialRequest` → `Trial` | editor | UpdateTrial schedules or records the conversion call, extends the trial, or closes it with its outcome (which moves the deal to won or lost). |
| `ExportContact` | `ExportPipelineContactRequest` → `ExportPipelineContactResponse` | editor | ExportContact returns every CRM record held for one contact (a data-subject request). A read of the caller's own records. |
| `EraseContact` | `ErasePipelineContactRequest` → `ErasePipelineContactResponse` | admin | EraseContact deletes every CRM record held for one contact, and the stored weekly lists (rebuilt without it). Admin only; not undone. |

### Messages in `pipeline.proto`

```proto
// PipelineStage is one stage. kind is what the rules treat it as:
// "open" | "trial" | "won" | "lost". The first stage is open; there is exactly
// one lost stage, at least one won stage and at most one trial stage; 2 to 12
// stages; id is 1 to 24 of a-z 0-9 _; label 1 to 40 characters.
message PipelineStage {
  string id = 1;
  string label = 2;
  string kind = 3;
}

message StageCount {
  string stage = 1;
  int32 deals = 2;
}

message GetPipelineRequest {}

message GetPipelineResponse {
  repeated PipelineStage stages = 1;
  // Days without a follow-up before a reminder (1 to 90).
  int32 follow_up_days = 2;
  // True while the account has not saved its own stages.
  bool is_default = 3;
  repeated StageCount counts = 4;
}

message SavePipelineRequest {
  repeated PipelineStage stages = 1;
  int32 follow_up_days = 2;
}

// LostRecord is why a deal was lost. reason is one of: no_budget, no_response,
// chose_other, not_a_fit, bad_timing, no_longer_needed, other (other needs a
// note).
message LostRecord {
  string reason = 1;
  string note = 2;
}

message StageChange {
  // Empty for the first entry.
  string from_stage = 1;
  string to_stage = 2;
  google.protobuf.Timestamp at = 3;
  string by = 4;
  // Set when to_stage is the lost stage.
  LostRecord lost = 5;
}

message Deal {
  string id = 1;
  // The lead's id (LeadService).
  string contact_id = 2;
  string title = 3;
  string stage = 4;
  google.protobuf.Timestamp created_at = 5;
  google.protobuf.Timestamp stage_entered_at = 6;
  // Unset = no follow-up recorded; not "never".
  google.protobuf.Timestamp last_outbound_at = 7;
  // Unset = no message from the contact recorded.
  google.protobuf.Timestamp last_inbound_at = 8;
  // Minor units of currency; unset = not valued, which is not 0.
  optional int64 amount_minor = 9;
  string currency = 10;
  // Set only while the deal is in the lost stage.
  LostRecord lost = 11;
  // Only in GetDeal and the export.
  repeated StageChange history = 12;
  google.protobuf.Timestamp updated_at = 13;
}

message ListDealsRequest {
  // Empty = every stage.
  string stage = 1;
  // Empty = every contact.
  string contact_id = 2;
  // False (default) = open deals only (not won, not lost).
  bool include_closed = 3;
}

message ListDealsResponse {
  repeated Deal deals = 1;
  repeated StageCount counts = 2;
}

message GetDealRequest {
  string id = 1;
}

message CreateDealRequest {
  string contact_id = 1;
  string title = 2;
  // Empty = the first stage. Must be an open stage.
  string stage = 3;
}

message MoveDealRequest {
  string id = 1;
  string stage = 2;
  // Required when stage is the lost stage; refused otherwise.
  string lost_reason = 3;
  string lost_note = 4;
}

message RecordDealTouchRequest {
  string deal_id = 1;
  // "outbound" (the person followed up) | "inbound" (the contact wrote).
  string direction = 2;
  // Unset = now. Not in the future.
  google.protobuf.Timestamp at = 3;
}

message SetDealValueRequest {
  string id = 1;
  // Unset clears the value.
  optional int64 amount_minor = 2;
  // ISO 4217 in capitals; required with a value.
  string currency = 3;
}

message DealTask {
  string id = 1;
  string contact_id = 2;
  string deal_id = 3;
  string what = 4;
  google.protobuf.Timestamp due_at = 5;
  // "open" | "done" | "dismissed".
  string state = 6;
  google.protobuf.Timestamp created_at = 7;
  google.protobuf.Timestamp closed_at = 8;
}

message CreateDealTaskRequest {
  string contact_id = 1;
  // Optional: the deal it belongs to.
  string deal_id = 2;
  string what = 3;
  google.protobuf.Timestamp due_at = 4;
}

message ListDealTasksRequest {
  string contact_id = 1;
  string deal_id = 2;
  bool include_closed = 3;
}

message ListDealTasksResponse {
  repeated DealTask tasks = 1;
}

message UpdateDealTaskRequest {
  string id = 1;
  // "complete" | "dismiss" | "reschedule" (reschedule needs due_at).
  string action = 2;
  google.protobuf.Timestamp due_at = 3;
}

// Reminder: kind is task_due | trial_call_overdue | trial_ended | trial_ending |
// no_follow_up. days is the figure the kind names: days overdue (task_due,
// trial_call_overdue), days over (trial_ended), days left (trial_ending), days
// quiet (no_follow_up). basis (no_follow_up only) is "recorded_follow_up" (counted
// from the last recorded follow-up) or "since_opened" (none is recorded: counted
// from when the deal was opened).
message DealReminder {
  string kind = 1;
  string contact_id = 2;
  string deal_id = 3;
  string task_id = 4;
  string trial_id = 5;
  int32 days = 6;
  string basis = 7;
}

message ListDealRemindersRequest {}

message ListDealRemindersResponse {
  repeated DealReminder reminders = 1;
  int32 follow_up_days = 2;
}

message GetTouchListRequest {
  // ISO week "2026-W49"; empty = this week. Only the current week can be built now.
  string week = 1;
  // 1 to 50; 0 = 15.
  int32 limit = 2;
}

message TouchEvidence {
  string name = 1;
  int64 value = 2;
}

// TouchReason: code is trial_ended | trial_ending | trial_call_overdue |
// reply_waiting | task_due | no_follow_up | stage_stale. points = a fixed base
// per code plus at most 14 for the days it has stood; there is no other weight.
message TouchReason {
  string code = 1;
  int32 points = 2;
  string basis = 3;
  repeated TouchEvidence evidence = 4;
}

message TouchEntry {
  int32 rank = 1;
  // The lead's id: the app shows the name from the lead.
  string contact_id = 2;
  repeated string deal_ids = 3;
  // The sum of the reasons' points.
  int32 score = 4;
  // Strongest first.
  repeated TouchReason reasons = 5;
  // A code the app words: record_trial_outcome | conversion_call | reply |
  // do_task | follow_up | review_deal.
  string action = 6;
  // "allowed" | "not_checked". Never read not_checked as allowed.
  string outbound = 7;
  // Always true: whatever the action leads to waits for a person's approval.
  bool needs_approval = 8;
}

message TouchHeldBack {
  string contact_id = 1;
  // "suppressed" | "no_consent": not a touch target.
  string reason = 2;
}

message TouchList {
  string week = 1;
  google.protobuf.Timestamp generated_at = 2;
  int32 follow_up_days = 3;
  repeated TouchEntry entries = 4;
  // How many contacts had a reason before the limit cut the list.
  int32 candidates = 5;
  repeated TouchHeldBack held_back = 6;
  // What could not be measured: "replies" (no deal has a recorded message from
  // its contact) | "consent" (consent was not checked for a listed contact).
  repeated string not_measured = 7;
  // True when the weekly pass stored it; false when it was built for this call.
  bool stored = 8;
}

message Trial {
  string id = 1;
  string deal_id = 2;
  string contact_id = 3;
  google.protobuf.Timestamp started_at = 4;
  google.protobuf.Timestamp ends_at = 5;
  int32 extensions = 6;
  // Unset = no conversion call planned / made.
  google.protobuf.Timestamp call_due_at = 7;
  google.protobuf.Timestamp call_done_at = 8;
  string call_note = 9;
  // "paid" | "declined" | "no_response"; empty while the trial is open.
  string outcome = 10;
  google.protobuf.Timestamp closed_at = 11;
  // "active" | "ended_open" | "closed", at the time of the call.
  string status = 12;
  // active: days left (rounded up); ended_open: days over; closed: 0.
  int32 days = 13;
}

message StartTrialRequest {
  string deal_id = 1;
  // Unset = now.
  google.protobuf.Timestamp starts_at = 2;
  google.protobuf.Timestamp ends_at = 3;
}

message ListTrialsRequest {
  bool include_closed = 1;
}

message TrialStats {
  int32 started = 1;
  int32 paid = 2;
  int32 not_paid = 3;
  int32 open = 4;
  // False below 5 closed trials: paid_percent is then 0 and means nothing.
  bool rate_measured = 5;
  int32 paid_percent = 6;
}

message ListTrialsResponse {
  repeated Trial trials = 1;
  TrialStats stats = 2;
}

message UpdateTrialRequest {
  string id = 1;
  // "schedule_call" (at) | "record_call" (at, note) | "extend" (new_end) |
  // "close" (outcome; lost_reason for "declined").
  string action = 2;
  google.protobuf.Timestamp at = 3;
  string note = 4;
  google.protobuf.Timestamp new_end = 5;
  string outcome = 6;
  string lost_reason = 7;
  string lost_note = 8;
}

message ExportPipelineContactRequest {
  string contact_id = 1;
}

message ExportPipelineContactResponse {
  string contact_id = 1;
  repeated Deal deals = 2;
  repeated DealTask tasks = 3;
  repeated Trial trials = 4;
}

message ErasePipelineContactRequest {
  string contact_id = 1;
}

message ErasePipelineContactResponse {
  // Rows removed (deals, tasks, trials of the contact and the stored lists).
  int32 removed = 1;
}

```

## CrmTriageService

`pulse.crm.v1.CrmTriageService`, declared in `triage.proto`.

```text
SERVICE: CrmTriageService
INBOUND TRIAGE. Each incoming message is classified as a
lead, a customer, a vendor pitch, a partner or agency proposal, spam or other,
with plain-word reasons and a confidence band (high, medium, low); routed
(create or attach a lead, log the vendor pitch, flag the customer, quarantine,
hand to a person); and a reply is DRAFTED for a person to approve: decline
politely, ask for details, or offer a call. The rules need no model.
NOTHING IS SENT HERE. The furthest a decision goes is "approved"; the component
that sends repeats consent and suppression before it does. Cold vendor pitches
are kept per vendor (offer, ask, count) and a vendor can be put on a
do-not-answer-again list that no draft and no approval can pass.
Closed words (string fields):
  category   lead | customer | vendor_pitch | partner_agency | spam | other
  band       high | medium | low
  route      create_lead | attach_lead | log_vendor_pitch | log_partner |
             flag_customer | quarantine | human_review
  draft kind decline_politely | ask_for_details | book_call
  state      pending_approval | approved | rejected | no_reply_needed | vendor_suppressed
  ask        call | demo | reply | not_stated
  action     approve | reject | edit | suppress_vendor | reclassify
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `TriageMessage` | `TriageMessageRequest` → `TriageDecision` | editor | Triage one message and keep the decision (and its draft, waiting for a person). A message with an external_id already triaged returns the earlier decision. |
| `ListTriage` | `ListTriageRequest` → `ListTriageResponse` | viewer | The decisions, newest message first, filtered and paged. |
| `GetTriage` | `GetTriageRequest` → `TriageDecision` | viewer | One decision. |
| `DecideTriage` | `DecideTriageRequest` → `TriageDecision` | editor | A person's decision on one: approve, reject, edit the draft, never answer this vendor again, or set the category. Approving records the approval only. |
| `GetTriageSettings` | `GetTriageSettingsRequest` → `TriageSettings` | viewer | The account's own words drafts use, and what is still missing. |
| `SaveTriageSettings` | `SaveTriageSettingsRequest` → `TriageSettings` | editor | Save them (person only). |
| `ListTriageVendors` | `ListTriageVendorsRequest` → `ListTriageVendorsResponse` | viewer | The vendors met so far, with their offer, ask and do-not-answer-again flag. |
| `SetVendorSuppression` | `SetVendorSuppressionRequest` → `TriageVendor` | editor | Put a vendor on, or take it off, the do-not-answer-again list. |

### Messages in `triage.proto`

```proto
message TriageMessageRequest {
  string channel = 1;                         // email | form | instagram_dm
  string from = 2;                            // address or handle
  string from_name = 3;
  string subject = 4;
  string text = 5;
  string external_id = 6;                     // the channel's id for the message ("" = none)
  google.protobuf.Timestamp received_at = 7;  // unset = not known
  bool in_thread = 8;                         // answers an earlier message
  string auto_submitted = 9;                  // header Auto-Submitted
  string precedence = 10;                     // header Precedence
  string list_unsubscribe = 11;               // header List-Unsubscribe
  string list_id = 12;                        // header List-ID
  string x_auto_response_suppress = 13;       // header X-Auto-Response-Suppress
  string return_path_domain = 14;             // domain of the envelope sender
  bool known_customer = 15;                   // the caller knows the sender is a customer
  string known_lead_id = 16;                  // the caller knows the sender is this lead
  bool known_contact = 17;                    // the caller knows the sender in another way
}

message TriageReason {
  string code = 1;                            // fixed code, for translation
  string text = 2;                            // the same, in plain words
}

message TriageCheck {
  string code = 1;                            // vendor_do_not_answer | account_suppression_list | consent_record | approval
  string result = 2;                          // clear | listed | required | not_checked
}

message TriageDraft {
  string kind = 1;
  string subject = 2;
  string body = 3;
  string address = 4;                         // where it would go
  string lang = 5;                            // en | fr | es | pt
}

message TriageDecision {
  string id = 1;
  string channel = 2;
  string address = 3;
  string sender_name = 4;
  string subject = 5;
  string excerpt = 6;
  google.protobuf.Timestamp received_at = 7;  // unset = not known (never a made-up time)
  google.protobuf.Timestamp created_at = 8;
  string category = 9;
  string band = 10;
  repeated TriageReason reasons = 11;
  string company = 12;
  string offering = 13;
  string ask = 14;
  string route = 15;
  string lead_id = 16;                        // set when route = attach_lead
  string vendor_key = 17;
  repeated TriageCheck checks = 18;           // what was checked, and what was NOT checked here
  TriageDraft draft = 19;                     // unset when none was written
  string state = 20;
  bool assisted = 21;                         // a second reading was consulted (false = rules alone)
  google.protobuf.Timestamp decided_at = 22;  // unset until a person decides
  string lang = 23;
  string class_code = 24;
}

message ListTriageRequest {
  string category = 1;                        // "" = all
  string state = 2;                           // "" = all
  int32 limit = 3;                            // 0 = 50, at most 200
  string page_token = 4;
}

message ListTriageResponse {
  repeated TriageDecision decisions = 1;
  string next_page_token = 2;
  int32 total = 3;
}

message GetTriageRequest {
  string id = 1;
}

message DecideTriageRequest {
  string id = 1;
  string action = 2;
  string draft_body = 3;                      // for edit
  string category = 4;                        // for reclassify
}

message TriageSettings {
  string signature = 1;
  string booking_link = 2;                    // https only
  repeated string offerings = 3;              // what the account sells, one line each
  repeated string missing = 4;                // signature | booking_link
}

message GetTriageSettingsRequest {}

message SaveTriageSettingsRequest {
  string signature = 1;
  string booking_link = 2;
  repeated string offerings = 3;
}

message TriageVendor {
  string key = 1;
  string display = 2;
  string company = 3;
  string offering = 4;
  string ask = 5;
  int32 pitches = 6;
  google.protobuf.Timestamp first_seen = 7;
  google.protobuf.Timestamp last_seen = 8;
  string last_category = 9;
  bool suppressed = 10;
  google.protobuf.Timestamp suppressed_at = 11;
  string suppress_reason = 12;                // asked_to_stop | owner_choice
}

message ListTriageVendorsRequest {}

message ListTriageVendorsResponse {
  repeated TriageVendor vendors = 1;
}

message SetVendorSuppressionRequest {
  string key = 1;
  bool suppressed = 2;
}

```

## SpendService

`pulse.crm.v1.SpendService`, declared in `spend.proto`.

```text
SpendService: budgets, caps, pacing, the kill switch and allocation
proposals (new in package pulse.crm.v1).

NOTHING is spent without an explicit cap for the account and the channel and
an autonomy level that allows it. Money is in minor units of one currency.
A figure that was not measured is absent (a presence flag or an unset
message), never 0. Proposals spend nothing; pushing one to an ads platform
goes through the same gate and needs an ads connection, which this server
does not have until one is wired (ExecuteProposal answers Unavailable until then).
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `GetBudget` | `GetBudgetRequest` → `Budget` | viewer | GetBudget returns the account's caps, the daily budgets in force, the pacing of every channel that has a monthly cap, the caps already reached and the kill switch. |
| `SetCap` | `SetCapRequest` → `Budget` | admin | SetCap sets or replaces one cap (an account ceiling when channel is empty). Setting a cap is what allows spending, so it is an admin act. |
| `RemoveCap` | `RemoveCapRequest` → `Budget` | editor | RemoveCap removes one cap; the channel then has none and nothing can be spent on it. |
| `RecordSpend` | `RecordSpendRequest` → `Budget` | editor | RecordSpend records spend an ads platform reported for one day (replaces the report of the same channel, day and source). |
| `EngageKillSwitch` | `EngageKillSwitchRequest` → `KillSwitchState` | editor | EngageKillSwitch stops every budget increase for the account and pauses what runs. Any writer may stop spending; releasing it is an admin act. |
| `ReleaseKillSwitch` | `ReleaseKillSwitchRequest` → `KillSwitchState` | admin | ReleaseKillSwitch releases the account's kill switch (never the global one). |
| `ProposeAllocation` | `ProposeAllocationRequest` → `ProposeAllocationResponse` | editor | ProposeAllocation judges the channels from measured return and stores the pause and scale proposals it makes (status "proposed"). It spends nothing. |
| `ListProposals` | `ListProposalsRequest` → `ListProposalsResponse` | viewer | ListProposals lists the account's proposals, newest first. |
| `DecideProposal` | `DecideProposalRequest` → `Proposal` | admin | DecideProposal records a person's approval or rejection of a proposal. |
| `ExecuteProposal` | `ExecuteProposalRequest` → `ExecuteProposalResponse` | admin | ExecuteProposal pushes an approved proposal (or any, at the "auto" level) to the ads platform through the gate. Unavailable until the ads connection is wired into this server. |
| `ImportSpend` | `ImportSpendRequest` → `ImportSpendResponse` | editor | ImportSpend reads a CSV that an ads platform exported (UTF-8, at most 2 MiB and 20,000 rows; header `date`, `channel`, `campaign`, `spend`, `currency`, optionally `clicks`, `impressions`, `leads`, `revenue`) and stores it. Every row that fails a check is listed with its row number and reason (the first 100 are returned, with the full count); nothing is dropped silently and no value is filled in. Rows of the same channel, campaign and day replace the earlier ones. |
| `GetSpendReport` | `GetSpendReportRequest` → `SpendReport` | viewer | GetSpendReport lists the imported spend by channel and campaign. A figure the file did not report for every row of a campaign is absent (a presence flag), never 0. |
| `ProposeCampaignMoves` | `ProposeCampaignMovesRequest` → `ProposeCampaignMovesResponse` | editor | ProposeCampaignMoves judges the campaigns of each channel from the imported rows, at a confidence you must give (no default), and stores the pause and scale proposals it makes. It spends nothing, honours the caps and the kill switch (with the switch engaged no scale is proposed), and ExecuteProposal refuses these campaign-level proposals. |
| `AdsConnectionStatus` | `AdsConnectionStatusRequest` → `AdsConnectionStatusResponse` | viewer | AdsConnectionStatus says whether an ads platform is connected to this server. Until one is, it answers connected = false with the reason, never an empty success. |

## AttributionCompareService

`pulse.crm.v1.AttributionCompareService`, declared in `spend.proto`.

```text
AttributionCompareService: multi-touch attribution as a comparison of
models over the account's touch history. No model is presented as the truth.
Unavailable until the touch history (attribution touches and the CRM
timeline) is wired into this server.
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `CompareModels` | `CompareModelsRequest` → `CompareModelsResponse` | viewer | CompareModels runs first touch, last touch, linear, position based, time decay and data-driven credit over the period and lines them up. |

## LeadScoreService

`pulse.crm.v1.LeadScoreService`, declared in `spend.proto`.

```text
LeadScoreService: a lead score that learns from who converted. Transparent
(every score comes with the traits that moved it), versioned, backtested,
and with no threshold written in code. Unavailable until the lead outcomes
are wired into this server.
```

| Method | Request → Response | Least role | Notes |
| --- | --- | --- | --- |
| `TrainLeadModel` | `TrainLeadModelRequest` → `LeadModel` | editor | TrainLeadModel learns from the account's leads with a known outcome and stores the model with its backtest. |
| `GetLeadModel` | `GetLeadModelRequest` → `LeadModel` | viewer | GetLeadModel returns the stored model's version, backtest and weights. |
| `ScoreLead` | `ScoreLeadRequest` → `LeadScore` | viewer | ScoreLead scores one lead with the stored model and says why. |

### Messages in `spend.proto`

```proto
message GetBudgetRequest {}

message Cap {
  // The channel; empty = a ceiling over every channel of the account.
  string channel = 1;
  // "day", "month" or "flight".
  string period = 2;
  // First and last-exclusive day of a flight, as days since 1970-01-01; 0 otherwise.
  int64 start_day = 3;
  int64 end_day = 4;
  int64 limit_minor = 5;
  string currency = 6;
}

message Commitment {
  string channel = 1;
  // The daily budget in force, minor units; 0 = paused.
  int64 daily_minor = 2;
  string currency = 3;
}

message Pacing {
  string channel = 1;
  int64 limit_minor = 2;
  int64 spent_minor = 3;
  int64 expected_minor = 4;
  int64 day_share_minor = 5;
  // "under", "on_track" or "over".
  string status = 6;
}

message Breach {
  string channel = 1;
  string period = 2;
  int64 limit_minor = 3;
  int64 spent_minor = 4;
}

message KillSwitchState {
  // True when the account's or the global switch is engaged.
  bool engaged = 1;
  // "account" or "global" when engaged.
  string scope = 2;
  string by = 3;
  string reason = 4;
}

message Budget {
  repeated Cap caps = 1;
  repeated Commitment commitments = 2;
  repeated Pacing pacing = 3;
  repeated Breach breaches = 4;
  KillSwitchState kill = 5;
  // The autonomy level in force for spend: "suggest", "approve" or "auto".
  string autonomy = 6;
}

message SetCapRequest {
  Cap cap = 1;
}

message RemoveCapRequest {
  string channel = 1;
  string period = 2;
  int64 start_day = 3;
  int64 end_day = 4;
}

message RecordSpendRequest {
  string channel = 1;
  // Days since 1970-01-01 (UTC).
  int64 day = 2;
  int64 amount_minor = 3;
  string currency = 4;
  // Who reported it (for example "google_ads").
  string source = 5;
}

message EngageKillSwitchRequest {
  string reason = 1;
}

message ReleaseKillSwitchRequest {}

// ChannelPerformance is what one channel did over the period measured. An
// unset spend or conversions is "not measured".
message ChannelPerformance {
  string channel = 1;
  bool spend_measured = 2;
  int64 spend_minor = 3;
  bool conversions_measured = 4;
  int64 conversions = 5;
  // The channel's daily budget now, minor units.
  int64 budget_minor = 6;
}

message ProposeAllocationRequest {
  repeated ChannelPerformance channels = 1;
  string currency = 2;
  // How sure the data must make us, in (0.5, 1). Required: there is no default.
  double confidence = 3;
}

message Assessment {
  string channel = 1;
  // "scale", "pause", "hold" or "not_measured".
  string verdict = 2;
  // Spend per conversion, minor units; absent while there is no conversion.
  bool has_cost_per_conversion = 3;
  int64 cost_per_conversion_minor = 4;
  string why = 5;
}

message Proposal {
  string id = 1;
  string channel = 2;
  // "pause" or "scale".
  string kind = 3;
  int64 from_daily_minor = 4;
  int64 to_daily_minor = 5;
  string currency = 6;
  string why = 7;
  int64 created_at = 8;
  // "proposed", "approved", "rejected", "executed" or "failed".
  string status = 9;
  string decided_by = 10;
  int64 decided_at = 11;
  string failure = 12;
}

message ProposeAllocationResponse {
  repeated Assessment assessments = 1;
  repeated Proposal proposals = 2;
  double confidence = 3;
}

message ListProposalsRequest {
  // Empty = every status.
  string status = 1;
}

message ListProposalsResponse {
  repeated Proposal proposals = 1;
}

message DecideProposalRequest {
  string id = 1;
  bool approve = 2;
}

message ExecuteProposalRequest {
  string id = 1;
}

message ExecuteProposalResponse {
  // "executed", "needs_approval", "propose_only" or "refused".
  string outcome = 1;
  string reason = 2;
  Proposal proposal = 3;
}

message CompareModelsRequest {
  // Unix seconds; 0 = unbounded.
  int64 from = 1;
  int64 to = 2;
  // "channel" (default) or "campaign".
  string level = 3;
  // Position based: the first and last touch share, thousandths. Required.
  uint32 first_permille = 4;
  uint32 last_permille = 5;
}

message CreditRow {
  string key = 1;
  double conversions = 2;
  double share = 3;
  repeated Money value = 4;
}

message Money {
  string currency = 1;
  int64 amount_minor = 2;
}

message ModelResult {
  string model = 1;
  // False when there is not enough data; not_enough_data says why.
  bool computed = 2;
  string not_enough_data = 3;
  repeated CreditRow credits = 4;
  int64 converted_journeys = 5;
  int64 unattributed = 6;
  int64 without_value = 7;
}

message ComparisonRow {
  string key = 1;
  // One share per model, in the order of the models; absent when the model was not computed.
  repeated double shares = 2;
  repeated bool share_present = 3;
  double min_share = 4;
  double max_share = 5;
}

message CompareModelsResponse {
  repeated ModelResult models = 1;
  repeated ComparisonRow rows = 2;
  // True when every computed model puts the same channel first; absent below two computed models.
  bool has_same_top = 3;
  bool same_top = 4;
  string note = 5;
}

message TrainLeadModelRequest {
  // How sure the backtest must make us, in (0.5, 1). Required.
  double confidence = 1;
}

message GetLeadModelRequest {}

message Weight {
  string trait = 1;
  double weight = 2;
}

message LeadModel {
  // False when there is no model (not enough data); not_enough_data says why.
  bool present = 1;
  string not_enough_data = 2;
  string version = 3;
  int64 leads = 4;
  int64 converted = 5;
  double auc = 6;
  double auc_lower = 7;
  double brier = 8;
  double base_rate_brier = 9;
  bool has_precision = 10;
  double precision_at_cutoff = 11;
  double recall_at_cutoff = 12;
  double confidence = 13;
  string method = 14;
  bool reliable = 15;
  double cutoff = 16;
  double bias = 17;
  repeated Weight weights = 18;
  int64 trained_at = 19;
}

message LeadFeature {
  string name = 1;
  // Exactly one of the three is used: "cat", "bool" or "num".
  string kind = 2;
  string cat = 3;
  bool flag = 4;
  double num = 5;
}

message ScoreLeadRequest {
  string lead_id = 1;
  // The traits of the lead known before any outcome.
  repeated LeadFeature features = 2;
}

message Contribution {
  string text = 1;
  double weight = 2;
}

message LeadScore {
  string model_version = 1;
  double score = 2;
  double estimated_rate = 3;
  // "priority", "standard", or "not_rated" when the model is not reliable.
  string band = 4;
  repeated Contribution contributions = 5;
  repeated string unseen = 6;
}

```

