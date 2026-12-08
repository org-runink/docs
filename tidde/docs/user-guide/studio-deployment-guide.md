---
type: Guide
title: "Central verification (core/ci)"
description: "How TIDDE verifies every repository the studio creates, centrally, and reports one commit status, core/ci."
tags: [tidde, user, tidde-studio]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "TIDDE Studio"
x-runink-order: 50
resource: "https://docs.runink.org/tidde/docs/user-guide/forge/deployment-guide/"
---

# Central verification (core/ci)

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Every repository the studio creates is verified **centrally, by Runink TIDDE**, and the verdict is reported as one commit status, **`core/ci`**. This is verification, not a deploy pipeline: a green `core/ci` means TIDDE's verification passed (`.github/workflows/tidde-verify-sweep.yml`, `.github/workflows/tidde-verify.yml`).

## No per-repository CI

Every repository the studio creates (topic `forged`) carries **no CI of its own and no App credentials**. TIDDE verifies it centrally. **Do not add a workflow or a key to a forged repository.** A repository is covered the moment it is tagged `forged`.

## The flow

1. **The sweep finds unverified commits.** A sweep runs hourly, at minute 37 (`cron: "37 * * * *"`, UTC). It lists the org's repositories with `/orgs/{org}/repos`, not search: the search index lags, and a repository forged a minute ago is exactly the one someone is waiting on. It keeps every repository tagged `forged`, and skips archived and disabled ones. For each target it collects the **default-branch head** first, then **each open PR head**. It picks the first SHA that has no `core/ci` status, or whose `core/ci` status has been `pending` for more than 90 minutes.
2. **It claims, then dispatches.** Before dispatching, it sets `core/ci` = `pending` with the description "queued for TIDDE verification". The claim comes first, so the next sweep skips the commit even if this run dies. It then starts verification in TIDDE with `{repo, sha, ref, kind}` through a `repository_dispatch` event (`tidde-verify`). The GitHub App reports through a commit status, because it needs only `statuses: write` for that.
3. **TIDDE verifies.** The verification run (see [Verification profiles](/tidde/user-guide/studio-builders-reference)):
   - validates the target (`org/<name>` and a 40-hex SHA);
   - mints an App token scoped to the target only;
   - **re-derives the profile from the repository itself**. The payload's `kind` is not trusted;
   - refuses anything that is public, or that is not tagged `forged`;
   - sets `core/ci` to "TIDDE verification running (<kind>)";
   - checks out the SHA with `persist-credentials: false`, and runs the profile's checks.
4. **It closes core/ci.** A final step under `always()` mints a fresh token and posts the verdict. A cancelled or timed-out run therefore still closes its status, as `error`.

## Throughput and safety rules

- **At most one dispatch per sweep, and verifications run one at a time.** Verification has its own concurrency group, and the sweep dispatches nothing while a verification run is already waiting for a runner. With an hourly sweep that is at most one sweep-started verification an hour.
- **Default-branch heads first.** They are what the studio shows. A PR head waits behind every unverified default branch.
- **Public repositories and fork PRs are never dispatched.** Verification builds and runs the target's code on a self-hosted runner. Verification also refuses a public repository started by hand: "… is public — its code is never built on a self-hosted runner".
- **Stale pending recovers itself.** A verification times out at 45 minutes and waits behind at most one running verification. A `pending` status older than 90 minutes therefore has no run behind it and is started again.
- It **never merges, pushes or comments**. It only checks, and posts statuses.

A verification can also be started by hand (`workflow_dispatch` with `repo` and `sha`).

## The status contract

The studio reads this. Do not deviate.

| Field | Meaning |
| --- | --- |
| context | `core/ci`, on the verified commit |
| `pending` | queued (by the sweep) or running |
| `success` | every check of the profile passed |
| `failure` | a check failed, **including** "Nothing to verify yet" for an empty pipeline |
| `error` | the infrastructure could not run the checks: token, checkout, a missing toolchain, or a cancelled or timed-out run |
| `target_url` | the verification run that decided it |
| description | at most 140 characters, and says why |

Success descriptions per profile:

| Profile | `core/ci` success description |
| --- | --- |
| `web` | `go build/vet/test and npm ci/build passed` |
| `pipeline` | `<n> pipeline file(s) parse as TOML; go build/vet/test passed over <p> package(s)`, or `…; no Go package` |

## Projects with forge.yaml: one status per lane

When a forged repository carries **`forge.yaml`**, the topic profile is **not** run. `forgecheck manifest`, then `forgecheck lanes`, then `forgecheck aggregate` (under `always()`) run instead, and post:

- **`core/ci/<lane id>`** per lane, with the same states and meanings as `core/ci`. A lane with nothing to check is `failure` with a description starting `Nothing to verify yet`. Every lane context goes `pending` ("TIDDE verification running") as soon as the manifest is read.
- **`core/ci`**, the aggregate, set to "TIDDE verification running (N components, forge.yaml)" while running, and then:

| Condition | State | Description |
| --- | --- | --- |
| any lane `error` | `error` | `N/M components could not be verified — <id>: <why>` |
| any real lane failure | `failure` | `N/M components failed — <id>: <why>` |
| every lane has nothing to verify | `failure` | `Nothing to verify yet: no component has code yet` |
| otherwise | `success` | `P/M components verified[, E with nothing to verify yet]` |

A lane with no recorded result (a cancel or timeout) closes as `error`: "verification did not complete — cancelled or timed out". An **invalid** manifest posts `core/ci` = `failure` with `forge.yaml is invalid: <first reason>` and **no** per-lane status. Repositories without `forge.yaml` are verified by their profile.

## Who reads core/ci

- **The studio**, for its "CI build" stage: the studio's own reading of the same fact. For every CI agent, see [CI workflows](/tidde/developer-guide/ci-workflows).
