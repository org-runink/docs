---
type: Guide
title: "Data governance"
description: "The datagov agent assesses the tenant's registered data sources. It is deterministic and calls no model: a model-authored governance score would be a fabrication wearing a number."
tags: [tidde, user, dataex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DataEx"
x-runink-order: 35
resource: "https://docs.runink.org/tidde/docs/user-guide/dataex/governance-rules/"
---

# Data governance

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The **datagov** agent assesses the tenant's registered data sources. It is **deterministic and calls no model**: a model-authored governance score would be a fabrication wearing a number. It holds no credential, dials no source, and reads no row or cell value (`rust/crates/agent-datagov`).

## When it runs

- daily at 07:11 UTC;
- on an `@tidde_datagov` issue comment;
- on a manual run of the agent's workflow;
- when a plan step names `datagov`.

Arm or disarm it on its page in AGENTS › Fleet. The trigger list is `.github/workflows/tidde-agent-datagov.yml`.

## What it reads

1. **The connection snapshot**: a copy of the connection table that the console publishes after every write. This covers the governance and risk-compliance axes.
2. **What Explore recorded on Intelligence overview**, read from the console (`GET /api/data-governance-estate`) with the agent's own app token. It holds structure and counts only: names, declared types, nullability and primary keys, row and null counts with their basis, the source's PII flag and mask, and access counts. This covers the data-quality and PII-exposure axes.

The agent reads it from the console on purpose, rather than from a published copy: a description is the tenant's schema, so it stays sealed at rest in the console.

## Verdicts

`pass`, `fail`, `warn` and `unable-to-assess`. The last one is the point: a control the agent cannot evaluate is never shown as satisfied or omitted, and it always carries the reason.

## Controls

The agent groups its controls into four axes. Each control gives one verdict per connection, with
the reason:

| Axis | What it covers |
| --- | --- |
| **governance** | whether the connection says who owns it and which environment it belongs to, whether its type is one the connector catalog describes, and whether its credentials are its own and kept out of its ordinary settings |
| **risk-compliance** | whether the connection declares where it reaches, keeps credentials out of that address, and protects the transport |
| **data-quality** (from Explore) | whether what a source declares about its own structure agrees with what was measured, and whether its tables are keyed. Freshness is always reported `unable-to-assess`: no update cadence is declared, so none can be checked |
| **pii-exposure** (from Explore and access patterns) | whether columns that may hold personal data are masked, and how widely such data can be read |

> **Note:** **What each control looks for is deliberately not published.** A published list of the exact keys,
> patterns and thresholds a check uses tells a reader precisely what it does not catch. The console
> shows every finding, with its reason and the column **paths** involved, to the people who can act
> on it.

A source nobody has explored gets **one unable-to-assess per axis**, saying "not explored yet — run Explore in Intelligence › Resolve" (the page is named **Intelligence overview** today; its Estate tab is where Explore runs). To fill the two data axes, Explore the source there.

> **Regrouped rail:** that page is the **Estate** row of the Intelligence group; the agent's message text is unchanged.

The personal-data findings are a starting point for review, not a guarantee that every sensitive
column was found.

## Where the results land

- **The console findings store**: the agent writes its findings to the console with its app token, and signed-in users read them there. Findings name column **paths** so an owner can act.
- **The living GitHub issue**, "🗃️ Data governance status". It carries **counts only**, so the tenant's schema stays on the platform.

The console narrows what it hands the agent to names, declared types, counts, flags and masks: it drops who ran an Explore, action detail, distinct counts and foreign-key targets, and passes engine reasons through a free-text screen (`grpc/operators/tidde/internal/console/datagov_estate.go`).

## Not the same as

- **`compliance`**: verifies the platform's own applications against the compliance frameworks, using the control index in `docs/COMPLIANCE.md`.
- **`risk`**: runs a vulnerability scan (govulncheck) over dependencies.
- **`judge`**: judges findings submitted by *other* platforms. Its docket is on the **Judge** page under **AGENTS**.
