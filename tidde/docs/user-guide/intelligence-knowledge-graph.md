---
type: Guide
title: "Knowledge graph"
description: "The knowledge graph tab of Intelligence overview: search, neighbours, details, explain traces and ingest."
tags: [tidde, user, intelligence]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Intelligence"
x-runink-order: 55
resource: "https://docs.runink.org/tidde/docs/user-guide/intelligence/knowledge-graph/"
---

# Knowledge graph

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The knowledge graph is the **Lore** tab of **Intelligence overview** (`?tab=knowledge` opens it). It is TIDDE's graph of what it already stores: sources, datasets and columns, domains, lineage, rules and findings, the swarm's agents, runs and decisions, and the documents indexed from your connections. It holds metadata only, never a row value, and every relationship says where it was recorded (`flutter/lib/l10n/app_en.arb`, `kgIntro`). It draws only relationships TIDDE has stored; it never draws an edge it has not recorded.

## What you can do

- **Search** the graph (a dataset, a source, an agent, a rule). A persona field narrows the search to a persona's view. Selecting a result opens tabs: **Results**, **Neighbours** (what a node is connected to), **Details** (where the node or relationship came from) and the **Explain trace** (the retrieval, its seeds, hop by hop what was followed or filtered, and the edges used).
- **Look up a trace** by its id (shown on an Ask answer) to see an earlier answer's explanation again.
- **Open a domain** to see its confidence band, every object placed in it and the reasoning, with its **glossary** (terms with status, origin and a confidence band, never a number) and the semantic layer's **metrics**. Admins approve or retire terms and metrics, or draft them from the estate's own column names (no model is called).
- **Prepare** lists what TIDDE would put in front of experts, grouped by kind, with severity, evidence and the inferred steward type. Nothing is sent: the console has no mail path.
- You see only what you may read. Restricted named graphs (people and access) need explicit Intelligence admin membership; anything hidden from you is counted in the trace and never drawn.
- **Run now** starts an ingest straight away (Intelligence admins only). Otherwise the ingest runs on its own, and the header says when it last ran.

Retrieval is hybrid: exact match and BM25 always, plus vectors when the console has a model router configured. Without one, the trace states that vectors were not used and why, and BM25 answers alone (`grpc/operators/tidde/internal/console/kgraph.go`).

Documents reach the graph through a document connection (Files or Object store) under **Settings › Integrations**: **Index documents** copies its text into the knowledge, and **Search documents** searches it (BM25 and grep, no model).
