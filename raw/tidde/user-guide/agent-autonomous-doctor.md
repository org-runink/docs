---
type: Concepts
title: "Autonomous Doctor"
description: "The Autonomous Doctor turns every security and supply-chain scan into one finding format, opens a pull request only for a known-safe fix class, and files an approval card for everything else."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/autonomous-doctor/"
---

# Autonomous Doctor

The **Autonomous Doctor** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `doctor`. It is the doctor plane of the same binary as the **CI Doctor**'s `self-heal` and `opsdoctor` planes, and keeps its own schedule, switches and console identity.

## What it does

It reads what the scanners found, decides for each finding whether a deterministic, known-safe fix exists, and either opens a pull request for that fix or files an approval card for a named person.

- Normalises every scan into one finding schema: gitleaks, govulncheck, actionlint, zizmor and trivy, plus two built-in detectors (an unpinned action reference, and a THIRD_PARTY_NOTICES file that drifted).
- Opens a pull request only for a fix class on a literal allowlist (`grpc/agents/doctor/fixclass.go`):
  - pin a GitHub Action to a commit SHA;
  - bump a Go module to the version govulncheck reports as fixed;
  - regenerate THIRD_PARTY_NOTICES;
  - bump an organisation reusable-workflow pin to the current commit.
  A fifth allowlisted class, tightening a workflow permission, has no implementation yet and only ever produces a card.
- Verifies its own pull request later, in an independent run: the class, the author and branch namespace, the paths touched, a re-scan of base against head (the target finding gone and nothing new), and the required checks green. The result is the `doctor/verified-safe-class` commit status.
- Runs read-only detectors over the live cluster, data and business domains. Today these produce cards only; they change nothing.

It runs four times a day, after the image-scan, SAST and licence workflows complete on the main branch, or by hand (`.github/workflows/tidde-agent-doctor.yml`).

## What it reads

Scan output, normalised to one schema, and a hash-chained record of its own earlier actions. A scanner that did not run is recorded as degraded, never as clean.

## What it produces

- A pull request per known-safe fix, produced by deterministic code, never by the model.
- An **approval card** for everything else: an issue labelled `doctor/card`, assigned to the approver role's login and deduplicated by the finding's fingerprint. It shows the structured facts first, then the scanner's own text (quoted, clamped, labelled untrusted), then the model's reasoning summary (labelled as model text). The approver roles are security, platform, data, domain, legal and app owner (`card.go`, `reason.go`).
- One hash-chained audit record per action.

## Human oversight

The doctor never merges, never writes to a cluster, and never weakens a scanner, adds an allowlist entry, skips a check or deletes a test to make a finding go away. A suppression, if right, is a person's change. The `doctor/verified-safe-class` label is applied only when the doctors are armed and a separate merge flag is on, and the merge itself is not the doctor's. A card is closed when a person decides it.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier). The model cannot choose an action or supply a fix target: it can only confirm the deterministic decision or send it to a person.

## Where it runs and data handling

On a self-hosted runner against your TIDDE deployment's own inference plane. Findings go to that model plane and to no third-party AI service.

## Guardrails

- A literal allowlist of fix classes; everything else is a card.
- Scanner findings are untrusted data, fenced and screened by the guard model; the model's reasoning is screened by the output rules. A hit for human review, or findings that could not be assessed, turns the whole batch into cards.
- A kill switch (`TIDDE_DOCTORS`) fails closed and reaches this plane only; the `ci` and `ops` planes keep their own.
- Every run passes the console's loop gate.

## Scope

- It handles only findings that match a fix class; the rest need a person.
- Automation proves, a person attests: it produces evidence (a pull request, a re-scan, a status, an audit record) and certifies nothing.

## Illustrative example

*Invented finding.* A workflow uses `actions/checkout@v4`, which the unpinned-uses detector flags. The doctor resolves the tag to its commit SHA, opens a pull request that changes only that line, and later marks it verified because the re-scan is clean and the checks are green. A finding about a data source's access breadth has no fix class, so it becomes a card for the data owner.
