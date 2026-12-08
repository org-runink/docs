---
type: API Reference
title: "Twins, simulation & claims"
description: "TwinsService (action cards, approvals, routes, arrivals, live traffic), the twin ontology and graph, HypothesisService (scenarios), ClaimsAgentService and FraudLeakageService, with every message."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 25
resource: "https://docs.runink.org/face/docs/developer-guide/api/twins/"
---

# Twins, simulation & claims

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

The action layer.

- `TwinsService` is the "actionable twin". It reasons over the fetched estate, proposes **action cards** (outreach, claims, documents, route changes), and records the human decision on each card.
- `HypothesisService` builds the decision options. It proposes scenarios from the estate, simulates them on the sovereign model plane, validates them against the reconciled rules, and promotes them to the twin queue. In the FACE app these are the scenarios on the Options page.
- `ClaimsAgentService` triages returned items.
- `FraudLeakageService` lists the recovery-leakage and fraud-indicator cards in the order a reviewer works them, and can ask an agent to draft the next step for each.

Nothing on this page executes an action without an explicit approval through
**ExecuteAction**, and an approval is recorded against the verified identity of
the session that made it.

## Summary

| Service | RPC | Kind | Purpose |
| --- | --- | --- | --- |
| TwinsService | **StreamTwins** | Server streaming | Ask the twin agent; stream its reasoning and analysis |
| TwinsService | **ExecuteAction** | Unary | Approve or reject an action card |
| TwinsService | **GetActionQueue** | Unary | List action cards by status and type |
| TwinsService | **OptimizeRoute** | Unary | Compute a route between two places |
| TwinsService | **QuickAsk** | Unary | Short retrieval-grounded answer |
| TwinsService | **UploadAnalyze** | Server streaming | Analyse an uploaded file with parallel agents |
| TwinsService | **GenerateRoadmap** | Unary | Phased maturity roadmap |
| TwinsService | **GetSavingsSummary** | Unary | Savings across action cards |
| TwinsService | **SubmitFeedback** | Unary | Record feedback on a response |
| TwinsService | **AcceptVoiceQuote** | Unary | Accept one phone-stated quote line into the quote draft |
| TwinsService | **GetActionDraftPdf** | Unary | The PDF of one step's letter |
| TwinsService | **PredictArrivals** | Unary | Predicted arrival for every pending stop of every vehicle with a fix |
| TwinsService | **StreamLiveTraffic** | Server streaming | The map's live traffic layer, from the managed runner |
| TwinsService | **RunPersonaGoal** | Unary | One pass of a persona's goal loop (admin; off unless enabled) |
| HypothesisService | **SimulateScenario** | Server streaming | Simulate one scenario, streaming progress |
| HypothesisService | **ValidateHypothesis** | Unary | Check a scenario against reconciled rules |
| HypothesisService | **GetHypothesisVariables** | Unary | Scenarios proposed from the estate, with their test results |
| HypothesisService | **InteractiveSimulate** | Bidirectional streaming | Re-simulate as variables change |
| HypothesisService | **SendToTwins** | Unary | Promote a scenario to the twin queue |
| HypothesisService | **AnalyzeTelemetry** | Unary | Decompose an equipment telemetry series |
| ClaimsAgentService | **TriageReturnItem** | Unary | Disposition for a returned item |
| FraudLeakageService | **ReviewClaimsLeakage** | Unary | Recovery-leakage cards by deadline, with an optional agent draft |
| FraudLeakageService | **ReviewFraudIndicators** | Unary | Fraud-indicator cards by likelihood band, with an optional agent draft |

Several RPCs pass the caller's text through the relevant agent's guardrail rules first. A
refusal from the guardrail is returned as an error.

## TwinsService

Full name `semantics.v1.TwinsService`.

### StreamTwins

```proto
rpc StreamTwins(StreamTwinsRequest) returns (stream StreamTwinsResponse);
```

- **Kind:** Server streaming. Available over native gRPC and gRPC-web.
- **Auth:** Bearer session. Tool use inside the agent loop follows the **orchestrator's tool gate**.
- **Errors:** The stream ends with an error (no specific code) if `user_query` trips the prompt-injection check, or if the agent loop fails before producing an answer.

Runs the `twins` agent (up to 3 turns) with a context built from:

- the attached `video_frames` (the first 3 are shown to the vision model);
- matching recognised rules;
- the fetched domain knowledge (always when `user_query` is set, and narrowed by `focus_domains`);
- `scenario_context`;
- public research fetched for the query.

`audio_input` is **not transcribed**: the model is told that audio was attached and not
processed. `document_upload` and `document_filename` are not read. Use
**UploadAnalyze** for files.

The stream carries `thought` messages (progress), then zero or more `simulation_result` or
`error` messages if the agent triggered a shadow simulation, then one final `analysis` message.
The final message's `content` is the analysis as JSON, with `decisions`, `tools`, `metrics`,
`time_series`, `shadow_search` and `spoken_response` set from it.

If the agent proposes new data connections, the server creates them through
`ConfigService.CreateConnection` and reports each outcome in a `thought` message.

#### Request: StreamTwinsRequest

| Field | Type | Description |
| --- | --- | --- |
| `user_query` | `string` | The question or instruction. |
| `audio_input` | `bytes` | WAV/PCM audio. Not transcribed; the agent is told so. |
| `video_frames` | `repeated bytes` | JPEG/PNG frames for vision. The first 3 are used. |
| `document_upload` | `bytes` | Not read by this RPC. |
| `document_filename` | `string` | Not read by this RPC. |
| `ground_with_knowledge` | `bool` | Inject the latest posture snapshot and recognised rules into the context. |
| `focus_domains` | `repeated string` | Narrow that knowledge to these domains. |
| `scenario_context` | `string` | A scenario handed over from `HypothesisService`. |
| `transaction_id` | `string` | The fetch run the app is showing. When set, the answer is grounded on that run's posture and rules, never the newest run's, and its cached answer is keyed on the run. |

#### Response: StreamTwinsResponse

| Field | Type | Description |
| --- | --- | --- |
| `content` | `string` | Text of this message. On the final `analysis` message, the analysis as JSON. |
| `type` | `string` | `thought`, `simulation_result`, `error` or `analysis`. |
| `decisions` | `repeated` **`Decision`** | The agent's decisions. Final message only. |
| `tools` | `repeated` **`ToolCall`** | Tools the agent recommended. Final message only. |
| `metrics` | **`EvaluationMetrics`** | Quality figures as the agent reported them. See the message for how to read them. |
| `time_series` | `repeated` **`TimeSeriesInsight`** | Time-series insights. |
| `shadow_search` | `repeated` **`ShadowSearchResult`** | Public research findings used. |
| `spoken_response` | `string` | A short summary suitable for speech. |
| `audio_data` | `bytes` | Not populated by this RPC. |
| `reasoning_trace_json` | `string` | The run's steps so far, each done / failed / blocked as the server observed it, as runink.ui.reasoning.v1.ReasoningTrace JSON (the shared reasoning component's REST form; Flutter `traceFromJson`). |
| `decode_tok_s` | `double` | The rate the reply's last model turn was decoded at, tokens per second, where that figure came from ("engine" usage block \| "router" tier header) and which backend answered (X-Runink-Served-By), as on that turn's GenerateResponse; 0 and empty when no model turn reported one. |
| `decode_rate_source` | `string` | Reported with `decode_tok_s`. The rate the reply's last model turn was decoded at, tokens per second, where that figure came from ("engine" usage block \| "router" tier header) and which backend answered (X-Runink-Served-By), as on that turn's GenerateResponse; 0 and empty when no model turn reported one. |
| `served_by` | `string` | Served by. The proto gives no further description. |
| `action_card` | **`ActionCard`** | For a card of type `brief_card`: the brief the chat proposes from the person's words, as the stored approval card (`ActionCard.brief_proposal`). |

### ExecuteAction

```proto
rpc ExecuteAction(ExecuteActionRequest) returns (ExecuteActionResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account. An **approval** is refused unless the session carries a verified subject, so that every approval names a principal. A rejection is recorded either way.
- **Errors:** `PERMISSION_DENIED` for an approval that cannot be attributed. `INVALID_ARGUMENT` for a rejection with no `reason`, or a `reason` over 2,000 characters (refused, never truncated). `FAILED_PRECONDITION` if the instance has no action store. `NOT_FOUND` if `action_id` does not exist. `INTERNAL` if the card cannot be read or stored, or if sending the card's email fails.

`user_approval` must be exactly `approve` to approve. **Any other value is a rejection.**

On approval, the server runs the card's artefacts:

- the email draft is sent through the tenant's connected Google account;
- calendar invites and ERP updates are reported in `not_executed`;
- an attached evidence document is sealed.

On rejection nothing runs, and the evidence document is not sealed. In both cases the decision
is appended to the card's `decision_trail` and the card's `status` becomes `Approved` or
`Rejected`. Re-sending the same decision is idempotent: the trail is unchanged and the original
entry is returned.

#### Request: ExecuteActionRequest

| Field | Type | Description |
| --- | --- | --- |
| `action_id` | `string` | The card's `id`. |
| `user_approval` | `string` | `approve` approves. Anything else rejects. |
| `sop_draft` | `string` | Not read by the server. |
| `suggested_providers` | `repeated string` | Not read by the server. |
| `reason` | `string` | Why, in the decider's words. **Required on a rejection**, optional on an approval. Whitespace-only counts as empty. At most 2,000 characters. |
| `amount_usd` | `optional` `double` | The amount a PERSON enters when recording record_recovered or record_partially_recovered, in US dollars. |

#### Response: ExecuteActionResponse

| Field | Type | Description |
| --- | --- | --- |
| `success` | `bool` | `true` unless this was an approval that executed nothing. A rejection returns `true`. Not a receipt: read `transaction_id`. |
| `transaction_id` | `string` | Set only when `success` is `true`. |
| `decision_recorded` | `bool` | The decision was durably stored. `true` with `success: false` means **stop**: the card is decided, nothing was executable, and there is nothing to retry. Real failures arrive as gRPC errors instead. |
| `not_executed` | `repeated string` | `<artifact>:<reason>` for each requested artefact that did not run: `email:no_google_connector`, `calendar:not_implemented`, `erp:not_implemented`, `billing:charge_failed`. Empty does not mean everything ran. |
| `decision` | **`ActionDecision`** | The trail entry recorded, or the existing one on a retry. |
| `authority` | **`ActionAuthority`** | The authority the policy assigned to this card for THIS call, and — for a DUAL card — how many distinct named approvals are now recorded and by whom. |
| `recovery` | **`RecoveryEvent`** | On a post-decision verb: the recovery event just recorded (also appended to ActionCard.recovery_trail). |
| `executed` | `repeated` `string` | What RAN on this call ("email", "billing"), so a client can say "executed", "recorded only" or "not executed: <reason>" from the answer alone instead of inferring a send from the absence of a skip. |

### GetActionQueue

```proto
rpc GetActionQueue(GetActionQueueRequest) returns (GetActionQueueResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** `UNAVAILABLE` if the action store cannot be read. The queue is then unknown, not empty.

With an empty `status`, returns the undecided cards: stored cards, the cards derived from the
latest twin run when none are stored, and evidence-document cards derived from the tenant's
records. Cards already decided are left out. With `status` set to `Approved` or `Rejected`,
returns only stored cards with that status, including their `decision_trail`.

#### Request: GetActionQueueRequest

| Field | Type | Description |
| --- | --- | --- |
| `workflow_type` | `string` | Keep cards whose `type` equals this, case-insensitively. Empty keeps all. |
| `status` | `string` | Keep cards whose `status` equals this, case-insensitively. Empty means undecided cards. |
| `transaction_id` | `string` | The fetch run the app is showing. When set, the answer is only what that run produced: nothing from other runs, and nothing derived live in its place. |
| `ui_language` | `string` | The console's interface language ("pt", "fr"…). The server-built text on the cards (the authority note, the description, the readiness reasons) is worded in it; else in the agent language header; else English. |

#### Response: GetActionQueueResponse

| Field | Type | Description |
| --- | --- | --- |
| `actions` | `repeated` **`ActionCard`** | The cards. |
| `decisions` | `repeated` **`Decision`** | The decisions the twins agent drafted for the most recent fetch. |
| `decisions_transaction_id` | `string` | The transaction id of the fetch those decisions belong to. |
| `outcomes_unavailable` | `string` | Why no card carries latest_outcome: the decision log could not be read, or its hash chain does not verify, so outcomes are unknown, not absent. |
| `preparing` | `repeated` **`ActionCard`** | The undecided cards that may NOT be approved yet: still PREPARING (a step before the approval is not recorded and verified) or NEEDS ATTENTION (a step could not complete; the reason is on the card). |

### OptimizeRoute

```proto
rpc OptimizeRoute(OptimizeRouteRequest) returns (OptimizeRouteResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** `UNAVAILABLE` if the tenant has no Google Routes connector, or the routing provider returns no route.

Computes a route with the tenant's connected Google Routes account. `cost_savings` is not
computed.

#### Request: OptimizeRouteRequest

| Field | Type | Description |
| --- | --- | --- |
| `origin` | `string` | Start address or place. |
| `destination` | `string` | End address or place. |
| `preferences` | `repeated string` | Routing preferences, passed to the provider. |

#### Response: OptimizeRouteResponse

| Field | Type | Description |
| --- | --- | --- |
| `distance` | `string` | For example `412.3 km`. |
| `duration` | `string` | Travel time, as a duration string. |
| `route_polyline` | `string` | Encoded polyline. |
| `cost_savings` | `string` | Not populated. |
| `route_card` | **`RouteTwinCard`** | The same route as a card. |
| `proposals` | `repeated` **`ActionCard`** | The fleet plan. Each proposal is the SAME ActionCard the action queue serves (same id), carrying its route_card and the judging ladder's verdict, so it is decided through ExecuteAction like any other card. |
| `not_placeable` | `repeated` **`RouteStopUnplaced`** | Stops the router could not use, with the reason for each. |
| `state` | **`RouteFleetState`** | State. The proto gives no further description. |
| `state_detail` | `string` | English detail for logs and tooltips; the cockpit renders `state`. |
| `distance_basis_label` | `string` | The sentence every distance above is to be shown with. |
| `vehicles_with_position` | `int32` | Vehicles with position. The proto gives no further description. |
| `stops_considered` | `int32` | Stops considered. The proto gives no further description. |
| `proposals_withheld` | `int32` | Proposals withheld. The proto gives no further description. |
| `proposals_judging` | `int32` | Proposals judging. The proto gives no further description. |
| `current_routes` | `repeated` **`RouteTwinCard`** | Every vehicle's current plan as it is in place: its pending stops in the order the source states (`stop_sequence` on every stop, else the listed order), from its GPS position when it has one, laid on the roads like a proposal. One per vehicle with a placeable stop. |
| `weather` | **`RouteWeather`** | LAYER: every 0.1° cell read for every route in this answer, deduplicated, with the provenance the legend shows. |

### QuickAsk

```proto
rpc QuickAsk(QuickAskRequest) returns (QuickAskResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** Returned without a specific code if the query trips the twin guardrail or the model call fails.

Answers in two or three sentences from the knowledge graph and the model. It also queues one
`S&OP` card, "Deep Dive: …", suggesting a full `StreamTwins` analysis.

#### Request: QuickAskRequest

| Field | Type | Description |
| --- | --- | --- |
| `query` | `string` | The question. |
| `context_hint` | `string` | `S&OP`, `INVENTORY`, `SPEND` or `WAREHOUSING`. Scopes the retrieval. |

#### Response: QuickAskResponse

| Field | Type | Description |
| --- | --- | --- |
| `answer` | `string` | The answer. |
| `confidence` | `double` | Never set. It was a fixed 0.75 on every answer. |
| `sources` | `repeated string` | `knowledge_graph` when retrieval found context. Otherwise empty. |
| `suggested_actions` | `repeated` **`ActionCard`** | The queued deep-dive card. |

### UploadAnalyze

```proto
rpc UploadAnalyze(UploadAnalyzeRequest) returns (stream UploadAnalyzeResponse);
```

- **Kind:** Server streaming. Available over native gRPC and gRPC-web.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** The stream ends with an error (no specific code) for an invalid file name, a guardrail refusal of the name or content, or the first failing agent.

`.csv`, `.tsv` and `.txt` files are read as text. Any other file is described to the agents by
name, size and a base64 sample of its first 4 KB, so the agents do not see its full content.
Twelve agents then analyse it in parallel. Each streams a `thought` when it starts and when it
answers. The stream ends with one `action_card` message holding all the analyses, and the server
queues a `Procurement` card for the upload.

#### Request: UploadAnalyzeRequest

| Field | Type | Description |
| --- | --- | --- |
| `file_name` | `string` | File name. Only the base name is used. |
| `file_content` | `bytes` | The file. |
| `analysis_type` | `string` | `ROOT_CAUSE`, `SPEND`, `INVENTORY_HEALTH` or `GENERAL`. Shown in progress text only. |

#### Response: UploadAnalyzeResponse

| Field | Type | Description |
| --- | --- | --- |
| `content` | `string` | Progress text, or on the final message all the analyses as Markdown. |
| `type` | `string` | `thought` or `action_card`. |
| `decisions` | `repeated` **`Decision`** | Final message only: one fixed "Review parallel agent analysis" decision, with no `confidence`. |

### Phased maturity plan

```proto
rpc GenerateRoadmap(GenerateRoadmapRequest) returns (GenerateRoadmapResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, org admin only.
- **Errors:** Returned without a specific code if `industry` trips the guardrail or the model call fails.

The model writes the executive summary. The phases are a fixed four-step template (Digitize,
Connect, Analyze, Automate) with no duration each: nothing plans how the timeline divides, so
`duration_months` is 0. Investment and ROI are not estimated. The server also queues the first
action card.

#### Request

Message `GenerateRoadmapRequest`.

| Field | Type | Description |
| --- | --- | --- |
| `current_scores` | `repeated` **`MaturityDimension`** | Current maturity per dimension. |
| `target_level` | `int32` | Target level, 1 to 5. |
| `timeline_months` | `int32` | Total months. 0 or negative means not stated; no timeline is assumed. |
| `industry` | `string` | Industry, for context. |

#### Response

Message `GenerateRoadmapResponse`.

| Field | Type | Description |
| --- | --- | --- |
| `executive_summary` | `string` | The model's summary. |
| `phases` | `repeated` **`RoadmapPhase`** | The four phases. `estimated_investment_usd` and `expected_roi_percent` are 0: not estimated. |
| `first_actions` | `repeated` **`ActionCard`** | The queued "Begin Phase 1" card. |

### GetSavingsSummary

```proto
rpc GetSavingsSummary(GetSavingsSummaryRequest) returns (GetSavingsSummaryResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** None.

Sums savings over all action cards, with operator decisions applied. Rejected cards are left out.
A card counts when it carries a spend card (identified savings), a route card with a stated
saving, or a reverse-logistics or freight-forwarding card (the card's `transaction_value`).
Neither figure is *realised* savings: the platform does not persist whether an approved action
was carried out.

#### Request: GetSavingsSummaryRequest

| Field | Type | Description |
| --- | --- | --- |
| `time_range` | `string` | Not applied by the server. |
| `category_filter` | `string` | Filters `savings_by_category` only. `ALL` or empty keeps all. The totals are not filtered. |
| `transaction_id` | `string` | The fetch run the app is showing. When set, the answer is only what that run produced: nothing from other runs, and nothing derived live in its place. |

#### Response: GetSavingsSummaryResponse

| Field | Type | Description |
| --- | --- | --- |
| `total_savings_usd` | `double` | Pipeline: savings on approved and pending cards. |
| `savings_by_category` | `repeated` **`SavingsCategory`** | By category (`Procurement`, `Route`, `Reverse Logistics`, or the card type), largest first. |
| `savings_trend` | `repeated` **`SavingsTrend`** | A single entry for the current ISO week, holding the total. |
| `approved_savings_usd` | `double` | Savings on approved cards only. Never more than the total. |

### SubmitFeedback

```proto
rpc SubmitFeedback(SubmitFeedbackRequest) returns (SubmitFeedbackResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** `UNAVAILABLE` if no feedback store is configured. `INTERNAL` if it cannot be stored.

#### Request: SubmitFeedbackRequest

| Field | Type | Description |
| --- | --- | --- |
| `prompt` | `string` | The prompt the feedback is about. |
| `generated_response` | `string` | Not stored by the server. |
| `feedback_type` | `string` | `BAD_PROMPT`, `BAD_SUGGESTION` or `ADMIN_FLAG`. |
| `admin_notes` | `string` | Notes. |

#### Response: SubmitFeedbackResponse

| Field | Type | Description |
| --- | --- | --- |
| `success` | `bool` | `true` once stored. |
| `message` | `string` | Outcome. |

### Newer TwinsService RPCs

These are served today. Their messages are in `semantics/v1/face.proto`; what follows is the
contract in brief.

#### AcceptVoiceQuote

```proto
rpc AcceptVoiceQuote(AcceptVoiceQuoteRequest) returns (AcceptVoiceQuoteResponse);
```

- **Auth:** Writer, admin or service account.

A person accepts one phone-stated quote line into the quote draft. The call goes through the
decision-authority gate and the decision log. The line stays unverified: nothing is ordered or
paid. Request: `card_id` and `line_id`. Response: the `line` (`VoiceQuoteLine`, with its
`confidence`, `provenance`, `verified`, `accepted` and `accepted_by`).

#### GetActionDraftPdf

```proto
rpc GetActionDraftPdf(GetActionDraftPdfRequest) returns (GetActionDraftPdfResponse);
```

- **Auth:** Any signed-in role. The call is served only for a card the queue serves to this caller
  (the same read, the same scoping), so a card that belongs to another tenant or another person is
  `NOT_FOUND`.

Returns the PDF of one step's letter on demand. The action queue says a PDF is available
(`ActionDraft.pdf_filename`) and carries no bytes; the app asks here when the person presses
Download PDF. Request: `card_id`, `artifact` (the step whose draft names a `pdf_filename`),
`transaction_id` (the run on screen) and `ui_language`. Response: `pdf` (written now from the card
the queue serves) and `pdf_filename`.

#### PredictArrivals

```proto
rpc PredictArrivals(PredictArrivalsRequest) returns (PredictArrivalsResponse);
```

- **Auth:** Any signed-in role. The request has no fields.

Returns a predicted arrival for every pending stop of every vehicle that has a GPS fix. The
prediction is the remaining road time from FACE's own road graph, adjusted by the live traffic
events on the legs ahead and by the public weather on them, with a range (`earliest_at`,
`latest_at`) and a `confidence` measured from what was known. Each prediction is recorded, and
the actual arrival too once the rows state one, so accuracy per lane can be measured
(`recorded_actuals`). A stop that could not be predicted has `predicted: false` and says why in
`not_predicted_reason`. The response also carries `detail` (why the list is empty or partial),
`traffic_note`, `weather_note` and `method`.

#### StreamLiveTraffic

```proto
rpc StreamLiveTraffic(StreamLiveTrafficRequest) returns (stream LiveTrafficDelta);
```

- **Kind:** Server streaming. Served by the tenant's managed runner only, and metered in compute
  units. The app reaches it through the control plane's WebSocket relay; the control plane reads
  no feed.

The map's live layer, pushed. The runner reads each feed whose terms are stated no more often
than the feed's own server says it changes, and sends a delta, keyed by id, whenever a feed
yields new data near the run's places. Request: `transaction_id`, `places` (at most 400 points),
`radius_km` (the pad around the places' box; 0 means 50, clamped to 1-200) and `feeds` (set by
the control plane; whatever a client puts there is replaced). Inside the region at most 1500
vehicles and 1500 events are sent, nearest the places first, and the rest are counted
(`vehicles_capped`, `events_capped`). Items whose own timestamp is too old to show as live are
counted in `stale_items`, not sent.

#### RunPersonaGoal

```proto
rpc RunPersonaGoal(RunPersonaGoalRequest) returns (RunPersonaGoalResponse);
```

- **Auth:** Org admin only.
- **Errors:** `UNAVAILABLE` unless the deployment sets `FACE_GOAL_LOOP`: it is off by default.
  `INVALID_ARGUMENT` for an empty `goal_text`, an unknown persona, or `supplier`.

Runs one pass of a persona's goal loop, started by an operator. The loop reads the persona's own
knowledge, proposes from that persona's pending cards, and runs each chosen step through the same
decision-authority gate and decision log as `ExecuteAction`. It therefore executes only
autonomous-tier cards; guarded and higher tiers stay in the queue for a person to approve. The
persona acts as a service account and can never approve its own steps. Request: `persona` (`face`,
or one of `ops`, `cfo`, `cro`, `cmo`, `ceo`; empty means `face`), `goal_text` (required) and
`subjects` (optional claim or item ids). Response: `goal_id`, `state` (for example `executed`,
`blocked`, `advisory`, `no-options`), `detail`, what was considered (`options`), the `choice`, the
`steps` with their outcomes, and `recorded` (facts written to the persona's memory).

## TwinOntologyService and TwinGraphService

The twin model, defined in `semantics/v1/twin.proto`. Concepts, the EPCIS mapping and the honesty
rules are described in **Twin ontology & graph**.

| RPC | Access | What it does |
| --- | --- | --- |
| `TwinOntologyService.GetTwinOntology` | any role | Classes, relations, identifier schemes and evidence kinds. |
| `TwinOntologyService.ValidateTwinIdentifier` | any role | Checks a GLN, SGLN, SSCC, GIAI, GRAI, LGTIN, GSIN or ISO 6346 code and returns its element string, EPC URI (or why it is absent) and Digital Link. |
| `TwinGraphService.ListTwinEntities` | any role | Entities by class and search, paged. |
| `TwinGraphService.GetTwinEntity` | any role | One entity with its relations and version history. |
| `TwinGraphService.TraverseTwin` | any role | A breadth-first walk of 1 to 3 hops. |
| `TwinGraphService.ListTwinDevices` | any role | The device registry, with heartbeat health. |
| `TwinGraphService.ListTwinPlanBindings` | any role | The entities a site plan is bound to: one per confirmed zone, dock or yard slot, plus the plan's Site and Facility. |
| `TwinGraphService.UpsertTwinEntity` | editor or admin, named person | Writes an entity version as `OPERATOR_CONFIRMED`. |
| `TwinGraphService.LinkTwinEntities` | editor or admin, named person | Opens or ends a relation, checked against domain and range. |
| `TwinGraphService.GetSiteDemandSpikes` | any role | Which of the given sites show a demand spike in the selected run, for the map's spike markers. A site that could not be read is absent from `spiked_ids`; nothing says a site is spike-free. |
| `TwinGraphService.ListSupplierTiers` | any role | The multi-tier supplier map: every party and every `supplies` relation a source states, with the tier each party sits at. An edge that cannot name its source is counted, never drawn. Read-only. |
| `TwinGraphService.TraceSupplierDisruption` | any role | Which direct suppliers and which of the customer's items depend on a party past the direct suppliers that a public event names, with every path. Read-only; it polls nothing and asks no model. |

## HypothesisService

Full name `semantics.v1.HypothesisService`.

### SimulateScenario

```proto
rpc SimulateScenario(SimulateScenarioRequest) returns (stream SimulateScenarioResponse);
```

- **Kind:** Server streaming. Available over native gRPC and gRPC-web.
- **Auth:** Bearer session.
- **Errors:** `PERMISSION_DENIED` if the scenario trips the hypothesis guardrail. Template, model and parse failures end the stream without a specific code.

Streams progress messages (only `scenario_id` and `impact_summary` set) through causal,
Bayesian and context enrichment and the model's reasoning, then one final message with the full
result. `confidence` and `recommendation` are not set, and each impact keeps its `metric`.

#### Request: SimulateScenarioRequest

| Field | Type | Description |
| --- | --- | --- |
| `scenario_id` | `string` | Scenario id. |
| `scenario_name` | `string` | Scenario name. |
| `variables` | `repeated` **`Variable`** | Scenario variables. |
| `reconciled_rules` | `repeated` **`Rule`** | Rules the scenario rests on. |
| `transaction_id` | `string` | The fetch run the app is showing. When set, the simulation is grounded on that run's posture and rules, never the newest run's, and its memo is keyed on the run. |

#### Response: SimulateScenarioResponse

| Field | Type | Description |
| --- | --- | --- |
| `scenario_id` | `string` | Scenario id. |
| `impact_summary` | `string` | Progress text, or on the final message the metrics the model reasoned about and the hypothesis. |
| `confidence` | `double` | Never set: it held the model's grade of its own simulation. |
| `recommendation` | `string` | Never set: nothing on this path reaches a verdict. |
| `scenarios` | `repeated` **`DecisionScenario`** | Decision scenarios. |
| `impacts` | `repeated` **`ImpactSimulation`** | Simulated impacts. |
| `traces` | `repeated` **`EvidenceTrace`** | Evidence traces. |
| `metrics` | **`EvaluationMetrics`** | Quality figures as the model reported them. |
| `forecasts` | `repeated` **`TimeSeriesForecast`** | Forecasts. |
| `anomalies` | `repeated` **`TimeSeriesAnomaly`** | Anomalies the model reported. |
| `causal_estimates` | `repeated` **`CausalEstimate`** | Causal effects estimated from the selected run's rows for the scenario's measures (or the refusals): what the simulation's reasoning was given in place of an assumed graph. |

### ValidateHypothesis

```proto
rpc ValidateHypothesis(ValidateHypothesisRequest) returns (ValidateHypothesisResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** None.

Checks a scenario against your rules. `valid_data` is `true` when a fetch has grounded the instance. Concerns raise a risk flag, and `valid_logic` is `true` only when the scenario holds against your rules.

#### Request: ValidateHypothesisRequest

| Field | Type | Description |
| --- | --- | --- |
| `hypothesis_id` | `string` | Hypothesis id. Not used by the check. |
| `scenario_name` | `string` | Scenario name, used in the rationale. |
| `reconciled_rules` | `repeated` **`Rule`** | Rules the scenario rests on. |

#### Response: ValidateHypothesisResponse

| Field | Type | Description |
| --- | --- | --- |
| `valid_logic` | `bool` | Consistent with the rules, with nothing unresolved. |
| `valid_data` | `bool` | There is fetched knowledge to validate against. |
| `risk_flags` | `repeated string` | One sentence per unresolved rule. |
| `rationale` | `string` | Why. |

### GetHypothesisVariables

```proto
rpc GetHypothesisVariables(GetHypothesisVariablesRequest) returns (GetHypothesisVariablesResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** None.

Returns the scenario groups that the Options page lists, generated from the latest posture snapshot's domains, with the
latest scenario run's results and counts attached. Without a snapshot, only the default model
variables are returned.

#### Request: GetHypothesisVariablesRequest

| Field | Type | Description |
| --- | --- | --- |
| `transaction_id` | `string` | The fetch run the app is showing. When set, the answer is only what that run produced: nothing from other runs, and nothing derived live in its place. A run that recorded none of it answers `NOT_FOUND`. Empty keeps the earlier behaviour (latest run plus live). |

#### Response: GetHypothesisVariablesResponse

| Field | Type | Description |
| --- | --- | --- |
| `variables` | `repeated` **`Variable`** | Default model knobs (temperature, top-p, top-k and so on). |
| `hypothesis_groups` | `repeated` **`HypothesisGroup`** | Scenario groups. Empty without a snapshot. |
| `swarm_census` | **`HypothesisSwarmCensus`** | Counts for the last scenario run. Absent means no record here, not "never ran". |

### InteractiveSimulate

```proto
rpc InteractiveSimulate(stream InteractiveSimulateRequest) returns (stream InteractiveSimulateResponse);
```

- **Kind:** Bidirectional streaming. **Native gRPC only.**
- **Auth:** Bearer session.
- **Errors:** As for `SimulateScenario`. The first failure ends the stream.

For each request received, runs the same simulation as `SimulateScenario`, without progress
messages, and sends one response. The stream ends when the client closes its side.

#### Request: InteractiveSimulateRequest

| Field | Type | Description |
| --- | --- | --- |
| `scenario_id` | `string` | Scenario id. |
| `scenario_name` | `string` | Scenario name. |
| `variables` | `repeated` **`Variable`** | Scenario variables. |
| `reconciled_rules` | `repeated` **`Rule`** | Rules the scenario rests on. |
| `transaction_id` | `string` | The fetch run the app is showing: the same grounding as `SimulateScenarioRequest.transaction_id`, for the Lab's stream. |

#### Response: InteractiveSimulateResponse

Same fields and meaning as **`SimulateScenarioResponse`**.

| Field | Type | Description |
| --- | --- | --- |
| `scenario_id` | `string` | Scenario id. |
| `impact_summary` | `string` | Simulated impacts and hypothesis. |
| `confidence` | `double` | Never set. |
| `recommendation` | `string` | A verdict reached over the run's rows (`At risk`, `Not measured`, …), or empty. |
| `scenarios` | `repeated` **`DecisionScenario`** | Decision scenarios. |
| `impacts` | `repeated` **`ImpactSimulation`** | Simulated impacts. |
| `traces` | `repeated` **`EvidenceTrace`** | Evidence traces. |
| `metrics` | **`EvaluationMetrics`** | Quality figures as the model reported them. |
| `forecasts` | `repeated` **`TimeSeriesForecast`** | Forecasts. |
| `anomalies` | `repeated` **`TimeSeriesAnomaly`** | Anomalies. |
| `causal_estimates` | `repeated` **`CausalEstimate`** | The causal effects the simulation reasoned from (SimulateScenarioResponse.causal_estimates): the WHY of a drafted scenario, shown with its result. |

### SendToTwins

```proto
rpc SendToTwins(SendToTwinsRequest) returns (SendToTwinsResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** None as gRPC status.

Queues an `S&OP` action card for the twin, with id `twin-hyp-<scenario_id>` (or a slug of the
name) and origin stage `simulate`. Its priority is `High` when any reconciled rule is `High` or
`Critical` severity, and `Medium` otherwise.

#### Request: SendToTwinsRequest

| Field | Type | Description |
| --- | --- | --- |
| `scenario_id` | `string` | Scenario id. |
| `scenario_name` | `string` | Card title. Empty means `Hypothesis <scenario_id>`. |
| `hypothesis` | `string` | The hypothesis. Used as the card's impact when `impact_summary` is empty. |
| `reconciled_rules` | `repeated` **`Rule`** | Named on the card, and used for priority. |
| `variables` | `map<string, double>` | Scenario variables. |
| `domain` | `string` | Domain, noted on the card. |
| `impact_summary` | `string` | The card's impact text. |
| `decision_key` | `string` | The decision of an option sent for approval. When `option_key` is set, the server compares the decision's options again for the run and queues the one named, with the figures it computed itself; the fields above are then not read. |
| `option_key` | `string` | Option key. The proto gives no further description. |
| `run_id` | `string` | Run id. The proto gives no further description. |

#### Response: SendToTwinsResponse

| Field | Type | Description |
| --- | --- | --- |
| `success` | `bool` | Whether the card was queued. |
| `twin_action_id` | `string` | The queued card's id. |
| `message` | `string` | Outcome. |
| `authority` | **`ActionAuthority`** | For an option sent for approval: the approval it needs, as the decision-authority policy answered it when it was queued. |

### AnalyzeTelemetry

```proto
rpc AnalyzeTelemetry(AnalyzeTelemetryRequest) returns (AnalyzeTelemetryResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** Returned without a specific code if the input trips the telemetry guardrail, there are fewer than 5 points, or the decomposition fails.

Analyses the series. `final_result_json` holds `anomaly_detected`,
`anomaly_count`, `anomalies`, `trend` (`upward`, `downward` or `stable`), `forecast`,
`changepoint_count`, `confidence_score` and
`equipment_id`. When a model is available, `impact_simulation` holds its JSON impact assessment.

#### Request: AnalyzeTelemetryRequest

| Field | Type | Description |
| --- | --- | --- |
| `equipment_id` | `string` | Equipment id. |
| `time_series_data` | `repeated double` | The readings. At least 5. |
| `timestamp` | `string` | Not used by the server. |

#### Response: AnalyzeTelemetryResponse

| Field | Type | Description |
| --- | --- | --- |
| `status` | `string` | `SUCCESS`. |
| `current_thought` | `string` | Not populated. |
| `action_attempted` | `string` | Not populated. |
| `observation_result` | `string` | Not populated. |
| `final_result_json` | `string` | The decomposition result, as above. |
| `fraud_patterns` | `repeated string` | Not populated. |
| `sops` | `repeated string` | Not populated. |
| `impact_simulation` | `string` | The model's impact JSON, or `{}`. |
| `target_financial_value` | `double` | Always 0. Telemetry alone gives no basis for a dollar figure. |

## ClaimsAgentService

Full name `semantics.v1.ClaimsAgentService`.

### TriageReturnItem

```proto
rpc TriageReturnItem(TriageReturnItemRequest) returns (TriageReturnItemResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `INVALID_ARGUMENT` if `return_id` or `condition_code` is empty, the code is unknown, or `original_value_usd` is negative. A guardrail refusal is returned without a specific code.

The disposition is a fixed rule over the condition you state: `PRISTINE`/`A` restocks,
`DAMAGED`/`B` refurbishes, `DEFECTIVE`/`C` recycles, `EXPIRED`/`D` goes to landfill. Nothing else
is derived.

#### Request: TriageReturnItemRequest

| Field | Type | Description |
| --- | --- | --- |
| `return_id` | `string` | Required. Return id. |
| `barcode` | `string` | Barcode. |
| `condition_code` | `string` | Required. `PRISTINE`, `DAMAGED`, `DEFECTIVE`, `EXPIRED`, or `A` to `D`. Case-insensitive. |
| `original_value_usd` | `double` | Original value. Must not be negative. |

#### Response: TriageReturnItemResponse

| Field | Type | Description |
| --- | --- | --- |
| `return_id` | `string` | The return id. |
| `optimal_disposition` | **`DispositionTriage`** | The disposition. |
| `estimated_recovery_yield_usd` | `double` | **Not derived.** Always 0: FACE holds no pricing data for returns. |
| `refurbishment_cost_usd` | `double` | **Not derived.** Always 0. |
| `routing_destination` | `string` | **Not derived.** Always empty. |
| `basis_note` | `string` | What the verdict rests on. Always set. |

## Messages

### ActionCard

One proposed action. At most a few of the artefact fields are set on any card.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Card id. |
| `title` | `string` | Title. |
| `type` | `string` | Business domain and queue routing key. Produced values: `Compliance`, `Finance`, `Operations`, `Procurement`, `S&OP`. Cards from the model may carry other strings: treat an unknown value as uncategorised. |
| `priority` | `string` | Priority. |
| `impact` | `string` | Impact, as text. |
| `status` | `string` | Pending status, or `Approved` / `Rejected` once decided. |
| `route_card` | **`RouteTwinCard`** | Route artefact. |
| `email_draft` | **`EmailDraft`** | Email sent on approval. |
| `calendar_invite` | **`CalendarInvite`** | Calendar artefact. Not executed. |
| `erp_update` | **`ERPUpdate`** | ERP artefact. Not executed. |
| `transaction_value` | `float` | Monetary value of the action. |
| `roadmap_card` | **`RoadmapCard`** | Roadmap artefact. |
| `spend_card` | **`SpendAnalysisCard`** | Spend artefact. |
| `rfp_card` | **`RFPCard`** | RFP artefact. |
| `sop_document` | **`SOPDocument`** | **Orphaned.** Never populated; kept for wire compatibility. Procedures come from `FetchService/GenerateSOP`. |
| `spo_card` | **`SPOCard`** | S&OP artefact. |
| `claims_card` | **`ClaimsCard`** | Claims artefact. |
| `fulfilment_card` | **`FulfilmentCard`** | Fulfilment artefact. |
| `reverse_logistics_card` | **`ReverseLogisticsCard`** | Reverse-logistics artefact. |
| `reactive_logistics_card` | **`ReactiveLogisticsCard`** | Reactive-logistics artefact. |
| `emissions_card` | **`EmissionsCard`** | Emissions artefact. |
| `cold_chain_card` | **`ColdChainCard`** | Cold-chain artefact. |
| `maintenance_card` | **`MaintenanceCard`** | Maintenance artefact. |
| `customs_clearance_card` | **`CustomsClearanceCard`** | Customs artefact. |
| `importer_of_record_card` | **`ImporterOfRecordCard`** | Importer-of-record artefact. |
| `freight_forwarding_card` | **`FreightForwardingCard`** | Freight-forwarding artefact. |
| `cross_border_trucking_card` | **`CrossBorderTruckingCard`** | Cross-border artefact. |
| `evidence_document` | **`EvidenceDocument`** | An evidence-bearing document (OS&D report, FNOL, subrogation demand and so on), with its citations. Sealed on approval. |
| `decision_trail` | `repeated` **`ActionDecision`** | Every decision on the card, oldest first. The last entry is the current decision. A decided card with an empty trail was decided before trails were recorded. |
| `origin` | **`ActionOrigin`** | Which stage produced the card. Absent means not recorded. |
| `judgement` | **`Judgement`** | The platform's verdict on the card before it was accepted. Unset means not judged. |
| `stockout_card` | **`StockoutCard`** | A stock-out, with figures that can say a value is absent and why. Not an `SPOCard`: its fields are prose and cannot say that a figure is absent. |
| `fleet_card` | **`FleetCard`** | A vehicle needing attention. |
| `authority` | **`ActionAuthority`** | The authority the instance's decision-authority policy assigns to this card, for the session reading the queue. |
| `model_provenance` | **`ModelProvenance`** | Which model wrote the card, when a model did. Unset for cards a deterministic deriver wrote. |
| `live_sensor_finding` | **`LiveFinding`** | An anomaly from the always-on sensor path (`LiveSensorService`). |
| `acts_on` | `repeated` `string` | The rule ids (measured, "M-…") and scenario ids ("s-…") of this run it acts on, and the entity it acts on: a table, a shipment, a carrier or a site named in the run's rows. |
| `target_entity` | `string` | Target entity. The proto gives no further description. |
| `decision_option` | **`DecisionOptionApproval`** | An option from the knowledge phase's decision brief: the decision, the option's lever and change, and what it was measured to do over the run's rows. |
| `recovery_trail` | `repeated` **`RecoveryEvent`** | What named people recorded through `ExecuteAction`'s post-decision verbs, oldest first. |
| `claims_settlement` | **`ClaimsSystemSettlement`** | What the operator's own claims system states about this card's claim, read from the rows the newest run kept. |
| `execution` | **`ActionExecution`** | What approving the card would run, shown before anyone approves it. Set by `GetActionQueue` on every card it serves, from the card's own artifacts and this instance's executors. `ExecuteAction` runs the same plan, so a step that says it will not run reports exactly its `not_executed` token on approval. |
| `latest_outcome` | **`ActionOutcome`** | The newest outcome record for this card id in the hash-chained decision log. |
| `vitrine_proposal` | **`VitrineProposal`** | A shop-window arrangement proposed for a store: its classes, placements, promotions with their money, public signals and assumptions. |
| `brief_proposal` | **`BriefProposal`** | A brief the chat proposed: approving it creates or updates the person's own schedule with these fields, and nothing is scheduled before. |
| `approval_readiness` | **`ApprovalReadiness`** | Its steps before the approval and whether each is recorded and verified. |
| `fulfilment_quote` | **`FulfilmentQuote`** | The fulfilment quote : the ways this card's goods can be supplied, moved or disposed of, each with FACE's estimate from the run's data and the public series it read, ranked with why, and the request for quotation's order lines. |
| `store_layout` | **`StoreLayoutSuggestion`** | A store-layout suggestion from the aggregate-only customer-interest counts of a store camera: a zone, an accessory kind seen on a share of its visitors, and where that kind's stock sits. |
| `supplier_proposal` | **`SupplierProposal`** | A supplier's proposal from the supplier portal: approving it records the agreed change, or for a declared sub-supplier draws its supply link; the customer's own systems are never written. |
| `wifi_control` | **`WifiControl`** | WiFi CONTROL ACTION on the CUSTOMER'S OWN authorized network, relayed to the Sniffer (Pineapple) device agent's OWN documented control API. |

### ActionDecision

One recorded decision. It shows that the decision was taken under a session this server signed
and verified. It is a verified attribution, not a signature: it does not prove that a person
rather than a script pressed the button. `decided_by_role` is what separates a service account
from a person.

| Field | Type | Description |
| --- | --- | --- |
| `decision` | `string` | `Approved` or `Rejected`. |
| `decided_at` | `int64` | Unix seconds when it was recorded (server clock). A retry keeps the first value. |
| `decided_by` | `string` | The verified `sub` of the deciding session. Empty exactly when `attribution` is not verified. |
| `attribution` | **`DeciderAttribution`** | How well the decider could be named. Always `VERIFIED_SUBJECT` on an approval. |
| `decided_by_role` | **`Role`** | The verified role of the deciding session. |
| `reason` | `string` | The decider's reason, trimmed. |

### ActionOrigin

| Field | Type | Description |
| --- | --- | --- |
| `stage` | `string` | `reconcile`, `fetch` or `simulate`. Show an unknown value verbatim. |
| `run_id` | `string` | The producing run, when recorded. Empty means not recorded. |
| `label` | `string` | What to show a person: a scenario title, schedule name or connection. |

### Decision

| Field | Type | Description |
| --- | --- | --- |
| `recommendation` | `string` | The recommendation. |
| `confidence` | `double` | Not set. |
| `rationale` | `string` | Rationale. |
| `action_plan` | `string` | Action plan. |
| `risks` | `string` | Risks. |
| `judgement` | **`Judgement`** | The platform's verdict on this decision. Unset means not judged. |
| `acts_on` | `repeated` `string` | The rule and scenario ids of this run the decision acts on, and its target entity (see ActionCard.acts_on). |
| `target_entity` | `string` | Target entity. The proto gives no further description. |

### ToolCall

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Tool name. |
| `arguments` | `string` | Arguments. |
| `reason` | `string` | Why the agent chose it. |

### EvaluationMetrics

Answer-quality figures. On this page they are the values the agent reported about its own
answer, not the output of an evaluation harness, so read them as self-reports. When
`unmeasured_reason` is set, no evaluation ran and every score is 0 because nothing measured it:
do not display the scores as percentages.

| Field | Type | Description |
| --- | --- | --- |
| `context_precision` | `double` | Context precision. |
| `context_relevancy` | `double` | Context relevancy. |
| `context_recall` | `double` | Context recall. |
| `context_correctness` | `double` | Context correctness. |
| `contextual_faithfulness` | `double` | Faithfulness. |
| `contextual_relevance` | `double` | Relevance. |
| `contextual_completeness` | `double` | Completeness. |
| `contextual_accuracy` | `double` | Accuracy. |
| `contextual_clarity` | `double` | Clarity. |
| `contextual_consistency` | `double` | Consistency. |
| `answer_relevance` | `double` | Answer relevance. |
| `answer_completeness` | `double` | Answer completeness. |
| `answer_accuracy` | `double` | Answer accuracy. |
| `answer_clarity` | `double` | Answer clarity. |
| `answer_consistency` | `double` | Answer consistency. |
| `answer_correctness` | `double` | Answer correctness. |
| `unmeasured_reason` | `string` | Set when no evaluation ran, naming why. |

### TimeSeriesInsight

| Field | Type | Description |
| --- | --- | --- |
| `metric` | `string` | Metric. |
| `forecast_value` | `string` | Forecast value. |
| `anomaly_detected` | `string` | Anomaly description. |
| `confidence` | `double` | Never set: it held the agent's grade of its own forecast. |

### ShadowSearchResult

| Field | Type | Description |
| --- | --- | --- |
| `query` | `string` | Search query. |
| `source` | `string` | Source. |
| `finding` | `string` | Finding. |
| `relevance` | `string` | Relevance. |

### Variable

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Variable name. |
| `value` | `double` | Value. |
| `key` | `string` | Set by `GetHypothesisVariables` and by nothing else. A request never needs it: the server looks each lever up by `name`. |
| `group` | `string` | The operations focus area this lever belongs to: "fulfilment", "disruption", "cold_chain", "claims_fraud" or "autonomous". |
| `unit` | `string` | Display unit: "%", "h", "min", "°C" or "amount" (a value in the tenant's own currency, shown as a plain number). |
| `min` | `double` | Slider bounds and step. max == 0 means "not a catalogued lever" and the cockpit falls back to its 0-100 scale. |
| `max` | `double` | Max. The proto gives no further description. |
| `step` | `double` | Step. The proto gives no further description. |
| `help` | `string` | English helper text: one line saying what moving the lever means. |
| `measured_from` | `string` | When `value` is read from the selected run's rows: the `table.column` it was read from. `measured_rows` is the rows read; both are empty when the rows set no value, and `not_measured_reason` then says why. |
| `measured_rows` | `int32` | Reported with `measured_from`. : `value` is read from the selected run's rows. measured_from is the "table.column" it was read from and measured_rows the rows read; both empty when the rows set no value, and not_measured_reason then says which columns were looked for (`value` is then the lever's min, a slider position, not a figu... |
| `not_measured_reason` | `string` | Not measured reason. The proto gives no further description. |

### DecisionScenario

| Field | Type | Description |
| --- | --- | --- |
| `template` | `string` | Scenario template. |
| `hypothesis` | `string` | Hypothesis. |
| `confidence` | `string` | The model's stated confidence, as text. |
| `action_lever` | `string` | The lever the scenario pulls. |

### ImpactSimulation

| Field | Type | Description |
| --- | --- | --- |
| `metric` | `string` | Metric, and the lever's setting when it was simulated. |
| `change_pct` | `string` | The measured change with its n, or `not simulated: <reason>`. |
| `risk_level` | `string` | `beyond the measured range` or `within the measured range`; for a stock lever `high`, `medium` or `low`; or `not measured`. |
| `time_horizon` | `string` | Time horizon. |

### EvidenceTrace

| Field | Type | Description |
| --- | --- | --- |
| `source_node` | `string` | Source node. |
| `relation` | `string` | Relation. |
| `target_node` | `string` | Target node. |
| `significance` | `string` | Significance. |

### TimeSeriesForecast

| Field | Type | Description |
| --- | --- | --- |
| `period` | `string` | Period. |
| `value` | `double` | The model's forecast value, not a reading. |
| `confidence` | `double` | Never set. |
| `interval_lower` | `double` | Never set. |
| `interval_upper` | `double` | Never set. |

### TimeSeriesAnomaly

| Field | Type | Description |
| --- | --- | --- |
| `timestamp` | `string` | When. |
| `value` | `double` | Value. |
| `type` | `string` | `Point` or `Contextual`. |
| `confidence` | `double` | Never set. |
| `explanation` | `string` | Explanation. |
| `cause` | `string` | Cause. |

### HypothesisGroup

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Group id. |
| `name` | `string` | Group name. |
| `description` | `string` | Description. |
| `category` | `string` | Category. |
| `scenarios` | `repeated` **`HypothesisScenario`** | Scenarios. |

### HypothesisScenario

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Scenario id. |
| `name` | `string` | Name. |
| `status` | `string` | The generator's own lifecycle value, always `ready`. Not a result: read `simulation_state`. |
| `variables` | `repeated` **`Variable`** | Variables. |
| `simulation_result` | **`InteractiveSimulateResponse`** | The last scenario run's result, when one was recorded. |
| `validation_result` | **`ValidateHypothesisResponse`** | Validation result. |
| `error` | `string` | Error. |
| `description` | `string` | Description. |
| `type` | `string` | `optimization`, `risk` or `compliance`. |
| `progress` | `double` | Progress. |
| `reconciled_rules` | `repeated` **`Rule`** | Rules the scenario rests on. |
| `origin` | `string` | Which part of the estate proposed it: `node`, `synapse` or `rule`. Empty on older scenarios: show them as unattributed. |
| `simulation_state` | **`HypothesisScenarioState`** | What the last recorded scenario run did with this scenario. |

### HypothesisSwarmCensus

Counts for one scenario run: what the estate proposed, what was simulated, and what was left out.
It may describe a run on another process. Absence means no record here.

| Field | Type | Description |
| --- | --- | --- |
| `scenarios_inferred` | `int32` | Scenarios proposed before the cap. |
| `agents_dispatched` | `int32` | Agents started. |
| `agents_succeeded` | `int32` | Agents that produced a simulation. |
| `capped` | `bool` | Whether the cap limited the run. |
| `agent_cap` | `int32` | The cap at the time. |
| `source` | `string` | Where the scenarios came from, for example "this fetch's posture". |
| `computed_at` | `int64` | Unix seconds when the census was written. |

### MaturityDimension

| Field | Type | Description |
| --- | --- | --- |
| `dimension_name` | `string` | For example `data_and_architecture`. |
| `current_rating` | `int32` | 1 to 5. |
| `description` | `string` | Description. |

### Plan phase

Message `RoadmapPhase`.

| Field | Type | Description |
| --- | --- | --- |
| `phase_name` | `string` | `Digitize`, `Connect`, `Analyze` or `Automate`. |
| `phase_number` | `int32` | 1 to 4. |
| `milestones` | `repeated string` | Milestones. |
| `estimated_investment_usd` | `double` | Investment estimate. 0 from `GenerateRoadmap`: not estimated. |
| `expected_roi_percent` | `double` | ROI estimate. 0 from `GenerateRoadmap`: not estimated. |
| `duration_months` | `int32` | Months. 0 from `GenerateRoadmap`: not planned. |

### SavingsCategory

| Field | Type | Description |
| --- | --- | --- |
| `category` | `string` | Category. |
| `amount_usd` | `double` | Savings in the category. |
| `action_count` | `int32` | Cards contributing. |

### SavingsTrend

| Field | Type | Description |
| --- | --- | --- |
| `period` | `string` | ISO week, for example `2026-W39`. |
| `amount_usd` | `double` | Savings. |

### RouteTwinCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Card id. |
| `title` | `string` | Title. |
| `origin` | `string` | Origin. |
| `destination` | `string` | Destination. |
| `distance` | `string` | Distance. |
| `duration` | `string` | Duration. |
| `cost_savings` | `string` | Stated saving, when a producer has one. |
| `route_polyline` | `string` | Encoded polyline. |
| `vehicle_id` | `string` | The vehicle the proposal is for. The sovereign route-proposal fields are empty on a legacy card; a client tells the two apart by `distance_basis` being set. |
| `stops` | `repeated` **`RouteStop`** | The proposed order, and the order it is measured against. |
| `current_stops` | `repeated` **`RouteStop`** | Current stops. The proto gives no further description. |
| `proposed_distance_km` | `double` | Proposed distance km. The proto gives no further description. |
| `baseline_distance_km` | `double` | Baseline distance km. The proto gives no further description. |
| `saving_km` | `double` | Saving km. The proto gives no further description. |
| `baseline_kind` | `string` | "current_order" (the source's stop_sequence) or "as_listed" (the source states no sequence; the order its rows came in). |
| `distance_basis` | `string` | "straight_line" or "road_network", and the sentence to show with every figure on this card. |
| `distance_basis_label` | `string` | Reported with `distance_basis`. "straight_line" or "road_network", and the sentence to show with every figure on this card. |
| `method` | `string` | The heuristics that produced the order. |
| `duration_known` | `bool` | Duration known. The proto gives no further description. |
| `proposed_duration_minutes` | `double` | Proposed duration minutes. The proto gives no further description. |
| `baseline_duration_minutes` | `double` | Baseline duration minutes. The proto gives no further description. |
| `proposed_lateness_minutes` | `double` | Minutes past stated windows, both orders (0 when none is stated). |
| `baseline_lateness_minutes` | `double` | Baseline lateness minutes. The proto gives no further description. |
| `start_latitude` | `double` | The GPS fix the route starts from: where and when. |
| `start_longitude` | `double` | Reported with `start_latitude`. The GPS fix the route starts from: where and when. |
| `position_observed_at` | `string` | Position observed at. The proto gives no further description. |
| `transport_mode` | `string` | The transport mode the stop rows STATE (transport_mode), when every stop of this vehicle states the same one; empty = not stated. |
| `temperature_min_c` | `optional` `double` | The temperature band the load must stay in: the intersection of the bands the stop rows state (temperature_min_c / temperature_max_c). |
| `temperature_max_c` | `optional` `double` | Reported with `temperature_min_c`. The temperature band the load must stay in: the intersection of the bands the stop rows state (temperature_min_c / temperature_max_c). |
| `temperature_basis` | `string` | Reported with `temperature_min_c`. The temperature band the load must stay in: the intersection of the bands the stop rows state (temperature_min_c / temperature_max_c). |
| `source_rows` | `repeated` `string` | The rows a run-inferred route was built from, one line each ("<table> <key>=<value>: from <place> to <place>"), and how the roles of the fetched tables were read (which table holds the movements, which references lead to the origin and the destination). |
| `role_basis` | `string` | Role basis. The proto gives no further description. |
| `legs` | `repeated` **`RouteLeg`** | The line each leg is drawn with, in the proposed order (start fix when stated, then each stop), and in the current order. |
| `baseline_legs` | `repeated` **`RouteLeg`** | Baseline legs. The proto gives no further description. |
| `suggestion_id` | `string` | On a vehicle's current plan (OptimizeRouteResponse.current_routes): the id of the Twins card (ActionCard) that proposes a different order for the same vehicle, when one is served; empty otherwise. |
| `weather` | **`RouteWeather`** | The public weather and wind measured for this card's legs, what it added to each order, and the cells the map paints. |
| `arrivals` | `repeated` **`ShipmentArrival`** | A plan in place only (OptimizeRouteResponse.current_routes, a vehicle with a GPS fix): when each stop is predicted to be reached, with a range and a confidence measured from the inputs. |

### EmailDraft

| Field | Type | Description |
| --- | --- | --- |
| `to` | `string` | Recipient. |
| `subject` | `string` | Subject. |
| `body` | `string` | Body. |

### CalendarInvite

| Field | Type | Description |
| --- | --- | --- |
| `title` | `string` | Title. |
| `description` | `string` | Description. |
| `start_time` | `string` | RFC 3339. |
| `end_time` | `string` | RFC 3339. |
| `attendees` | `repeated string` | Attendees. |

### ERPUpdate

| Field | Type | Description |
| --- | --- | --- |
| `system` | `string` | For example `SAP` or `Salesforce`. |
| `object_type` | `string` | For example `Inventory`, `Lead` or `Claim`. |
| `action` | `string` | `UPDATE` or `CREATE`. |
| `payload_json` | `string` | Payload. |

### Plan card

Message `RoadmapCard`.

| Field | Type | Description |
| --- | --- | --- |
| `current_level` | `string` | Current maturity level. |
| `target_level` | `string` | Target level. |
| `phases` | `repeated` **`RoadmapPhase`** | Phases. |
| `executive_summary` | `string` | Summary. |

### SpendAnalysisCard

| Field | Type | Description |
| --- | --- | --- |
| `total_spend_usd` | `double` | Total spend. |
| `identified_savings_usd` | `double` | Identified savings. |
| `top_categories` | `repeated string` | Top categories. |
| `consolidation_recommendation` | `string` | Recommendation. |

### RFPCard

| Field | Type | Description |
| --- | --- | --- |
| `rfp_title` | `string` | Title. |
| `rfp_content` | `string` | Content. |
| `evaluation_criteria` | `repeated string` | Criteria. |
| `recommended_vendors` | `repeated string` | Vendors. |

### SOPDocument

| Field | Type | Description |
| --- | --- | --- |
| `sop_id` | `string` | Id. |
| `title` | `string` | Title. |
| `content` | `string` | Content. |
| `process_name` | `string` | Process name. |

### SPOCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `forecast_accuracy` | `string` | Forecast accuracy. |
| `inventory_levels` | `string` | Inventory levels. |
| `recommendation` | `string` | Recommendation. |

### ClaimsCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `claim_number` | `string` | Claim number. |
| `status` | `string` | Status. |
| `amount` | `string` | Amount. |
| `reasoning` | `string` | Reasoning. |
| `table` | `string` | The claims table read, and whether it was read only in part. |
| `sampled` | `bool` | Sampled. The proto gives no further description. |
| `carrier` | `string` | Carrier. The proto gives no further description. |
| `claim_reason` | `string` | The claim's own reason, as the row states it. |
| `claimed_amount` | `optional` `double` | The amount claimed, read from amount_from; unset with the reason in amount_not_measured when the row states none — never 0. |
| `amount_from` | `string` | Amount from. The proto gives no further description. |
| `amount_not_measured` | `string` | Amount not measured. The proto gives no further description. |
| `currency` | `string` | The currency the claims row states; "" when it states none (the amount is then a bare figure, as the board shows it). |
| `window_closes` | `string` | When the window closes (delivery + the window in days): YYYY-MM-DD and unix seconds, the columns it is read from, and the whole days left from as_of (the board's: the run's time, or the data's latest row when the data ends more than a day before the run, as_of_is_data_latest). |
| `window_closes_unix` | `int64` | Reported with `window_closes`. When the window closes (delivery + the window in days): YYYY-MM-DD and unix seconds, the columns it is read from, and the whole days left from as_of (the board's: the run's time, or the data's latest row when the data ends more than a day before the run, as_of_is_data_latest). |
| `window_from` | `string` | Reported with `window_closes`. When the window closes (delivery + the window in days): YYYY-MM-DD and unix seconds, the columns it is read from, and the whole days left from as_of (the board's: the run's time, or the data's latest row when the data ends more than a day before the run, as_of_is_data_latest). |
| `days_left` | `int32` | Days left. The proto gives no further description. |
| `as_of` | `string` | As of. The proto gives no further description. |
| `as_of_is_data_latest` | `bool` | As of is data latest. The proto gives no further description. |
| `evidence_missing` | `repeated` `string` | The evidence kinds other claims carry that this one lacks — only when the evidence table was read whole; otherwise evidence_not_measured says why. |
| `evidence_not_measured` | `string` | Reported with `evidence_missing`. The evidence kinds other claims carry that this one lacks — only when the evidence table was read whole; otherwise evidence_not_measured says why. |
| `cited_rows` | `repeated` `string` | The rows the figures were read from, "<table>:<claim>". |

### FulfilmentCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `order_number` | `string` | Order number. |
| `current_status` | `string` | Status. |
| `estimated_delivery` | `string` | Estimated delivery. |
| `issue` | `string` | Issue. |
| `shipment_id` | `string` | Shipment id. The proto gives no further description. |
| `carrier` | `string` | Carrier. The proto gives no further description. |
| `destination` | `string` | Destination. The proto gives no further description. |
| `promised_at` | `string` | The promised delivery (RFC 3339, UTC) and the column it is read from. |
| `promise_from` | `string` | Promise from. The proto gives no further description. |
| `hours_past_promise` | `double` | Hours past the promise at as_of (the board's, as on ClaimsCard). |
| `as_of` | `string` | As of. The proto gives no further description. |
| `as_of_is_data_latest` | `bool` | As of is data latest. The proto gives no further description. |
| `value` | `optional` `double` | The shipment's value: its own cargo value, else its order's total, read from value_from; unset with value_not_measured — never 0. |
| `value_from` | `string` | Reported with `value`. The shipment's value: its own cargo value, else its order's total, read from value_from; unset with value_not_measured — never 0. |
| `value_not_measured` | `string` | Reported with `value`. The shipment's value: its own cargo value, else its order's total, read from value_from; unset with value_not_measured — never 0. |
| `table` | `string` | The tracking table read, and whether it was read only in part. |
| `sampled` | `bool` | Sampled. The proto gives no further description. |
| `cited_rows` | `repeated` `string` | The rows the figures were read from, "<table>:<shipment>". |
| `arrival` | **`ShipmentArrival`** | For a late-arrival card: the prediction that raised the card. |

### ReverseLogisticsCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `return_id` | `string` | Return id. |
| `item_condition` | `string` | Condition. |
| `refund_status` | `string` | Refund status. |
| `reasoning` | `string` | Reasoning. |

### ReactiveLogisticsCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `incident_id` | `string` | Incident id. |
| `disruption_type` | `string` | Disruption type. |
| `impacted_orders` | `string` | Impacted orders. |
| `resolution_plan` | `string` | Resolution plan. |
| `timeline` | `repeated` **`DisruptionStep`** | Event observed, re-plan 1, outcome recorded, approved, event, re-plan 2 and so on, in order, so the Disruptions play shows what was done and who approved it. |
| `revision_ids` | `repeated` `string` | The revision chain the timeline walks, root first (the operator's own revision ids). |

### EmissionsCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `scope` | `string` | What was measured, for example lanes and distance. |
| `total_co2e_kg` | `double` | Daily freight CO2e. |
| `annual_co2e_tonnes` | `double` | Annualised, on a working-day basis. |
| `highest_lane` | `string` | Worst-emitting lane. |
| `reduction_pct` | `double` | Achievable reduction. |
| `reduction_co2e_kg` | `double` | Daily CO2e abated. |
| `recommendation` | `string` | The abatement play. |
| `methodology` | `string` | Factor and basis, for the audit trail. |

### ColdChainCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `asset_id` | `string` | Refrigerated asset. |
| `breach_status` | `string` | Breach status. |
| `product_at_risk` | `string` | Load exposed. |
| `value_at_risk` | `double` | Value of the load exposed. |
| `excursion_detail` | `string` | Sensor reading or breach detail. |
| `corrective_action` | `string` | The dispatcher play. |
| `value_at_risk_amount` | `optional` `double` | This is its replacement, with presence: the load's stated value × the share of the asset's probes that recorded a reading out of band, ONLY where a row states the value with an ISO 4217 currency. |
| `value_at_risk_currency` | `string` | Reported with `value_at_risk_amount`. This is its replacement, with presence: the load's stated value × the share of the asset's probes that recorded a reading out of band, ONLY where a row states the value with an ISO 4217 currency. |
| `value_at_risk_basis` | `string` | How the amount was computed ("2 of 4 probes … × 50000 USD"). |
| `value_at_risk_not_measured` | `string` | AbsentFigure.reason vocabulary when the amount is unset. |
| `minutes_to_limit` | `optional` `double` | Minutes of out-of-band allowance left AS OF as_of: the allowance the rows state (max_excursion_minutes) minus the out-of-band minutes counted so far. |
| `as_of` | `string` | The last reading's observed_at, as written: the instant minutes_to_limit is true at. |
| `excursion_ongoing` | `bool` | The asset's last reading is out of band (the clock is still running). |
| `time_to_limit_not_measured` | `string` | AbsentFigure.reason vocabulary when minutes_to_limit is unset. |
| `options` | `repeated` **`ColdChainOption`** | Re-route, re-ice, claim the carrier: each with whether the rows support it and why. |

### MaintenanceCard

A channel's measured trend against a limit the feed itself states. There is no probability on this card.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `equipment_id` | `string` | Equipment. |
| `failure_probability` | `double` | Not set. Do not display it. |
| `predicted_failure` | `string` | The failure mode. |
| `recommended_action` | `string` | The intervention. |
| `downtime_impact` | `string` | Throughput or SLA at risk. |
| `reading` | **`MaintenanceReading`** | The reading that raised the card, against the number its feed states. |

### CustomsClearanceCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `entry_number` | `string` | Customs entry reference. |
| `shipment_id` | `string` | Shipment. |
| `port_of_entry` | `string` | Port of entry. |
| `clearance_status` | `string` | Status. |
| `hold_reason` | `string` | Hold reason. |
| `missing_documents` | `repeated string` | Missing documents. |
| `days_held` | `int32` | Days held. |
| `demurrage_exposure` | `double` | Demurrage exposure. |
| `recommended_action` | `string` | Recommended action. |

### ImporterOfRecordCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `shipment_id` | `string` | Shipment. |
| `country_of_import` | `string` | Country. |
| `declared_ior` | `string` | Declared importer of record. Empty when nobody is named. |
| `compliance_gap` | `string` | What is missing or wrong. |
| `duty_liability` | `double` | Duty and tax with no accountable party. |
| `hts_code` | `string` | HTS code. |
| `recommended_action` | `string` | Recommended action. |

### FreightForwardingCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `lane` | `string` | Lane. |
| `mode` | `string` | Mode, for example `OCEAN_LCL`. |
| `bookings` | `int32` | Separate bookings on the lane in the window. |
| `average_utilization_pct` | `double` | Average utilisation. |
| `current_spend` | `double` | Spend across those bookings. |
| `consolidation_saving` | `double` | Recoverable by consolidating. |
| `recommended_action` | `string` | Recommended action. |

### CrossBorderTruckingCard

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Id. |
| `title` | `string` | Title. |
| `crossing` | `string` | Crossing. |
| `carrier` | `string` | Carrier. |
| `border_dwell_hours` | `double` | Dwell at the border. |
| `scheduled_transit_hours` | `double` | Scheduled transit. |
| `actual_transit_hours` | `double` | Actual transit. |
| `loads_affected` | `int32` | Loads affected. |
| `detention_cost` | `double` | Detention accrued. |
| `root_cause` | `string` | Root cause. |
| `recommended_action` | `string` | Recommended action. |

## Enums

### DeciderAttribution

| Value | Meaning |
| --- | --- |
| `DECIDER_ATTRIBUTION_UNSPECIFIED` | Never written by `ExecuteAction`. On a stored entry it means the entry did not come from the decision path. |
| `DECIDER_ATTRIBUTION_VERIFIED_SUBJECT` | The session verified and named its subject. The only value an approval can carry. |
| `DECIDER_ATTRIBUTION_NO_SUBJECT_IN_TOKEN` | The session verified but carried no subject. Sign in again. |
| `DECIDER_ATTRIBUTION_NO_VERIFIED_IDENTITY` | No verified identity was attached to the call. |

### HypothesisScenarioState

| Value | Meaning |
| --- | --- |
| `HYPOTHESIS_SCENARIO_STATE_UNSPECIFIED` | No census covers this scenario: unknown. Neither a failure nor a success. |
| `HYPOTHESIS_SCENARIO_STATE_SIMULATED` | Dispatched, and a simulation was produced. |
| `HYPOTHESIS_SCENARIO_STATE_FAILED` | Dispatched, and no simulation was produced. |
| `HYPOTHESIS_SCENARIO_STATE_CAPPED` | Proposed but not dispatched, because the run ran out of time. |
| `HYPOTHESIS_SCENARIO_STATE_NOT_IN_RUN` | Not proposed by that run at all: the scenario is newer than the census. |

### DispositionTriage

| Value | Meaning |
| --- | --- |
| `DISPOSITION_TRIAGE_UNSPECIFIED` | Not set. |
| `DISPOSITION_TRIAGE_RESTOCK` | Restock. |
| `DISPOSITION_TRIAGE_REFURBISH` | Refurbish. |
| `DISPOSITION_TRIAGE_RECYCLE` | Recycle. |
| `DISPOSITION_TRIAGE_LANDFILL` | Landfill. |

## FraudLeakageService

Full name `semantics.v1.FraudLeakageService`. Both RPCs need the writer or admin role: they read
the instance's evidence connections and, when asked, spend model time on them.

The cards are evidence documents of kind `CLAIMS_LEAKAGE` and `FRAUD_INDICATOR_REVIEW`. They are
the same cards **GetActionQueue** returns, and they are approved or rejected there
through **ExecuteAction**. These RPCs only scope, order and, when asked, draft.

A `FRAUD_INDICATOR_REVIEW` card is never approved. **ExecuteAction**
takes `user_approval: "dismiss"` (a `reason` is required; `"reject"` is read the
same way) or `"escalate"` (opens an investigation case for the Claims or SIU
reviewer; the response's `transaction_id` is the case reference, `case-<decision
id>`). Both are recorded on the card's decision trail and in the decision log; the
card's status becomes `Dismissed` or `Escalated`, and `GetActionQueue` with that
status lists them. Neither sends, charges or holds anything. `"approve"` on such a
card is refused with `FAILED_PRECONDITION`, and `"dismiss"` or `"escalate"` on any
other card with `INVALID_ARGUMENT`.

A draft is checked by the server before it is returned. Nothing a draft says files, sends, pays, holds
or changes anything.

### ReviewClaimsLeakage

```proto
rpc ReviewClaimsLeakage(ReviewClaimsLeakageRequest) returns (ReviewClaimsLeakageResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.

#### Request: ReviewClaimsLeakageRequest

| Field | Type | Description |
| --- | --- | --- |
| `as_of_unix` | `int64` | The date deadlines are measured from. 0 means now. |
| `horizon_days` | `int32` | Keep events due within this many days, plus those past due. 0 keeps every event. |
| `run_agent` | `bool` | Ask the `claims_leakage` agent to draft the next step for each card. |

#### Response: ReviewClaimsLeakageResponse

| Field | Type | Description |
| --- | --- | --- |
| `cards` | `repeated ActionCard` | Earliest deadline first, then the largest amount at stake. |
| `amount_at_stake` | `optional double` | Sum of the cards that state an amount. Unset when none does. |
| `cards_without_amount` | `int32` | Cards whose records state no amount. |
| `as_of_unix` | `int64` | The date used. |
| `review` | `AgentReview` | The checked draft, or why there is none. |

### ReviewFraudIndicators

```proto
rpc ReviewFraudIndicators(ReviewFraudIndicatorsRequest) returns (ReviewFraudIndicatorsResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `INVALID_ARGUMENT` for a `min_band` other than `low`, `medium` or `high`.

#### Request: ReviewFraudIndicatorsRequest

| Field | Type | Description |
| --- | --- | --- |
| `min_band` | `string` | `low`, `medium` or `high`. Empty means `low`. |
| `run_agent` | `bool` | Ask the `fraud_detection` agent to draft the next check for each card. |

#### Response: ReviewFraudIndicatorsResponse

| Field | Type | Description |
| --- | --- | --- |
| `cards` | `repeated ActionCard` | Highest band first, then the largest amount on the flagged records. |
| `review` | `AgentReview` | The checked draft, or why there is none. |

#### AgentReview

| Field | Type | Description |
| --- | --- | --- |
| `status` | `string` | `not_requested`, `no_cards`, `drafted` or `unavailable`. |
| `detail` | `string` | Why, when `unavailable`. |
| `recommended_actions` | `repeated ReviewAction` | Steps that passed the server's checks. |
| `summary` | `string` | The agent's short summary for the reviewer. |
| `authored_by` | `string` | `claims_leakage` or `fraud_detection`. |
| `judgements` | `JudgementSet` | The judge's verdicts on the drafted steps. |
| `actions_refused` | `int32` | Steps the server dropped. |

#### ReviewAction

| Field | Type | Description |
| --- | --- | --- |
| `card_id` | `string` | The card the step is about. |
| `action` | `string` | From the agent's allowlist. |
| `title`, `next_step` | `string` | The drafted wording. |
| `approver_role` | `string` | The role that decides. Always set. |
| `evidence_refs` | `repeated string` | Citation ids on that card. |
| `amount_at_stake` | `optional double` | Copied from the card. |
| `handoff_card_id` | `string` | Leakage only: the recovery card that drafts the claim. |
| `likelihood_band` | `string` | Indicators only: copied from the card. |
| `judgement` | `Judgement` | The judge's verdict on this step, when judged. |
