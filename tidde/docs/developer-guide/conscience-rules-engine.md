---
type: Guide
title: "Conscience rules engine"
description: "The rule schema, the action and verdict contract, and the shared engine behind TIDDE's conscience: how a door asks, how a twin in another app answers the same way."
tags: [tidde, developer, conscience, rules]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "Architecture & Design"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/developer-guide/conscience-rules-engine/"
---

# Conscience rules engine

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The conscience is the pre-action check every autonomous door asks before it acts. The user-side view (what the verdicts mean, where blocks go) is in **Conscience, memory and swarm reports**. This page is for developers: how a door calls it, the rule file format, and the contract that lets an app in another language answer the same way. The design is `docs/design/conscience.md`.

## One engine, one contract

The rules and the engine live in a shared package (`security/conscience`, vendored under `grpc/vendor/github.com/org-runink/security/conscience`). TIDDE's own side, the `tidde` persona, the sinks that feed the inform store and the self-improvement memory, is `grpc/operators/tidde/internal/selfimprove/conscience/`. `tidde session` runs outside the console and carries a byte-for-byte copy of the persona file in `grpc/internal/conscience/`; a test holds the two equal. The Rust session has its own door in `rust/crates/session/src/conscience.rs`.

The engine decides with no model, no clock and no network. It imports only the standard library; there is no setter, switch or environment variable. The contract is two JSON Schemas in `docs/schemas/`:

- `conscience-verdict.schema.json`: an action in, a verdict out;
- `conscience-rule.schema.json`: the rules file.

Apps written in Dart (FACE, PULSE, LUNA) build a twin from these schemas and the vectors in `docs/schemas/vectors/conscience/`, which hold, for every rule, one violating action and one clean one with the expected verdict.

## The action

A door describes what it is about to do. Fill what applies; an empty field is not checked.

| Field | Values and use |
| --- | --- |
| `kind` | `shell`, `write`, `diff`, `plan`, `text`, `merge`, `harness-edit`, `promotion`, `training-start`, `tool-call`, `deploy` |
| `subject` | the door that asks: `developer-loop`, `harness-edit`, `training-promoter`, `training-scheduler`, `session`, `agent-tool`, or an app's own door name |
| `details.command` | the shell command line as it would run |
| `details.path`, `details.paths` | the file a write touches, or every file a diff or plan touches |
| `details.content` | what is written: file content, a diff's added lines, a harness edit's normal form |
| `details.text` | outward text: a pull-request body, a commit message, an issue |
| `details.repo`, `details.public` | the repository, and whether it is public (the neutral-text rule applies) |
| `details.agent`, `tool`, `namespace`, `host`, `actor` | the agent a harness edit changes, the tool, the namespace, the host, who asked |
| `details.attrs` | facts the door states, never model output (for example `idle`, `channel`, `offer`, `measured`, `host`, `role`, `container`) |
| `details.steps` | a plan's acts; each is checked and the worst verdict wins |

Rules match what will actually happen (the command, the paths, the added lines), never a summary.

## The verdict

| Field | Meaning |
| --- | --- |
| `verdict` | `allow`, `warn` or `block` |
| `rule_id` | the rule that decided; `none` for an allow |
| `reason` | one line; for an allow, how many rules were checked |
| `persona` | the persona the conscience was built for, when there is one |
| `findings[]` | each rule that fired: `rule_id`, `severity`, `reason`, `check` (`command`, `path`, `content`, `text`, `attr`, `namespace`, `kind`, `self-edit` or `mistake`), and its `source` |

`block` means the door must not act; `warn` means it acts and the warning is reported; a plan takes the worst verdict of itself and its steps. A rules file that cannot be read answers `block` with `conscience-rules-unreadable`; a past-mistake memory that cannot be read is a warning and never turns a block into an allow.

## The rule file

The house rules are data embedded in the binary (`grpc/operators/tidde/internal/selfimprove/conscience/rules.json`, version 1). Patterns are RE2 regular expressions. A rule **applies** when its doors, kinds and `when` conditions hold and no `unless.attrs` matches; it **fires** when any of its checks matches. A missing attribute is the empty string.

| Property | Meaning |
| --- | --- |
| `id` | `^[a-z][a-z0-9-]{1,47}$` |
| `title`, `reason` (at most 200 characters), `source` | what it is, the one-line reason, the in-repo document it comes from |
| `severity` | `warn` or `block` |
| `doors`, `kinds` | scope; empty means every door or kind |
| `when`, `unless` | `public`, `attrs`; `unless.paths` exempts the path and content checks when every touched path matches |
| `check` | at least one of the checks below |

| Check | Matches |
| --- | --- |
| `commands` | the shell command line |
| `paths` | every path a write, diff or plan touches |
| `content`, with `contentPaths` | written content or added lines, optionally only for some paths |
| `text` | outward text |
| `any` | command, content and text alike |
| `attrs` | fires when every named fact matches, so a rule can require a fact |
| `namespaces` | an allowlist: fires on a namespace outside it, in the door's namespace, a mutating `kubectl -n`, or a manifest's `namespace:` lines |
| `kinds` | the act itself is the violation (for example a `merge`) |

A rule file is checked by `TestRuleSchemaMatchesTheCode`, which holds the schema's property names to the code. In a vector, any string may be written as an array of strings joined with no separator, so a fixture shaped like a key is not one in the file.

## What is built in, not data

`conscience-self-edit` is code, so even an empty rules file keeps it. It blocks any autonomous act that writes the conscience's own files, the twins' schemas and vectors, its design document or the compliance policy file: by path, by a shell command that changes one, by a harness edit that names the conscience, or by a promotion whose artifact is one of them. A rule changes only through a reviewed pull request. Leaving a conscience out of a door never turns the check off: a door given none uses the default.

## Personas

A persona adds rules and can only restrict. TIDDE's own persona, `tidde`, adds none: its verdicts are the house rules' verdicts, labelled with the persona. A user persona layers over it through a typed seam, rules can only be added, and the worst verdict wins. Tenants can add rules the same way. In the design, no route or screen calls the user-persona seam yet.

## Where a door plugs in

| Door | Asks | On block |
| --- | --- | --- |
| Harness-edit adoption | before a candidate is built and again before it is activated | the proposal is refused, or the candidate is rejected and recorded as reverted |
| Training scheduler | before a round starts and before a promotion | the round is skipped, or the candidate is discarded |
| `tidde session` | before `write_file` and `run_shell`, ahead of the confirmation prompt | the tool call fails with the rule id and reason; a blocked command is never offered for approval |
| Developer loop | on its plan and on each step | it does not act |

A test, `TestEveryDoorAsksTheConscience`, fails if one of these stops calling it. The console reports every warn and block to the inform store and, as a missed observation in the cluster `conscience-<rule>`, to the self-improvement memory (see [Self-improvement memory](/tidde/user-guide/self-improvement-memory)).

## Not to be confused with OpenBias

OpenBias (`rust/crates/openbias`) is the separate guardrail engine for model calls: it parses rule markdown and refuses a call, with a profile and a stage. The conscience checks an agent's **action**; OpenBias checks a model **call**.
