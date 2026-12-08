---
type: API Reference
title: "Agent orchestrator"
description: "RalphOrchestratorService runs one of FACE's agents as a loop on the sovereign model plane and streams each step; the tool gate, the agents served and the message types."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 25
resource: "https://docs.runink.org/face/docs/developer-guide/api/orchestrator/"
---

# Agent orchestrator

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

`RalphOrchestratorService` runs one of FACE's agents as a agent loop on the sovereign model plane and streams every step to the caller. The final
answer carries the platform's judgement on each action the agent proposed. The FACE app does
not call this service; it is there for integrations that want to drive an agent directly.

## Summary

| Service | RPC | Kind | Purpose |
| --- | --- | --- | --- |
| RalphOrchestratorService | **ExecuteLoop** | Server streaming | Run an agent loop and stream its steps and final answer |

## RalphOrchestratorService

Full name `semantics.v1.RalphOrchestratorService`.

### ExecuteLoop

```proto
rpc ExecuteLoop(ExecuteLoopRequest) returns (stream ExecuteLoopResponse);
```

- **Kind:** Server streaming. Available over native gRPC and gRPC-web.
- **Auth:** Bearer session. Which tools the agent may use depends on the caller's role. See **Tool gate**.
- **Errors:** `FAILED_PRECONDITION` if `agent_id` names an agent that this build does not serve through the loop. The stream also ends with an error, without a gRPC status code of its own (clients see `UNKNOWN`), in these cases:
  - `user_command` trips the prompt-injection check;
  - the command violates the agent's guardrail rules;
  - no template exists for `agent_id`;
  - a resumed thread cannot be loaded;
  - the model plane fails mid-run. A `LOOP_STATUS_FAILED` message is sent first.

The server builds the opening prompt from `context_payload` and `user_command`, then runs up to
`max_iterations` model turns. Each turn streams one or more messages:

1. `LOOP_STATUS_WORKING`: the model is producing a thought. `current_thought` is set.
2. `LOOP_STATUS_EXECUTING`: the agent chose a tool. `action_attempted` is set.
3. `LOOP_STATUS_OBSERVING`: the tool answered. `observation_result` carries its output.

The stream ends with exactly one terminal message:

| Status | Meaning |
| --- | --- |
| `LOOP_STATUS_DONE` | The agent produced a final answer. `final_result_json` holds it, and `judgements` holds the verdicts on its proposed actions when judgement is enabled. |
| `LOOP_STATUS_MAX_REACHED` | The loop used `max_iterations` turns without finishing. |
| `LOOP_STATUS_FAILED` | The run could not continue, for example because the model plane was unreachable. `current_thought` says what happened. The RPC then returns an error. |

A final answer may be revised; a revised answer has a higher **`Judgement.round`**.

**Resuming.** When `thread_id` is set, the run is recorded under that id and can be resumed:
calling `ExecuteLoop` again with the same `thread_id` continues from the recorded steps. If that
thread had already reached a final answer, the stream returns a single `LOOP_STATUS_DONE`
message with the recorded answer, without running the model again. The thread id is also
the id the run carries in the agent-activity plane (`ActivityService` is defined but not served in the current build).

#### Tool gate

The agent chooses tools, but the server checks each tool call against the **caller's** role
before running it:

| Tool | Access tier | Roles allowed |
| --- | --- | --- |
| `read_file` | Read | Reader, Writer, Org admin, Service account |
| `run_sql` | Write | Writer, Org admin |
| `delegate_to_claims` | Invoke | Writer, Org admin |

Service-account sessions count as Readers for tool access. A refused tool call does not fail the
RPC. The refusal comes back to the agent as the tool's observation (an `error` object in
`observation_result`), and the loop continues. The gate authorises the tool, not its arguments.

- `run_sql` runs against the connection named by `parameters["connection_id"]`. It is marked unavailable to the agent when no connection is given. Results returned to the agent are capped at 4 KB. See [SQL](/face/developer-guide/api-sql) for the read-only rules.
- `read_file` is limited to the agent's permitted location. Results are truncated at 2 KB.
- `delegate_to_claims` hands a sub-task to the claims agent.

An unknown tool name returns a "not registered" observation.

#### Request: ExecuteLoopRequest

| Field | Type | Description |
| --- | --- | --- |
| `thread_id` | `string` | Execution thread id. Set it to make the run resumable. Empty generates a one-off run id. |
| `agent_id` | `string` | The agent to run. See **Agents**. |
| `user_command` | `string` | The user's instruction. It is checked for prompt injection and against the agent's guardrail rules before the loop starts. |
| `context_payload` | `string` | Context for the command, such as extracted data. It is placed in the opening message after the prefix `Context:`. |
| `context_images` | `repeated` **`ImagePart`** | Images that belong to `context_payload`, positioned by byte offset into it. The server shifts each offset to account for the `Context:` prefix. |
| `max_iterations` | `int32` | Ceiling on model turns. 0 or negative means 5. |
| `parameters` | `map<string, string>` | Loop parameters. `connection_id` selects the data connection for `run_sql`. |

#### Response: ExecuteLoopResponse

One message per step. Fields that do not apply to a step are empty.

| Field | Type | Description |
| --- | --- | --- |
| `status` | **`LoopStatus`** | State of the loop at this step. |
| `current_thought` | `string` | The agent's reasoning, or on failure a sentence saying what stopped the run. |
| `action_attempted` | `string` | The tool the agent chose, if any. |
| `observation_result` | `string` | The tool's output, or its refusal. |
| `final_result_json` | `string` | The final answer as JSON. Set only when `status` is `LOOP_STATUS_DONE`. |
| `iteration` | `int32` | The turn this message belongs to, from 1. |
| `judgements` | **`runink.ui.judgement.v1.JudgementSet`** | On the `LOOP_STATUS_DONE` message only: the verdict on every action the final answer proposed, accepted and rejected. Unset when judgement is off or the answer proposed no action. |
| `safety_flags` | `repeated` **`PromptSafetyFlag`** | On the DONE response only: every prompt-safety event of this run. |
| `decode_tok_s` | `double` | The rate the run's latest model turn was decoded at, tokens per second, where that figure came from ("engine" usage block \| "router" tier header) and which backend answered (X-Runink-Served-By), as on that turn's GenerateResponse; 0 and empty before a turn reported one. |
| `decode_rate_source` | `string` | Reported with `decode_tok_s`. The rate the run's latest model turn was decoded at, tokens per second, where that figure came from ("engine" usage block \| "router" tier header) and which backend answered (X-Runink-Served-By), as on that turn's GenerateResponse; 0 and empty before a turn reported one. |
| `served_by` | `string` | Served by. The proto gives no further description. |

## Agents

`agent_id` must be one of the agents this build serves through the loop. Every agent runs under
its own guardrail mapping, and an `agent_id` with no mapping is refused.

The agents served are `twins`, `route_twin`, `claims`, `fulfilment`, `hypothesis`, `ai_posture`, `rules_recon`, `predictive_maintenance`, `reverse_logistics`, `compliance`, `finance`, `telemetry`, `documentation`, `voice`, `vision`, `cop`, `self_healing`, `claims_leakage`, `fraud_detection`.

## Messages

### ImagePart

Defined in `face.proto`.

| Field | Type | Description |
| --- | --- | --- |
| `data` | `bytes` | The raw image. Not base64. |
| `mime_type` | `string` | IANA media type, for example `image/jpeg` or `image/png`. Empty means `image/jpeg`. |
| `text_offset` | `uint32` | Byte offset into the accompanying text at which the image sits. 0 means before all the text. Several images may share an offset; they are then shown in field order. An offset past the end of the text is clamped to the end. |

## Enums

### LoopStatus

| Value | Meaning |
| --- | --- |
| `LOOP_STATUS_UNSPECIFIED` | Not set. |
| `LOOP_STATUS_WORKING` | Generating a thought. |
| `LOOP_STATUS_EXECUTING` | Running a tool or action. |
| `LOOP_STATUS_OBSERVING` | Evaluating a tool's observation. |
| `LOOP_STATUS_DONE` | Final result generated. |
| `LOOP_STATUS_FAILED` | Unrecoverable loop error. |
| `LOOP_STATUS_MAX_REACHED` | Stopped at `max_iterations`. |
