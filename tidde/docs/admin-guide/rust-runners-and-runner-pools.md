---
type: Guide
title: "CI runner pools and cloud runners"
description: "The Rust stack behind the GitHub Actions runner pools: how the pool controller decides replica counts, the slot loop, just-in-time runners on cloud platforms, and what is and is not live."
tags: [tidde, admin, administration, runners, ci]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 11
resource: "https://docs.runink.org/tidde/docs/admin-guide/rust-runners-and-runner-pools/"
---

# CI runner pools and cloud runners

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

These are the **CI runners**: the processes that run GitHub Actions jobs. They are not the data-access runners of **Integrations › Runners**, which reach a data source for the console; that page is **Runners**. The CI runner pools are listed on **DevEx › Agent runs › CI runners** (`/api/ci-runners`).

> **Status:** the pieces below are Rust ports of Go programs, checked against the Go output. Several are libraries without their last wiring. Each section says what runs and what does not. Where a Go binary is named as "the live path", it still is (`rust/crates/*/src/lib.rs`).

## The stack

| Piece | Crate | What it does | State |
| --- | --- | --- | --- |
| Pool controller | `tidde-runnerpools` | decides how many runner pods each pool should have and applies it | decision core and controller loop ported; not wired to a cluster or to GitHub yet |
| Slot loop | `runner-pool` (binary `runner-pool-rs`) | starts one runner container or VM per slot on a host | `pools`, `plan`, `s6`, `s6-mint` ported; `run`, `mint` and `vm-base` are not, so the Go `runner-pool` is the live path |
| Dispatcher | `runnerdispatch` (binary `runner-dispatcher`) | launches a just-in-time runner on a cloud platform for each queued job | ported; built, not deployed |
| Pod entrypoint | `runner-entrypoint` | PID 1 of a runner pod, in on-premises or just-in-time mode | ported; the Go binary was deleted |
| Enrolment ticket | `tidde-runnersapi` | encodes and checks the `crt1.` ticket of a data-access runner | ticket ported; the rest of the runner link is not |

## The pool controller

A pool is a set of runner pods that share labels. Each cycle (a "tick") the controller measures, decides and applies.

**Measures.** For every pool: its deployment and pods, the runners GitHub lists for the organisation, which are busy or idle, and the queued jobs. Each queued job is assigned to **one** pool that can run it: the pools whose labels satisfy the job's labels are compared by priority, then by name (`assign_demand`). A job no pool satisfies is counted as unmatched.

**Decides** (`rust/crates/tidde-runnerpools/src/decide.rs`). For each pool the controller writes a decision with its reasons:

- **Demand** is busy runners plus queued jobs for the pool, plus any warm spares. A warm spare is kept for a while after a job for the pool was queued, so the next one starts at once.
- If demand cannot be measured, the controller **holds** the current size and says why.
- The result is raised to the pool's minimum and capped at its maximum and at a global hard maximum.
- A pool can be capped further by **CI admission**, a level that lets production work go first.
- **Headroom:** growth only happens while the cluster has room for another pod. If room cannot be measured the controller does not grow. A reserved pool, a pool at its minimum, and agent-class demand are served first.
- Growth is limited per tick (`max_step_up`) and shrinking per tick (`max_step_down`) and after a cooldown. A pool whose deployment does not exist is reported as "not deployed".

**Applies.** Growth patches the replica count. Shrinking first re-checks with GitHub that each pod it intends to remove is still idle, marks only those with the lowest pod-deletion cost, and only then lowers the replicas, never below the pods it did not mark. A mark whose scale-down did not happen is cleared. It also recycles wedged runner pods and publishes a status record for the console (`controller.rs`).

Pool definitions come from defaults, then an optional ConfigMap in the runner namespace, then environment switches.

**Not wired.** The Kubernetes and GitHub clients, the YAML reader, the leader lease and the interval are not in the crate: the controller runs against two traits and is proven against recorded Go behaviour (1200 decision cases and multi-tick scenarios).

## The slot loop

`runner-pool-rs` is the command line of the host-side runner slots:

```sh
runner-pool-rs pools
runner-pool-rs plan <pool>-<idx>
runner-pool-rs plan -0 <pool>-<idx>
runner-pool-rs s6 <scandir> <bin> <instance>...
runner-pool-rs s6-mint <scandir> <bin> <instance>...
```

- `pools` lists the known pools.
- `plan` prints the exact container command (or, for a public VM slot, the VM command) for one slot, one argument per line, or NUL separated with `-0`.
- `s6` and `s6-mint` write the service directories that keep the slot loop and the registration-token minter running. The minter serves public slots only.
- `run`, `mint` and `vm-base` answer "not ported; the Go runner-pool is the live path" and exit 3 (`rust/crates/runner-pool/src/cli.rs`). No registration token is ever handled by the Rust code.

## Just-in-time runners on cloud platforms

For capacity beyond the fixed pools, a runner can exist only between a queued job and the end of that job. One queued job gets one just-in-time registration and one container that takes the job and exits (`docs/runners/cloud-runners.md`).

Status of this path: **built, not deployed.** No cloud account has been touched and no runner has registered. Anything only a live run can prove is marked unverified in the design.

| Pool label | Platform | How the runner is launched |
| --- | --- | --- |
| `runink-cloudrun` | GCP Cloud Run Jobs | `jobs.run` with per-execution overrides; the JIT config travels as a per-runner Secret Manager secret with a 2-hour life |
| `runink-spcs` | Snowflake Snowpark Container Services | `EXECUTE JOB SERVICE` through the SQL API; the config is a per-runner secret |
| `runink-databricks` | Databricks jobs on a Container Services image | `runs/submit` with a single-node job cluster; the config is a per-runner secret in a dedicated scope |

Each platform is reached over its REST API; there is no cloud SDK. No pool label may equal an on-premises label, and a job that pairs a cloud label with anything else is refused, because the just-in-time runner could never serve it.

### The dispatcher

```sh
runner-dispatcher serve          # POST /webhook (workflow_job), GET /healthz
runner-dispatcher reconcile      # one sweep: launch orphaned queued jobs, drop stale secrets
runner-dispatcher check-config   # validate the config file and exit
```

For a `queued` `workflow_job` event the dispatcher:

1. verifies `X-Hub-Signature-256`, an HMAC over the raw body compared in constant time before the body is parsed (the body is capped at 1 MiB; an unset secret never accepts anything);
2. matches the job's labels to a pool and refuses jobs from public, forked or archived repositories, deciding visibility again from the API at launch time;
3. lists the organisation's runners: a runner named `<label>-<job id>` that already exists is a duplicate, and a pool at its `max_concurrency` is deferred;
4. asks GitHub for a just-in-time configuration for that name, then launches the container;
5. deletes the registration again if the launch fails, so a dead runner does not count against the cap;
6. writes one audit line as JSON.

The **runner name is the idempotency key**, and the cap is read from GitHub's own runner list each time, so the dispatcher keeps no counter that can drift. `reconcile` is the safety net: it launches for queued jobs that have no runner (lost deliveries, deferred jobs, a restart mid-launch) and removes per-runner secrets older than their time to live.

The audit line has no field that could hold a JIT configuration or token, and launcher errors are scrubbed of the JIT value.

### Limits of the cloud runners

- No privileged or nested containers: image builds, service containers and `services:` in a workflow do not work on these runners.
- Cloud Run has no per-job concurrency ceiling across executions, so the dispatcher's own cap is the only one there. Snowflake and Databricks have a platform ceiling under it.
- `maxRetries` is zero on purpose: a retry would reuse a consumed JIT configuration.

## The pod entrypoint

`runner-entrypoint` is the first process in a runner pod, with two modes:

- **Just-in-time mode** is chosen when `ACTIONS_RUNNER_INPUT_JITCONFIG` (or a file named by `RUNNER_JITCONFIG_FILE`) is present, or `RUNNER_MODE=jit`, which makes a missing configuration fatal. It runs `./run.sh --jitconfig <config>` once, forwards SIGTERM, and stops the runner at `RUNNER_TIMEOUT_MINUTES` (zero means none): this is the in-container kill switch, because a job service on some platforms has no timeout of its own. The configuration is removed from the job's environment.
- **On-premises mode** loops: clean the workspace, sweep the tool cache, mint a short-lived token, register, run one job, deregister. `RUNNER_ORG` and a non-empty `RUNNER_LABELS` are required; with no labels it refuses to register. The workspace is cleaned unless `RUNNER_CLEAN_WORKDIR` is exactly `false`.

The GitHub App key stays in the entrypoint process: children get an environment without it (`rust/crates/runner-entrypoint/src/lib.rs`).

## The enrolment ticket

`tidde-runnersapi` writes and reads the ticket that enrols a self-hosted **data-access** runner (**Runners**, "Add a self-hosted runner"). A ticket is `crt1.` followed by the unpadded base64url of a small binary message. It must hold version 1, a 32-byte token, the lowercase SHA-256 of the runner CA, a runner id and name, and an expiry. A ticket the runner would refuse is refused at encoding time. The crate is byte-compatible with the Go encoder. The rest of the runner link (the proof, the exporter binding and the CA pin) is not ported yet.

## Related

- **Runners**: the data-access runner registry.
- **CI workflows** in the Developer Guide: how workflows use these labels.
