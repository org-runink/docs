---
type: Guide
title: "Ralph, the agent loop behind FACE's agents"
description: "Ralph is the server-side loop behind every FACE agent: it reasons, calls the tools it is given and observes the results until it reaches an answer."
tags: [face, admin, administration]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 12
resource: "https://docs.runink.org/face/admin-guide/ralph-agent-loop/"
---

# Ralph — the agent loop behind FACE's agents

## What it is

Ralph is FACE's ReAct agent loop: the server-side orchestrator that takes an agent id and a
user command, then repeats reason → act → observe, calling caller-supplied tools, until it
reaches a final answer. It is exposed as the gRPC method `RalphOrchestratorService/ExecuteLoop`
and is what runs behind every FACE agent (twins, claims, fulfilment, compliance, finance,
telemetry, voice, vision and the rest).

Ralph is not a product you install separately and not a model. It is a component inside the
FACE server process; FACE's generic version of the same loop lives in the shared library
`inference/agent`.

## When you would use it, and when you would not

Use it when an answer needs the agent to *look* — to run a read-only query against your data,
read a permitted file or call another tool before answering — and when you want every step
recorded. The loop is where the plan gate (see `judgement-ladder.md`) judges the actions an
answer proposes.

Do not use it for a single, direct model question: each iteration is a full model call, and on
the CPU inference plane a run takes minutes. Do not expect it to execute writes on your behalf —
it proposes actions; FACE's action-execution path and a person decide.

## Which agents it will run

Ralph only runs an agent id that is mapped to a guardrail ("OpenBias") service. The mapping in
this build is: `twins`, `claims`, `claims_leakage`, `fraud_detection`, `fulfilment`,
`hypothesis`, `ai_posture`, `rules_recon`, `predictive_maintenance`, `reverse_logistics`,
`compliance`, `finance`, `route_twin`, `telemetry`, `documentation`, `voice`, `vision`, `cop`,
`self_healing`, plus any id declared by a rules file. An id with a template but no mapping is
refused — see the error text below.

## Turning it on and off

There is no single on/off switch for Ralph itself: if the FACE server is running, `ExecuteLoop`
is served. What you control are its limits and its surrounding gates. All defaults below are
copied from the source.

| Setting | Where | Default | What it does |
|---|---|---|---|
| `max_iterations` | field on the `ExecuteLoop` request | `5` when absent or `<= 0` | How many reason/act/observe iterations one run may take. |
| `RALPH_RUN_DIR` | env | `./data/ralph-runs` | Directory of the step journal used to resume interrupted runs. |
| `RALPH_READ_ROOT` | env | `.` (the process working directory) | The only root an agent may read files under. A path that escapes it is rejected. |
| `FACE_RALPH_JUDGEMENT` | env | on | The plan gate over proposed actions. Only `off`, `false`, `0`, `no` or `disabled` (any case) turns it off. |
| `FACE_RALPH_JUDGE_MAX_ACTIONS` | env | `3` | Actions judged per answer. Accepted only when `1 <= n <= 20`; any other value is ignored and the default stands. |
| `FACE_RALPH_JUDGE_REVISIONS` | env | `1` | Revision rounds after a dissent. Accepted only when `0 <= n <= 3`. |
| `FACE_FAST_JUDGEMENT` | env | on | The local fast-path judge in front of the model, same off-spellings as above. |
| `FACE_A2A_PEERS` | env | none | Agent-to-agent delegation peers, separated by commas, spaces or newlines. |
| `FACE_OUTPUT_URL_HOSTS` | env | none | Hosts an agent answer may link to. Every other link is removed; images and embedded frames are always removed. |
| `FACE_GUARD_MODEL` | env | none | The model-router token of the guard tier that screens text in the loop (usually `guard`). |
| `FACE_PROMPT_GUARD` | env | on | Controls that guard model. The guardrail rules and output constraints always apply regardless. |
| `REACT_DECODE_TOK_S` | env | NOT DOCUMENTED - needs an owner decision (read by the loop; no default stated in the configuration reference) | Declared decode rate used by the loop's budgeting. |

Two further internal limits are not configurable: the loop nudges a model that answered with
neither an action nor a final answer exactly **once** (`maxSilentTurns = 1`) and then stops the
run.

## What it stores, and where

- **The step journal.** One append-only JSONL file per run under `RALPH_RUN_DIR`
  (`<run-id>.jsonl`). It holds each
  reason→act→observe step, which includes the agent's reasoning and tool observations. Resume is
  keyed on the request's `ThreadId`: **a request without a thread id is not journaled at all**
  and cannot be resumed.
- **Encryption: none. Treat the journal as sensitive.** It is plain JSON lines on the local
  filesystem, not sealed or encrypted, and it holds the agent reasoning and the tool observations
  of every run. Put `RALPH_RUN_DIR` on a volume only the service account can read, confirm its
  permissions after deployment, and do not place it on a host shared with other accounts. If you
  need it retained, encrypt the volume.
- **Recorded voice sources** (when voice input is used) go to `FACE_VOICE_SOURCE_DIR`, default
  `$RALPH_RUN_DIR/voice-sources`.
- **Run traces** are summarised to the process log (`[ralph] run=… agent=… steps=… tokens=…
  latency=…ms`) and folded into the health snapshot the console reads. The summary line carries
  ids and counts, not content.
- Verdicts on proposed actions stay inside FACE and travel on FACE's own responses. Ralph writes
  nothing into another platform's store.

## Failure modes you will actually hit

**An agent id this build will not serve.** `FailedPrecondition`:

```
agent "<id>" has no OpenBias guardrail mapping in this build, so the orchestrator refused to
run it: this is a server-side configuration defect (a template exists for the agent and no
guardrail was declared for it), not a problem with the request. Report the agent id; …
```

This is a packaging defect, not a rejected request. Report the agent id.

**An agent deliberately not served by this entry point.** `FailedPrecondition`:

```
agent "<id>" is not served by the ReAct loop: <reason>
```

The reason is always included.

**A guardrail refusal.** The run is refused with `guardrail violation for agent <id>: <detail>`.

**A guard-model block.** `PermissionDenied` carrying the guard's reason. A guard block is a
block, not an outage: it is never retried, and the run ends as blocked for a person to review.

**Boot-time warnings in the log** you may see and should act on:

```
[ralph] GUARDRAIL MAPPING GAP: agent templates [...] exist in [...] and are in neither
agentToService nor agentTemplatesRefusedByExecuteLoop. ExecuteLoop will REFUSE those ids.
```

```
[ralph] guardrail reconciliation SKIPPED: none of [...] exists from cwd, so no agent template
was inspected.
```

The second is **not** a clean bill of health — nothing was inspected.

**A silent model.** If the model answers with neither an action nor a final answer twice in a
row (one nudge, then the next turn), the run stops rather than looping.

**A corrupt journal.** A malformed journal line fails loudly rather than silently reprocessing or
dropping work; resume reports the error instead of continuing from a partial history.

## What it does NOT do

- It does **not** execute the actions it proposes. Proposed logistics actions are judged and
  then handled by FACE's action path; agent e-mail is always drafted for a person to send,
  whatever the allowlist or decision-authority policy says.
- It does **not** resume a run that had no thread id — such runs are deliberately not journaled.
- It does **not** read files outside `RALPH_READ_ROOT`, and it has no general filesystem or
  network access from inside the loop.
- It does **not** keep your data in its own store; the journal is operational state for resume,
  not a knowledge base.
- It does **not** run an agent id that has no guardrail mapping, even if the template exists.
- It does **not** emit what was said or queried in its summary log line.
- It does **not** embed or vector-index anything: FACE's retrieval is grep over plain text, and
  the embedding environment variables are not read.

<!--
Sources (file:line), all read on 2026-12-13:
- face/grpc/cmd/ralph_server.go:33-52 (what a ralphServer is), :64-72 (NewRalphServer),
  :102-150 (agentGuardrailMapping — the served agent ids), :151-160 (agentJudgeServices),
  :324-353 (boot reconciliation log texts), :355-361 (logRalphTrace line format),
  :364 (ExecuteLoop), :505-537 (refusal error texts), :541-543 (max_iterations default 5),
  :1008 (REACT_DECODE_TOK_S), :1366/:1921/:2223 (PermissionDenied from the guard),
  :1375-1380 (maxSilentTurns = 1), :2242-2257 (one nudge then stop), :2358 (FACE_A2A_PEERS),
  :2848 (RALPH_READ_ROOT)
- face/grpc/cmd/ralph_resume.go:3-14 (resume keyed on ThreadId; corrupt journal fails loudly),
  :29-41 (RALPH_RUN_DIR default ./data/ralph-runs), :44-46 (<run>.jsonl), :63-78 (append)
- face/grpc/cmd/ralph_judgement.go:25-66 (what the loop does with a verdict), :86-87 (defaults 3/1),
  :150-170 (ralphJudgeFromEnv and the accepted ranges)
- face/grpc/cmd/ralph_fastjudge.go:18-57 (FACE_FAST_JUDGEMENT, default on), :108-114
- face/grpc/AGENTS.md:14, :117, :162-164 (file map and the four judging switches)
- face/docs/public-site-operations/configuration.md:150-152 (no embedding), :174-176
  (RALPH_RUN_DIR, FACE_VOICE_SOURCE_DIR, RALPH_READ_ROOT), :221-230 (the judging and guard switches,
  FACE_A2A_PEERS, FACE_OUTPUT_URL_HOSTS, FACE_AGENT_EMAIL_ALLOWLIST)
- inference/CLAUDE.md:91 (agent/ is the generic loop "from FACE's ralph")
- inference/agent/loop.go:4 (points at grpc/cmd/ralph_server.go runReActLoop)
Not verified: that any particular instance is running this build — nothing here was executed.
-->
