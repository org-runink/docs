---
type: Concepts
title: "Dependency Risk"
description: "Dependency Risk writes a daily ranked report of which known vulnerabilities in the platform's dependencies its code actually reaches, with what to do about each."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/dependency-risk/"
---

# Dependency Risk

The **Dependency Risk** agent is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `risk`.

## What it does

Every day it writes one ranked report on which known vulnerabilities in the platform's Go dependencies its code actually reaches, and what to do about each.

- Puts reachable advisories (a vulnerable symbol is actually called) first.
- Recommends an upgrade, a pin, a local patch or a replacement for each advisory with no upstream fix.
- Names the Go version to move to for toolchain advisories.

It runs daily and can be run by hand or as a goal-plan step (`.github/workflows/tidde-agent-risk.yml`).

## What it reads

The machine output of Go's call-graph-aware vulnerability scanner (govulncheck), run by `tidde scan --json` across the platform's modules. Reachability comes from the scanner, not from the model. The scan output is cut to 24 KB before it reaches the model (`rust/crates/agent-risk/src/report.rs`).

## What it produces

The living "Dependency risk report" issue: a one-line posture, the reachable advisories with module and fixed version, a recommendation for each advisory with no upstream fix, and the toolchain advice. The scanner's raw findings are attached to the report in a collapsed section. When the scan is empty, the report says exactly that: "No known-vulnerable dependencies across the scanned modules."

## Human oversight

A person schedules the upgrades. The agent changes nothing itself.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier).

## Where it runs and data handling

On your TIDDE deployment's own inference plane. The scan output goes to that model plane and to no third-party AI service. The scanner itself reads the public Go vulnerability database. Its input is machine output, so no guard model screens it (`grpc/operators/tidde/internal/console/agents.go`).

## Guardrails

- It never invents an advisory: the prompt forbids CVEs beyond the input.
- Reachable advisories are listed first, and the raw findings are attached to every report.

## Scope

- It covers Go dependencies, as the scanner sees them.
- It reports the advisories published in the vulnerability database.
- First-party code is reviewed by the **Code Reviewer**, and the **Release Curator** audits each change for security issues.

## Illustrative example

*Invented scan.* Seven advisories across four modules: one reachable, four not called, one with no fix, one toolchain. Posture: "1 reachable advisory needs an upgrade today." The no-fix module gets a recommendation to replace it with a library the platform already uses.
