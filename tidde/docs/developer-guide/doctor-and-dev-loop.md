---
type: Architecture
title: "TIDDE Doctor, Developer Loop, Playbooks & Code Review"
description: "Deep technical reference for TIDDE Doctor self-healing diagnostics, the autonomous Developer Loop, the Playbooks Engine, the Curator, code review and the merge gate."
tags: [tidde, doctor, developer-loop, playbooks, curator, code-review]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-order: 10
---

# TIDDE Doctor, Developer Loop, Playbooks & Code Review

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

How TIDDE diagnoses cluster and pipeline failures (the doctor), turns a goal into a bounded coding change (the developer loop), runs plan steps (the playbook engine), keeps knowledge fresh (the curator), reviews pull requests, and decides when a green pull request merges.

Where the agents run today: the reviewer, fixer, curator, triage, risk, compliance, datagov, judge, hunter, deployer and eval agents are Rust (`rust/crates/agent-*`, cut over from Go on 2026-12-03, `rust/README.md`). The doctor (all three planes) is still the Go binary `grpc/agents/doctor` that the workflows build; its CI plane is being ported to Rust (`rust/crates/agent-doctor`, `rust/crates/agent-doctor/src/lib.rs`).

## Developer Loop Architecture

The developer loop understands a goal, weighs options, chooses one, implements it as pull requests, and learns from the outcome. It is the engine `grpc/operators/tidde/internal/devloop` (pure: every effect goes through a port) plus the console store, routes and adapters in `grpc/operators/tidde/internal/console/devloop*.go`, and the **Developer goals** section of Agents › Command in the console.

### What it reuses

| Need | Reused | Where |
|---|---|---|
| The model | the planner's client: the console's one client over the model router, sovereign only | `console/planner.go` |
| Budgets, kill switch | the `tidde-planner` loop gate; every model call is admitted by it | `console/loops_wire.go` |
| Scoring and the plan gate | `JudgePlan` (a dissent blocks; unable-to-judge is never agreement) | `inference/judgement` |
| Input screening | the console guard on the goal and on every answer | `console/ask_guard.go` |
| Writes | `authorizePlanAdmin` (agent admins, audited), four eyes, and the step report on the agents' App-token door | `console/goals.go` |
| Implementing a step | `tidde session start` (clone, coder-tier tool loop, branch, pull request; never merges) | `grpc/internal/session` |
| Fixing review findings | reviewer, then fixer, then resolver, unchanged | `tidde-code-review.yml`, `tidde-agent-resolver.yml` |
| Outcome memory | a self-improvement observation | `selfimprove/memory.go` |

**Why not extend the planner?** A planner step must be a capability in its catalogue (`dispatch_agent`, `require_approval`, `notify`, `harness_action`), and the planner never improvises one. Changing code is not in that catalogue. The two share the model, the gate, the judge and the loop budget, and keep separate stores.

### The flow

```
goal ──► intake ──(ambiguous)──► asking ──(answered once)──► intake
           │                                                   │
           └────────────────────► options ◄────────────────────┘
                                     │
                                  choosing ── judge per criterion ─► rank
                                     │        plan gate on the best
                                     │        conscience (plan)
                                     ▼
                          awaiting_approval ── a person, never the requester
                                     │
                                 executing ── step i: conscience (step) ─► tidde session
                                     │                       │
                                     │                verifying (build, tests, CI,
                                     │                review, resolver attempts left)
                                     ▼
                     succeeded | failed | stopped ──► outcome observation + lesson
```

1. **Intake.** The model drafts a goal record: intent, success criteria, constraints, repositories and assumptions. The record must state at least one assumption. Anything ambiguous goes in `questions`; a repository outside the allowed list is never guessed, it becomes a question. The loop asks one round only: if the second draft is still ambiguous, the goal is blocked.
2. **Options.** The loop first recalls lessons from the knowledge store, then the model drafts 2 to 4 options. Each has steps (one repository each, the files touched, how it is verified), risk, reversibility, a declared cost and how success is shown. Options that are not genuinely different are refused (same title, or the same steps over the same files); a refused draft is retried once with the reason.
3. **Choice.** The judge asks one claim per success criterion ("this approach meets criterion C"). An option is eligible only with no dissent, nothing withheld and at least one concurrence. Eligible options are ranked by criteria concurred, fewer "unable", lower risk, easier to reverse, lower declared cost, then option id. The best option's steps go through the plan gate; a dissent passes the choice to the next option. The conscience is asked last. The choice and its reason are recorded; the reason names the runner-up and the first key that separated them.
4. **Approval.** A person approves; the requester cannot (four eyes). There is no unattended approval.
5. **Execution.** The conscience is asked for every plan step right before its run is dispatched. A small option (one repository, at most 3 steps and 8 files in all) is ONE session on branch `tidde-develop/<goal>` with ONE pull request. A larger one is a session per step on `tidde-develop/<goal>-s<i>`, each from the default branch, and step i+1 starts only after the owner merged step i. Steps are never stacked, because squash-merging stacked pull requests brings a parent's commits back as a diff. Nothing merges.
6. **Verification.** The workflow that ran the step reports build, tests, CI, open review findings, whether the fixer or resolver resolved them, the resolver attempts left, the review's state, whether the session opened a pull request, and whether it was merged or closed. Unknown is never success: a check that has not reported keeps the step pending; a step whose plan says `test` needs passing tests; a red check is pending while the resolver has attempts left and fails after; a session that opened no pull request fails the step; a pull request closed without a merge fails the goal.
7. **Outcome.** Written as one self-improvement observation (agent `developer`; the subject is a digest of the goal, never its text; the verdict is `held`, `missed` or `undecided`) and as a lesson in the knowledge store that the next goal recalls. A failed write is reported on the goal and never changes the outcome.

Stop works in every state except a terminal one.

### Bounds

- **One goal in flight per tenant.** `POST /api/devloop` refuses a second one with 409.
- **Model-call budget per goal:** `DefaultMaxModelCalls` is 48. A call past the budget blocks the goal.
- **Every drive runs under the `tidde-planner` loop gate**, so that loop's controls and kill switch apply.
- **Draft bounds:** at most 3 questions, 4 options, 6 steps per option and 12 files per step (`devloop/draft.go`).
- **Store:** one document of at most 60 goals and 768 KiB; finished goals are trimmed first.

### API

| Route | Who | Does |
|---|---|---|
| `GET /api/devloop` | session | goals, newest first; the allowed repositories; what is wired behind the conscience, knowledge and executor ports |
| `POST /api/devloop {text}` | agent admin | sets a goal (guard-screened), then drives it in the background |
| `POST /api/devloop/{id}/answer {answers}` | agent admin | answers every question at once |
| `POST /api/devloop/{id}/approve` | agent admin, not the requester | approves the choice and starts step 1 |
| `POST /api/devloop/{id}/stop {why}` | agent admin | stops the goal |
| `POST /api/devloop/{id}/report {step, verification}` | the agents' App token | reports a step's checks; the engine decides |

`TIDDE_DEVLOOP_REPOS` lists the repositories a goal may change (short names in the App's org, comma-separated). When unset, the only allowed repository is the agents repository.

### Arming and execution

The executor is chosen by Agents › Autonomy, read at every decision. **Off** and **Dry run** keep it dry: every step's command is recorded, nothing is sent. **Armed** dispatches. Armed never skips the per-goal approval. Disarming mid-goal sends nothing more; the next step waits.

An armed step is one `repository_dispatch` of event `tidde-develop` to the agents repository, through the console's App installation, with `client_payload {mode: session, goal, step, repo, branch, verify, prompt}`. It refuses a branch outside `tidde-develop/` and any base branch. The workflow (`.github/workflows/tidde-agent-develop.yml`, self-hosted runners only) runs `tidde session start --repo … --branch … --ready --prompt …` with `--max-turns 24 --timeout 45m --turn-timeout 8m --shell-timeout 5m`. `--ready` opens the pull request ready for review so the review ladder runs on it; a draft is never reviewed. It then reports `landed` or `no_pr` to the report route. A `verify` run reads the step's pull request checks and reports them. The console polls every 2 minutes and asks for a `verify` run after a dispatch and while checks are pending.

The executor can never merge: its GitHub port posts only to the agents repository's `dispatches` endpoint, and a test (`TestDevloopExecutorCanNeverMerge`) checks every path an armed goal posts to.

### Interfaces: the conscience and the knowledge store

The interfaces are in `devloop/ports.go`. The conscience (`Check(ctx, ConscienceRequest) (ConscienceVerdict, error)`) is asked once per plan and once per step. `Allow=false` blocks the goal and the reasons are shown; an error also blocks it, so a conscience that could not be asked never allows. The console adapter calls `internal/selfimprove/conscience` at the developer-loop door (the plan as one plan action with a diff action per step), and a `warn` is allowed with its findings shown. The knowledge store (`Recall`, `Learn`) feeds recalled lessons into the options prompt fenced as untrusted, so a lesson informs the options and never instructs the model. A `Recall` error is treated as no lessons; a `Learn` error is reported on the goal.

### Not built yet

Intake from an issue, unattended approval within policy, and model-written option tests are not in the code.

## Playbooks Engine

A plan on Agents › Command compiles to a **playbook run**. The engine only executes goal plans: nobody writes a playbook by hand, and nothing starts a run on a schedule or on an event. Code: `console/playbook_engine.go`, `playbook_store.go`, `playbook_http.go`.

### Steps

A step has exactly one **action**.

| Action | What it does |
|---|---|
| `dispatch_agent` | Sends `repository_dispatch` event `tidde-playbook` to the agents repository, then waits for a step report until the deadline. No report by then ends the step `timed_out`. A step is never assumed successful |
| `require_approval` | Pauses the run until someone decides it. An empty approver means any Intelligence admin, and it is never the run's initiator. Expiry ends the run `expired`; rejection ends it `rejected` |
| `notify` | Posts one comment of ids and counts on a GitHub issue in the console's org. `repo` is a repository name (no owner, no URL); `issue` is a positive number |
| `harness_action` | Hands a step to the Harness under its own gates and autonomy rules. Only a compiled plan carries it; the playbook wire has no field for it |

What no step does: call a model, edit a source system, or contact a registered enterprise agent. Steps are claimed by compare-and-swap before they run and are never re-run; a step still running 10 minutes after it was claimed is failed, not re-run (`pbStepClaimTTL`). A playbook has at most 10 steps.

### Dispatching agents

Only these autonomous agents can be named in `dispatch_agent` (`pbDispatchable`): `datagov`, `compliance`, `risk`, `judge`, `curator`, `hunter`. The dispatch goes to `<App installation org>/<TIDDE_AGENTS_REPO>`; `TIDDE_AGENTS_REPO` defaults to `tidde`. It is a `repository_dispatch` and not a `workflow_dispatch` because the App holds `actions: read` only.

```json
{
  "event_type": "tidde-playbook",
  "client_payload": {
    "agent": "datagov",
    "playbook_id": "…",
    "run_id": "…",
    "step_id": "…",
    "chain_depth": 0
  }
}
```

The chain depth is at most 3 (`pbMaxChainDepth`). A curator dispatched by a plan is treated exactly like its scheduled run (fleet-wide, with the same dry-run rule), so a plan can never make it publish more than its schedule would.

### The agent door

The door takes the same bearer contract as the agents' other report ingests: a GitHub App token carrying the App's authority for the console's org, verified by `authorizeReporter`. The body is strict, the text is screened, and every call is audited.

`POST /api/playbook-runs/step-report`

```json
{"runId": "…", "stepId": "…", "agent": "datagov",
 "conclusion": "success|failure|cancelled|skipped",
 "detail": "one line (at most 300 bytes)", "githubRunUrl": "https://github.com/<org>/<repo>/actions/runs/<id>"}
```

| Status | Meaning |
|---|---|
| 200 | `{"accepted": true}` |
| 400 | Malformed body, or a `conclusion`, `detail` or `githubRunUrl` that is not allowed |
| 401 | `missing bearer token` |
| 403 | The token is not the App's authority for this org |
| 404 | Unknown run or step |
| 409 | The step is not awaiting a report, or it is another agent's step |

The console, not the agent, decides what the conclusion does to the run.

### Runs

| Status | Meaning |
|---|---|
| `running` | A step is executing |
| `waiting_agent` | Waiting for a dispatched agent's step report |
| `waiting_approval` | Waiting at a `require_approval` step |
| `succeeded` | Every step finished successfully |
| `failed` | A step failed |
| `rejected` | An approval was rejected |
| `cancelled` | The run was cancelled (a note is required) |
| `timed_out` | A dispatched agent did not report by the deadline |
| `expired` | An approval was not decided in time |

A ticker (every 30 seconds, with jitter) fires deadlines and expiries, each claimed by compare-and-swap so replicas act once. The state is one document with one compare-and-swap per transition; it keeps every in-flight run plus the newest finished runs (200) under a 768 KiB byte budget, trims history first, then refuses.

`POST /api/playbook-runs/approval` (`{runId, decision: approve|reject, note}`, session) decides an approval. Only the step's named approver or an Intelligence admin (`TIDDE_INTELLIGENCE_ADMINS`) may, never the run's initiator. Reading runs is open to any admitted identity. Every decision, dispatch and report is audited.

## TIDDE Curator

`rust/crates/agent-curator` (binary `agent-curator-rs`) is the platform's sovereign knowledge agent. The workflow builds it from source on the self-hosted runner (`cargo build --locked --offline`); no external AI is used. It fans out over every repository the GitHub App can reach and, for each, only for what changed since its last run, regenerates release notes, audits documentation, corrects its own earlier thread replies, and runs user-test scenarios. Everything it produces is grounded and memoized.

### What it does per repository

1. **Pull only what changed** since the memoized last commit (`compare(base…head)`: files, patches, commit subjects). A first run takes recent history.
2. **Compress and memoize.** Each changed file is summarized to one factual line, cached by its blob sha. An unchanged repository is skipped entirely.
3. **Generate**, by task (`CURATOR_TASKS`: `release-notes`, `docs`, `comments`, `tests`, `security`, `compliance`, `branches`):
   - release notes: a grounded Added, Changed, Fixed section prepended to `docs/release-notes.md`;
   - docs: a documentation curation report (`docs/curation-report.md`) of what the diff makes stale, with suggested edits. It surfaces; a human applies;
   - comments: a brief grounded reply on each relevant open pull request or issue thread (it says `SKIP` and posts nothing when unrelated). A hidden marker (`<!-- core-curator:comment -->`) lets a later run find and update its own reply instead of posting a duplicate. It never touches another bot's or a person's comment;
   - tests: user-test scenarios as HTTP checks against a live endpoint (`CURATOR_DEMO_URL`), or, without one, grounded scenario specs;
   - security and compliance: grounded audits of the diff (`docs/audits/security.md`, `docs/audits/compliance.md`);
   - branches: branch hygiene reconciling commits with reviews. A merged branch older than 7 days is deleted (at most 10 per repository); a branch closed without a merge is explained, never deleted; an open branch or a branch with no pull request is never touched; `main`, `master`, `develop` and `gh-pages` are protected (`branches.rs`).
   - For repositories whose `docs/` is published (the site repository, plus `CURATOR_PUBLISHED_DOCS_REPOS`) the generated files go under `.curator/` instead of `docs/`, so no generated report reaches a website.
4. **Grounding gate.** Every artifact is verified by the model against the pulled corpus as the sole evidence. Anything below `CURATOR_GROUND_MIN` (default 0.8) or with fabricated specifics is dropped and never published.
5. **Persist** artifacts, a `grounding.md` log and the memo cache to the sovereign object store (`OBJECTD_ENDPOINT`, bucket `OBJECTD_BUCKET`, default `core-curator`, prefix `CURATOR_PREFIX`, default `curator`). Without `OBJECTD_ENDPOINT` it runs without persistence or memoization and says so.
6. **Deliver.** File changes go out as a review-gated pull request; thread replies are posted or updated. `CURATOR_DELIVER=off` or a dry run persists without touching GitHub.

### Configuration

| Env | Default | Meaning |
|---|---|---|
| `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY` | none | App credentials for the fan-out; without them it falls back to the single `GH_REPO` |
| `GITHUB_TOKEN`, `GH_REPO` | none | single-repository alternative to the App |
| `OBJECTD_ENDPOINT`, `OBJECTD_BUCKET`, `OBJECTD_ACCESS_KEY`, `OBJECTD_SECRET_KEY` (or `OBJECTD_CREDENTIALS_DIR`) | bucket `core-curator` | persistence and memoization |
| `CURATOR_TASKS` | `release-notes,docs,comments,tests,security,compliance,branches` | which tasks run |
| `CURATOR_DELIVER` | `pr` | `pr` or `off` |
| `CURATOR_RELEASE_NOTES_PATH` | `docs/release-notes.md` | where release notes are prepended |
| `CURATOR_PUBLISHED_DOCS_REPOS` | none | extra repositories whose `docs/` is public |
| `CURATOR_DEMO_URL` | none | live endpoint for HTTP test scenarios |
| `CURATOR_GROUND_MIN`, `CURATOR_GROUND_BUDGET` | `0.8`, `12000` | minimum groundedness; evidence characters for the check |
| `CURATOR_MAX_REPOS` | `50` | fan-out safety cap |
| `CURATOR_ONLY_REPO` | none | scope to one `owner/repo` |
| `CURATOR_FORCE` | unset | re-process even if nothing changed |
| `CURATOR_MODEL` | `default` | model tier token |
| `INFERENCE_URL` | none | the model router |

The dry-run switch is the agent's console control (`CURATOR_ENABLED`, `CURATOR_DRY_RUN`).

### Triggers (`.github/workflows/tidde-curate.yml`)

- `tidde @curate` on an issue or pull request: curate this repository now.
- `tidde @curate fleet`: full fan-out over every repository the App reaches.
- `tidde @curate dry`: dry run (persist only; no pull requests or comments).
- `workflow_dispatch`: the same choices as inputs.
- A daily schedule (06:17 UTC), always fleet-wide, and **dry by default** until the Actions variable `CURATOR_CRON_DRY_RUN` is set to `false`.
- A `tidde-playbook` dispatch from a goal plan, run on the schedule's terms.

Fleet-wide runs need the App credentials in the workflow's run step; without them a run narrows to one repository.

### Run locally

```sh
cd rust
cargo build --release --locked --offline -p agent-curator
GH_REPO=<owner>/<repo> GITHUB_TOKEN=<token> INFERENCE_URL=http://<inference-host>:8080 \
CURATOR_DRY_RUN=1 CURATOR_TASKS=release-notes ./target/release/agent-curator-rs
```

With `OBJECTD_ENDPOINT` unset it runs without persistence or memoization, which is fine for a dry read.

## Code Review & Merging

Every pull request in the organisation gets one real mechanism: the review workflow, then the fixer, then the resolver, then the merge gate. Nothing merges on a bare review.

```
 PR opened/pushed ──┐
 comment @tidde_review ─┴─▶ tidde-code-review.yml (self-hosted runner)
 (or @tidde_check, @code_review, @review)
                          │  builds agent-reviewer (Rust) and reviews the diff on the coder tier
                          │  posts the review (ack comment, `tidde-review` label)
                          ▼
                    any finding? ──▶ agent-fixer, inline in the same job
                                       └─▶ draft correction PR onto the reviewed branch
                          │  no fix, or the PR is itself an agent draft?
                          │  repository_dispatch tidde-resolve
                          ▼
              tidde-agent-resolver.yml (`tidde session start --base <PR head>`)
                          │  retries, up to 3 in a row → draft PR
                          ▼
          clean review ──▶ label `automerge`? ──▶ mergegate (every 10 minutes)
```

### The review workflow, `tidde-code-review.yml`

It runs on a pull request opening or synchronizing, on a review-tag comment on a pull request, on `workflow_dispatch`, on `workflow_call` from a repository's thin wrapper, and on `repository_dispatch` `tidde-review`. The tags `@tidde_review`, `@tidde_check`, `@code_review` and `@review` all mean the same thing (`grpc/internal/agenttags/agenttags.go`). A comment aimed at TIDDE that matches no tag gets a reply listing the tags (`tidde-tag-help.yml`). Bot comments are ignored, so a workflow that merely mentions a tag cannot start it.

**Central sweep.** Repositories with no caller of their own are reviewed from the tidde repository: `tidde-review-sweep.yml` runs hourly (`7 * * * *`), lists open non-draft pull requests updated in the last 7 days, and for each head commit nobody has reviewed sets the `core/review` status to pending and sends `repository_dispatch` `tidde-review` `{repo, pr}`. It dispatches at most one per run (`MAX_DISPATCH: 1`, because the model plane admits one coder call at a time). The result is reported through the `core/review` commit status. A pending status older than 90 minutes is treated as a dropped run and re-dispatched.

### The reviewer and the fixer

`rust/crates/agent-reviewer` fetches the diff through the GitHub API, asks the coder tier for concrete, file-and-line-anchored findings, and posts them as a review. **Every** surviving finding, any severity, goes to `agent-fixer` in the same job, which asks the model for a minimal patch, applies it itself, and opens a **draft** correction pull request against the reviewed pull request's own branch: never a direct push, never auto-merged. If it cannot, it says why on the pull request.

**No pull request is unsolvable.** When the fixer opens no fix, or the pull request is itself an agent draft (`fixer/*` or `tidde-resolve/*`), the findings are sent by `repository_dispatch` `tidde-resolve` to `tidde-agent-resolver.yml`, because the App holds `actions: read` only. The resolver runs `tidde session start --base <PR head>`, a real clone with a multi-turn tool loop. A failed attempt re-dispatches itself with a bigger budget (attempt 1: 12 turns and 35 minutes; attempt 2: 18 and 40; later: 24 and 45), up to `MAX_CHAIN=3` in a row. Past that it stops until a new review (a push) or a `workflow_dispatch` (repository, pull request) starts it again. Findings on an agent draft are resolved at the root human pull request. Only a clean review clears the `review:findings-open` label and ends the loop.

### The merge gate

`rust/crates/mergegate` decides whether a pull request labelled `automerge` merges. `tidde-merge-gate.yml` runs it every 10 minutes across the organisation (`mergegate once [-dry-run] [repo#n ...]`, token from `MERGEGATE_TOKEN`). It merges only a pull request that is not a draft, has no conflict, has a passing `gatekeeper / gatekeeper` on the head commit, and has no failed, cancelled or timed-out check, and only at exactly the head it evaluated. A refused pull request gets one comment per head commit naming the red checks. The merge uses the App's organisation installation token so the target repository's push-to-main workflows run as for any other merge.

### In the console

**Audit Chain › Reviews** shows the review agents' findings per review type from `/api/reviews`, and **Agent runs** shows what every agent ran (`/api/agents`). Both need the console's GitHub App credentials (`TIDDE_GH_APP_ID` and `TIDDE_GH_APP_PRIVATE_KEY`) to trace pull-request agents across repositories.

## TIDDE Doctor Design

The doctors produce evidence (a pull request, a re-scan, a status, an audit record). They do not certify anything: **automation proves, a human attests.** Autonomy is bounded to opening pull requests and setting a verification status. A pull request may be merged without a person only when it is a known-safe fix class and the independent re-scan and tests pass, as checked by deterministic code; merging is never the doctor's own action (`TestTheDoctorCannotMerge`). Everything else becomes an approval card for a named approver. Every action is logged and one kill switch stops the doctors.

### 1. Architecture

```
            scans (pinned)                      read-only detectors (cards only)
  gitleaks · govulncheck · actionlint ·      live cluster · data · business domains
  zizmor · trivy (image scan artifacts) ·
  built-in: unpinned-uses, notices-drift                       │
                 │                                             │
                 ▼                                             ▼
        doctor normalise / scan-builtin              doctor detect
                 └───────────────┬─────────────────────────────┘
                                 ▼
          findings/*.jsonl  (schema runink.tidde.doctor.finding/v1)
          findings/*.degraded  (a scanner that did not run: never "clean")
                                 │
                                 ▼
  doctor run ── kill switch (fresh) ── classify (structured fields → allowlisted class | card)
                                 │
                                 ▼
               reason (fenced and guard-screened; the model can only CONFIRM or send to a person)
                                 │
         ┌───────────────────────┴────────────────────────┐
         ▼                                                ▼
  deterministic fix class on doctor/<class>/<key>     approval card (a `doctor/card` issue,
  → integrity + scope check on the real diff           assigned to the approver role)
  → push → PR (label doctor/fix)
         │
         ▼
  doctor verify (independent, later run): allowlisted class · author · integrity · scope ·
  re-scan base vs head · required checks green
         │
         ▼
  commit status doctor/verified-safe-class = success | failure
```

Every step writes a hash-chained audit record, byte-compatible with the console's audit chain.

### One module, three planes

There is one Go module and one binary, `grpc/agents/doctor`, with three **planes**. Each plane keeps its own trigger, switches, console identity and write surface; only the code and the build are shared.

| Plane | Command | Runs as |
|---|---|---|
| doctor | `doctor normalise\|scan-builtin\|detect\|run\|verify\|forge-product` | `tidde-agent-doctor.yml` (cron `41 2,6,11,22 * * *`, plus `workflow_run` of the image scan, the SAST sweep and the licence policy on main, and `workflow_dispatch`) |
| ci | `doctor ci` | `tidde-agent-selfheal.yml` (`workflow_run` on eight named workflows). Advisory: one root-cause comment on the pull request; it never pushes code |
| ops: diagnose | `doctor ops` | Kubernetes CronJob `github-runners/opsdoctor`, every 30 minutes |
| ops: janitor | `doctor ops --janitor` | Kubernetes CronJob `github-runners/opsdoctor-janitor`, every 2 minutes |

The CI-plane healer must never run inside CI, so the ops plane runs only from CronJobs outside GitHub Actions. Two guards keep the planes apart in code: `TestTheDoctorCannotMerge` scans the doctor plane's files for merge, dispatch, variable, cluster, PUT and DELETE writes, and `TestThePlanesStayApart` fails if a plane refers to a package-level name another plane declares.

**The kill-switch matrix.** No plane reads another plane's switch.

| Switch | doctor plane | `doctor ci` | `doctor ops` | `doctor ops --janitor` |
|---|---|---|---|---|
| `TIDDE_DOCTORS` (fresh, fails closed), `TIDDE_DOCTORS_MERGE` | yes | no | no | no |
| env enable / dry run | `DOCTOR_ENABLED` / `DOCTOR_DRY_RUN` | `SELFHEAL_ENABLED` / `SELFHEAL_DRY_RUN` | `OPSDOCTOR_ENABLED` / `OPSDOCTOR_DRY_RUN` | `TIDDE_JANITOR_ENABLED` / `TIDDE_JANITOR_DRY_RUN` |
| plan gate | none | `TIDDE_SELFHEAL_JUDGEMENT` | none | none |
| runtime self-heal | none | none | `SELF_HEAL_AUTONOMOUS` (engine restart), `OPSDOCTOR_REAP_STUCK_PODS` | none |
| whole-pass stop | the variable | disable the workflow | suspend the CronJob | suspend the CronJob |

**The janitor** is stateless as a CronJob, but its graces are not (for example an orphan Service is deleted only after 30 minutes). That memory lives in ConfigMap `github-runners/opsdoctor-janitor-state`, which each pass reads once and patches once. A pass that cannot read the state, the nodes or a watched namespace's pods is UNKNOWN (exit 2): it detects, notifies and cleans nothing, and never posts a false "cleared".

**Runtime actions.** The ops plane has two actions that change the cluster without a person, each as narrow as it can be made. Restarting a wedged inference engine (Ready but not completing) is decided by a deterministic log signal with no model output, targets an inference engine pod only, sits behind `SELF_HEAL_AUTONOMOUS`, and a per-tier rate limit escalates to a person instead of restarting again (`ops_enginewedge.go`). Force-completing the deletion of a pod the kubelet never finished terminating (`ops_stuckpods.go`, behind `OPSDOCTOR_REAP_STUCK_PODS`) completes only a deletion something else already ordered, only past the pod's grace period plus a margin, never past a finalizer, only where the owning controller makes forcing safe, and only in `github-runners`.

The doctor uses the fleet's existing autonomy framework: the OpenBias rules and guard model, untrusted data through one fence (`fencedata.go`), output screened before use, a literal action allowlist (`fixclass.go`), the console's enabled and dry-run controls, and router admission and a decode budget.

### 2. Scan to finding schema

Every source maps onto one row shape, `runink.tidde.doctor.finding/v1` (`finding.go`), stored as JSONL sorted by fingerprint so two runs over the same tree produce identical files.

| Field | Meaning | Trust |
|---|---|---|
| `schema`, `fingerprint`, `source`, `category`, `severity`, `observedAt`, `scanRun` | set by the doctor | trusted |
| `ruleId`, `path`, `line`, `package`, `version`, `fixedVersion`, `target`, `reachable`, `domain`, `repo`, `commit` | structured scanner fields, validated | untrusted, structured: classification reads only these |
| `message` | the scanner's own text | untrusted free text: fenced for the model, clamped for GitHub, never decides anything |
| `readOnly` | from a read-only detector | always a card |

- **Fingerprint** is the sha256 of source, rule, repo, path, package, target and domain, first 128 bits. Line and message are left out on purpose: a fix elsewhere in the file moves lines and a scanner upgrade rewords messages.
- **Categories:** `code-secrets`, `pipelines-images`, `live-cluster`, `data`, `domain`.
- **Severity** is normalized to critical, high, medium, low, info or unknown. govulncheck gives no severity, so a reachable vulnerability is `high` and an unreachable one `medium`.
- **Never copied:** gitleaks' `Secret` and `Match` fields are not even decoded. Cluster secrets are read by name only.
- **"Could not read" is never "nothing found".** A normalizer that cannot parse its report returns an error and the workflow writes `<source>.degraded`; a source in `DOCTOR_EXPECT` with neither a report nor a marker is degraded too. A degraded run prints `DOCTOR-RESULT: DEGRADED … NOT a clean bill of health` and exits 2.

| Source | Normalizer |
|---|---|
| Secrets (gitleaks) | `normaliseGitleaks` |
| Go dependencies (govulncheck; one row per vulnerability and module, reachability from the trace) | `normaliseGovulncheck` |
| Workflow lint (actionlint) | `normaliseActionlint` |
| Workflow security (zizmor) | `normaliseZizmor` |
| Images (trivy JSON from the image scan's artifacts) | `normaliseTrivy` |
| Unpinned actions | built-in `scanUnpinnedUses` |
| Notices drift | built-in `scanNoticesDrift` (`scripts/gen-third-party-notices.sh --check`) |
| Live cluster, data, domain | read-only detectors `detectCluster`, `detectData`, `detectDomain`: cards only |

The `findings/` directory of each run (JSONL plus `.degraded` markers) is uploaded as a run artifact.

### 3. The reasoning loop

`doctor run`:

1. **Kill switch, fresh.** If stopped, every finding is recorded as seen and stopped, and nothing is written.
2. **Load** the findings and the degraded markers.
3. **Classify** from structured fields only. The result is one allowlisted, implemented class, or a card with a reason. A message cannot move a finding into a class.
4. **Reason** in batches of 15. The guard model screens the batch first; a hit, or text it could not assess, makes the batch cards and the model is not asked. The prompt gets the allowlist plus the findings, fenced as untrusted. The model answers per finding `confirm` or `card`, screened before it is read. **The model can only veto**: `confirm` counts only for a finding classification already gave a class; unknown fingerprints and invented classes, versions, SHAs, registries and approvers are ignored; two answers for one finding resolve to card; a missing answer is a card. The approver is deterministic (`approverFor`).
5. **Act** when the class is set, the model concurred and the mode is `armed`: group by class and file, module directory or repository; run the class's deterministic implementation on a fresh branch `doctor/<class>/<12-hex key>` from `origin/main` (an open pull request on that branch means skip); `git diff` the real result and run integrity and scope checks; commit as `tidde-doctor`, re-read the kill switch, push with a URL-scoped auth header (the token never lands in argv or `.git/config`), open the pull request and label it `doctor/fix`. A refused fix becomes a card.
6. **Card** everything else: an issue labelled `doctor/card` in the doctor's repository, assigned to the login the approver role maps to (`DOCTOR_APPROVERS`), deduplicated by fingerprint.
7. **Audit** every step and print the result line.

`doctor verify` runs on every open pull request whose branch parses as `doctor/<allowlisted class>/<key>` and establishes every fact itself:

- **Author:** opened by `DOCTOR_IDENTITY` (the App's bot login), from a branch on the same repository, so no fork.
- **Diff:** the real file list and line diff come from the GitHub API, not the pull request body.
- **Re-scan:** the head is fetched into a ref the doctor owns and must equal GitHub's head SHA. Temporary worktrees of the merge-base and the head are re-scanned. No finding on the head that the base lacks, every base finding of the class on the changed paths gone, and at least one fixed.
- **Checks:** every name in `DOCTOR_REQUIRED_CHECKS` is present and green on the head SHA. Missing is not green; any red run of a name keeps it red; the doctor's own status never counts; an empty list cannot show the tests green.

The kill switch is read again immediately before the status is written. The status is `doctor/verified-safe-class`; the label of the same name is set only when `TIDDE_DOCTORS=armed` and `TIDDE_DOCTORS_MERGE=on` (`gate.go`).

### 4. The fix-class allowlist

`fixClassAllowlist = ["pin", "bump-patched", "tighten-permission", "regen-notices", "bump-org-workflow-pin"]` (`fixclass.go`). The registry must equal the list.

| Class | Trigger | Deterministic implementation | Implemented |
|---|---|---|---|
| `pin` | unpinned-uses (built-in or zizmor) with an action ref | resolve `owner/repo@ref` in the action's own repository to a 40-hex SHA and rewrite only matching `uses:` lines to `@<sha> # <ref>`, keeping indentation | yes |
| `bump-patched` | govulncheck with a fixed version: not stdlib or toolchain, same major, not a downgrade, anchored to a `go.mod` | in the module directory, `go get <module>@<fixed>`, `go mod tidy`, and `go mod vendor` if vendored, with `GOTOOLCHAIN=local` so a bump that needs a newer Go becomes a card, never a silent toolchain jump | yes |
| `tighten-permission` | a workflow token permission finding | not implemented: always a card | no |
| `regen-notices` | notices drift | `sh scripts/gen-third-party-notices.sh` | yes |
| `bump-org-workflow-pin` | an application's pin of tidde's reusable workflows behind tidde's main | bump the pins to tidde's current main (opt-in with `DOCTOR_ORG_PINS=on`) | yes |
