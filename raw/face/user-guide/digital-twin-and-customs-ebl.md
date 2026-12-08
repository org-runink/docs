---
type: Guide
title: "Supply Chain Digital Twin & Customs / eBL Workflows"
description: "What FACE's supply-chain twin does today, the customs manifest exception it documents, and what it does not do: it has no electronic bill of lading support."
tags: [face, digital-twin, customs, ebl, trade, logistics]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-order: 8
x-runink-group: "User Guide"
resource: "https://docs.runink.org/face/docs/user-guide/digital-twin-and-customs-ebl/"
related:
  - /face/user-guide/agents-catalog
  - /face/user-guide/live-sensors-ocr-and-voice
---

# Supply Chain Digital Twin & Customs / eBL Workflows

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

This page says what FACE does today for the supply-chain twin and for customs and bill
of lading documents, and what it does not do.

## The supply-chain twin

The twin is a graph of the things in your operation (sites, docks, yard slots, vehicles,
trailers, containers, sensors, shipments, orders, lots and the parties that supply you)
and the relations between them. You use it in four places:

- **Actionable Twins › Map** shows each asset where your data says it is, with its pending decisions, site plans and twin entities. See [Routes, fleet and the twin map](/face/user-guide/fleet-and-control).
- **Entities** and **Site plans** are panels over the map. An operator confirms plan elements into the twin; nothing a file or a model proposed is written until a person confirms it. See [Twin ontology & graph](/face/user-guide/concepts-twin-ontology).
- **Supplier tiers** shows who supplies whom, from relations your sources state.
- **Options** compares what you could do about a decision on one measure, and **Actionable Twins** holds the decisions for a named person to approve. See [Options](/face/user-guide/options) and **Simulation & twins**.

A twin shows what your records state. An empty twin is shown as empty, and a figure FACE
could not measure is shown as **Not measured**, never as zero.

## Customs manifest exceptions

FACE drafts a **customs manifest exception** document for each import entry whose
filing has gone wrong. It reads the entry records from the connected source that holds
your custody and customs data. An entry that cleared with nothing missing produces
nothing.

The document states findings, each citing the record it came from:

| Finding | Severity | When |
| --- | --- | --- |
| `CUSTOMS_ENTRY_HELD` | Major | The entry is held, examined or detained and its days held are above zero. |
| `CUSTOMS_MANIFEST_REJECTED` | Critical | The filing came back rejected or refused, or as an exception. The exception code is quoted as the record states it. |
| `CUSTOMS_DOCUMENT_MISSING` | Major | The filing names documents that are still missing. The count is shown; each document is a cited fact. |
| `CUSTOMS_FILING_STATUS_NOT_STATED` | Major | The entry is in trouble and the records do not say what the filing came back as. FACE does not read the clearance status as the filing status. |

Demurrage accruing on a held entry is shown as exposure only when the records state the
daily rate; otherwise the figure is declared absent with the reason. The document adds
**no money** to the Actionable Twins headline, so one delay is never counted twice. The
card waits for a person on **Actionable Twins**; FACE files nothing and amends no
manifest. See [Customs & trade documents](/face/user-guide/agent-customs-trade-documents).

The rules for three further customs cards (a clearance hold with its demurrage, an
importer of record that is missing or only a consignee, and detention at a border
crossing after four hours of dwell) are built and tested, and the app has a card for the
clearance hold. No connection feeds them in the running server today, so they do not
appear.

## Bills of lading

FACE compares counts. The **Over, Short & Damaged Report** puts what the purchase order
ordered, what the invoice billed, what the bill of lading was signed for and what
arrived damaged side by side, each figure citing its record. See [Evidence documents](/face/user-guide/concepts-evidence-documents).

## Electronic bills of lading (eBL): not available

FACE has no electronic bill of lading support. It does not connect to an eBL platform,
parse an eBL payload, hold or transfer title, or check a document against an eBL
standard. Nothing on this page should be read as a promise that it will.
