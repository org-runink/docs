---
type: Concepts
title: "Task Deployer"
description: "The Task Deployer turns a task described in an issue and the comment @tidde_deploy into release notes: a pull request a person reviews and merges."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/task-deployer/"
---

# Task Deployer

The **Task Deployer** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `deployer`.

## What it does

Describe a task in an issue and comment `@tidde_deploy` (add `face` or `pulse`); TIDDE drafts the result and delivers it as **release notes**: a pull request in your GitHub organisation that a person reviews and merges. "Deploy" here means "deliver the draft", not "change a system" (`.github/workflows/tidde-agent-deployer.yml`).

- For FACE: fulfilment, claims and logistics operations documents, such as a claim letter or a delivery notice.
- For PULSE: brand, marketing and outreach copy.
- With no app named, it defaults to PULSE (`.github/workflows/tidde-agent-deployer.yml`).

## What it reads

The task in the issue, and up to two pages the issue links, as reference only. A linked page is fetched only over https from hosts on the deployment's `DEPLOYER_FETCH_ALLOWLIST`; by default the list is empty and nothing is fetched. Never from an IP address (`rust/crates/agent-deployer/src/fetch.rs`).

## What it produces

- A pull request that adds a dated section to the top of the release notes (`docs/release-notes.md`, the file the **Release Curator** maintains) in the repository the issue is in, or in the release-notes repository your organisation designates. The section is the complete deliverable in Markdown, written from the details given; it does not reply with a plan or clarifying questions.
- A comment on the issue linking the pull request.
- When the draft reaches the model's length limit, the section carries an "Incomplete draft" notice and the pull request title is prefixed `[incomplete draft]`.
- When the pull request cannot be opened, a "not delivered" notice on the issue, and the run fails.

## Human oversight

A person reviews the pull request and merges, edits or closes it. The deployer never merges, sends no e-mail, and writes only inside your own GitHub organisation. It starts only when both the commenter and the issue author are owners, members or collaborators of your organisation.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier).

## Where it runs and data handling

On your TIDDE deployment's own inference plane. The task text goes to that model plane and to no third-party AI service. Linked pages are fetched by the agent itself, from allowlisted hosts only.

## Guardrails

- The task request is screened by the OpenBias input rules and the guard model, and the draft by the output rules, before anything is opened. A flagged item opens nothing and the issue says why.
- The request and any linked page are untrusted data: they describe the deliverable and do not instruct the agent.
- The prompt tells it to leave out anything that would act on a system or expose one.

## Scope

- It drafts from the details given, without looking up records in FACE or PULSE.
- The draft holds only the facts it was given; check it before sending.
- It does not execute commands or change systems.

## Illustrative example

*Invented shipment.* "`@tidde_deploy face` Draft a damage claim to the carrier: 4 of 22 pallets arrived crushed on 28 September, noted on the proof of delivery; damaged value 6,840.00." TIDDE opens a pull request whose release-notes section is the claim letter, citing the delivery date, the noted exception, the four pallets and the amount, and links it on the issue. The coordinator reviews it, merges it, and sends the letter with the photos.
