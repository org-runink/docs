---
type: Concepts
title: "Data Governance Checker"
description: "The Data Governance Checker daily checks each connected data source for an owner, safe credentials, encrypted transport, data quality and personal-data exposure without reading rows."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/data-governance-checker/"
---

# Data Governance Checker

The **Data Governance Checker** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `datagov`.

## What it does

Every day it checks each connected data source for an owner, safe credentials, encrypted transport, data quality and personal-data exposure, without reading a single row. It also runs after every committed estate Map, on an `@tidde_datagov` comment, by hand, or as a goal-plan step (`.github/workflows/tidde-agent-datagov.yml`).

## What it reads

- The tenant's connection registry.
- The structure and counts that Resolve's Explore recorded: tables, columns, types, null counts and keys. Never values (`rust/crates/agent-datagov/src/lib.rs`).
- For each mapped data domain, the axes and the datasets that lack owners, keys or descriptions.

## What it produces

Per connection, a result for each control: pass, warn, fail, or unable to assess (with the reason). The controls cover ownership and environment, credential handling, transport, structural data quality (including primary keys and freshness), and personal-data exposure (column classification and access breadth). What each control looks for is deliberately not published.

The findings go to the living "Data governance status" issue and the console's findings store. A source nobody explored is reported **unassessable**, with the reason. Column paths are listed on the console's Data governance page, not in the issue: the tenant's schema stays on the platform.

## Human oversight

A person assigns owners, rotates credentials and adds masks. The checker changes nothing.

## Model

**None.** Every finding is computed by rules. This agent calls no model.

## Where it runs and data handling

It runs on Runink's workflow and also per customer instance, as its own scheduled job with its own token and its own store (`rust/crates/agent-datagov/`, `docs/design/tenant-agents.md`). It holds no data-source credential and dials no data source: it reads only what Explore already recorded. No row or cell value is read.

## Guardrails

- No model and no values: findings are rule outputs over structure and counts.
- Unassessable is never a pass.
- A verdict per control, per source, rather than a blended score.

## Scope

- A source is assessed once it has been explored.
- Its personal-data findings are a starting point for review, not a guarantee that every sensitive column was found: they come from column name and type rules, masks and access breadth.
- It reflects the structure as of the last Explore.

## Illustrative example

*Invented connection.* A Postgres connection declares no owner and keeps a credential in its address, and Explore recorded a personal-data column without masking. Findings: ownership **fail**, credential in address **fail**, personal-data exposure **warn**, each with the setting name involved. Transport uses TLS: **pass**.
