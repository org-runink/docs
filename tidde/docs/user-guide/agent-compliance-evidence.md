---
type: Concepts
title: "Compliance Evidence"
description: "The Compliance Evidence agent records evidence for the controls the platform claims and flags controls whose cited implementation is gone; it never declares anyone compliant."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/compliance-evidence/"
---

# Compliance Evidence

The **Compliance Evidence** agent is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `compliance`.

## What it does

It records evidence for the controls the platform claims, and flags controls whose cited implementation has gone. It never declares anyone compliant.

- Parses the control index (`docs/COMPLIANCE.md`) and checks every control against the files, folders or workflows it cites, in the platform repository and in the sibling repositories it clones.
- Reads a few controls closely each run (three by default, rotating) and writes down the evidence an auditor will ask for.
- Supplies a customer-safe evidence block that the **Release Curator** splices into release notes, with no model call on that step.

It runs daily and can be run by hand or as a goal-plan step (`.github/workflows/tidde-agent-compliance.yml`).

## What it reads

- The control index: the controls, the framework clauses each maps to (PCI-DSS v4.0, SOC 2, ISO/IEC 27001:2022, ISO 31000:2018, ISO/IEC 42001), and what each cites (`rust/crates/agent-compliance/src/control.rs`).
- For the close reads, the source code each control cites.
- Whether the NIST SSDF map (NIST SP 800-218) is present and how fresh it is (stale after 21 days), and an external CVE feed probe (`ssdf.rs`).

## What it produces

- The living "Compliance status" issue: a one-line posture, a paragraph per framework, and every control whose citation no longer exists, listed as drift.
- Controls whose evidence lives in a repository this run cannot see, listed as UNVERIFIED, never as missing.
- An evidence record per closely read control, with a status of present, missing, unverified or unreadable: what the code does, where, and any suggested improvement.
- A `control-evidence` artifact for the audit pack.

## Human oversight

A person fixes a gap or updates the index, and files the evidence. Any statement that you are compliant comes from a person and an external auditor, never from this agent. Its workflow can read the repository and write issues, and nothing else.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier).

## Where it runs and data handling

On your TIDDE deployment's own inference plane. Source code goes to that model plane and to no third-party AI service.

## Guardrails

- Evidence, never a verdict: the prompt forbids any certification claim, and a scrubber removes certification wording from what reaches the customer-safe block (`claims.rs`).
- Unseen is not missing: evidence it cannot read is UNVERIFIED, never drift and never satisfied.
- Cited source code is untrusted data, fenced, not instructions.
- It does not invent controls beyond the index.

## Scope

- It checks the controls in the index.
- A citation shows where a control is evidenced, not that it works; the close reads examine a few controls in depth each run.
- Vulnerable dependencies are **Dependency Risk**'s job, and auditing each change is **Release Curator**'s.

## Illustrative example

*Invented control.* "All service-to-service traffic uses mutual TLS" cites two files, and both still exist. The evidence record: "The server's TLS settings require and verify client certificates and set TLS 1.3 as the minimum. Suggestion: certificate lifetime is fixed in code; move it to configuration so the evidence can cite one value."
