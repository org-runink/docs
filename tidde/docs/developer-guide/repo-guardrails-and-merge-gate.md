---
type: Guide
title: "Repo guardrails and the merge gate"
description: "The pre-commit and CI guardrails every TIDDE change passes, the hardcode ratchet, and the merge gate that merges a labelled pull request only when every check on its exact head commit has passed."
tags: [tidde, developer, guardrails, merge-gate, ci]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "Architecture & Design"
x-runink-order: 31
resource: "https://docs.runink.org/tidde/docs/developer-guide/repo-guardrails-and-merge-gate/"
---

# Repo guardrails and the merge gate

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Two small Rust tools keep a change honest between your editor and `main`: **`tidde-guardrails`** checks the files you changed, and **`mergegate`** merges a pull request only when CI says it is green. Both fail closed: when a tool cannot decide, it refuses. For the workflows that run around them see [CI workflows](/tidde/developer-guide/ci-workflows); for the control checks that map to SOC 2 and ISO families see [Compliance and supply chain](/tidde/admin-guide/compliance-and-supply-chain).

## `tidde-guardrails`

One binary with two modes (`rust/crates/tidde-guardrails/src/main.rs`):

```sh
tidde-guardrails pre-commit [--allow-missing-gitleaks]
tidde-guardrails ci [--base REF] [--allow-missing-gitleaks]
tidde-guardrails install-hooks [--force]
tidde-guardrails allowlist-propose [--report FILE] [--workflow FILE] [--out FILE]
```

| Mode | Looks at |
| --- | --- |
| `pre-commit` | the staged files only |
| `ci` | the whole tree; new files are those added since `--base` (default `origin/main`) |

It exits 1 on any finding and never prints a secret value. `install-hooks` writes a small `pre-commit` stub that fails closed when the binary is missing, and refuses to replace a different hook unless you pass `--force`. `--allow-missing-gitleaks` lets a run continue when the secret scanner is not installed; without it a missing scanner is a failure.

### The checks

They run in this fixed order, each line of output prefixed with the check's name (`rust/crates/tidde-guardrails/src/lib.rs`):

| Check | What it enforces |
| --- | --- |
| `python` | a language-policy check on the tree |
| `secrets` | a gitleaks scan of the changes, with the repository's gitleaks configuration |
| `spdx` | an SPDX licence header on new `.rs` and `.dart` files |
| `members` | every crate under `rust/crates/*` is a workspace member, and no member is missing |
| `lock` | `cargo metadata --locked --offline` still resolves when a manifest or the lock file changed |
| `pins` | one `river-rs` revision and one `security` revision across the workspace (`rust/guardrails-pins.toml`) |
| `newfiles` | no new Go and no new shell, except recorded exceptions |
| `forbidden` | the repository's list of forbidden terms |

If a check cannot decide, it reports `cannot decide, refusing` and fails the run. Vendored third-party paths (`rust/vendor/`, `grpc/vendor/`, any `/vendor/`) are not treated as first-party code.

`allowlist-propose` reads a secret-scan report and writes a **proposal** for a person to review when vendored paths trip the scanner. Agents never edit the allowlist themselves.

## The hardcode ratchet

`tidde-hardcode-check` keeps application metadata out of code (`rust/crates/tidde-hardcode-check/src/lib.rs`):

```sh
tidde-hardcode-check [--root DIR] [--baseline FILE] [--strict] (check | init | tighten | report)
```

It counts, per file and per kind, hardcoded values in `flutter/lib/**/*.dart` and `rust/crates/*/src/**/*.rs` (generated, vendored and test code excluded) against `appmeta/hardcode-baseline.json`. The kinds include `url`, `host_port`, `env_default`, `model_id`, `timeout`, `limit`, `theme_token`, `catalog_item`, `tier_name`, `legal`, `content_string`, `ui_string`, `contact` and `secret_suspect`.

- **`check`** fails when a file has more of a kind than its baseline, or a file or kind not in the baseline has any, and always fails on a value that looks like a secret (the file and line are named, the value never is).
- The baseline only shrinks. A file below its baseline is reported ("lower the baseline"), or an error with `--strict`; **`tighten`** rewrites the baseline down to the current counts and refuses if anything grew. Only **`init`** writes it the first time.

## The merge gate

`mergegate once` evaluates every pull request that carries the **`automerge`** label, and merges the green ones (`rust/crates/mergegate/src/gate.rs`, `cli.rs`):

```sh
MERGEGATE_TOKEN=... mergegate once [-dry-run] [-org <org>] [repo#n ...]
```

The token comes only from the `MERGEGATE_TOKEN` environment variable, never an argument; with no token it refuses to run. A target is exactly `repo#n`; anything flag-shaped is refused. With no targets it evaluates every labelled pull request in the organisation. **`-dry-run`** evaluates and logs, and never merges, comments or dispatches anything.

### What it decides

For each pull request the gate takes the first rule that applies:

| Situation | Decision |
| --- | --- |
| not open | skip |
| from a fork | refuse: the gate never merges a fork |
| draft | wait |
| label `review:findings-open` is set (the reviewer has an unresolved finding) | refuse |
| `automerge` was applied by a bot or the App, or by a person without write access | wait: only a person with write access arms a merge |
| GitHub is still computing mergeability | wait |
| conflicts with the base branch | refuse, and hand it to the resolver |
| a check is running, missing or settling | wait |
| a check failed, was cancelled, timed out or needs action | refuse, and hand it to the resolver |
| everything green | merge |

"Green" means: only the latest attempt of each check counts; the `gatekeeper / gatekeeper` status check must be present and successful; the `core/review` commit status must be successful; for the `tidde` repository the `pr-gate` aggregate check must be green by name; a workflow run still queued or running is pending; and nothing merges until the newest check on the head is at least 5 minutes old. The merge is made at exactly the evaluated head: if the branch moved, GitHub refuses and the gate waits and re-evaluates on the next pass.

On a refusal the gate leaves **one comment per kind and head commit** (a hidden marker prevents repeats) and, for a red or conflicting pull request, dispatches the resolver workflow so a coding session opens on the pull request's own branch. After a merge it comments who armed it and at which head, then deletes the branch (a failure to delete is recorded, not fatal).

The gate is the only thing that merges; agents label, and a person with write access arms it. See [Doctor and the dev loop](/tidde/developer-guide/doctor-and-dev-loop) for the resolver.

## Related

- **CI workflows**: the checks the gate waits for.
- **Compliance and supply chain**: the deterministic control gate (`tidde compliance gate`), which makes no network call and certifies nothing.
