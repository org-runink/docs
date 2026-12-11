---
type: Quickstart
title: "Sustainability: dangerous goods and luxury assets"
description: "How to watch hazardous and high-value shipments and trade disruptions in FACE: suggested daily briefs, briefs fired by public events, and returns disposition. What FACE does not do for these goods."
tags: [face, user, overview]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 2
resource: "https://docs.runink.org/face/user-guide/overview-sustainability-dangerous-goods-luxury/"
---

# Sustainability: dangerous goods and luxury assets

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Hazardous goods and high-value assets (a leaking drum, a heat-damaged pallet, a returned
handbag) are not a separate product area in FACE. You watch them with the same tools as
the rest of your operation, over your own connected data. This page says which tools
those are, and what is not built.

## Ask about them

On **Ask**, type the question in your own words and select the connections that hold
the data. FACE answers from the rows it read and says when a source held nothing. A
question such as **which hazardous and high-value consignments are at risk right now?**
only gets a grounded answer if your connected systems hold consignments, legs, sensor
readings and incidents. FACE has no bundled hazardous-goods data and no hazardous-goods
rule set of its own.

## Briefs FACE suggests

**Briefs** can suggest two daily briefs for these topics. A topic is chosen when the
words of a question name it:

| Topic | Words that name it | Suggested question |
| --- | --- | --- |
| Hazardous and high-value goods | hazmat, hazard, dangerous, luxury, valuable | Which hazardous (UN class) and high-value consignments are at risk today across road, rail and sea, and what should be done? |
| Trade and geopolitical disruption | tariff, sanction, embargo, customs, geopolitics | Which tariffs, sanctions, embargoes or port and border closures affect our shipments today, and what can we reach to respond? |

The suggestions are written in English, Portuguese, Spanish and French. A brief runs
every day at 07:00 and is sent to the contacts set in **Settings ›
Integrations › Channels**. See [Briefs](/face/user-guide/briefs).

## Briefs fired by public events

A brief can use the trigger **When a relevant public event happens**. The managed runner
polls public sources (GDELT and the US Federal Register), scores each event against the
tables and columns of your own data, and a relevant event fires the brief with
questions inferred from it. Each event is shown with its publisher, licence, time and
link, the terms of your data it matched, the questions and who wrote them, and the
answers.

The topics FACE matches against your data are tariffs, customs, sanctions, labour
actions, retail regulation and fuel taxes. On Briefs, **Check public events now** polls
the sources on demand and lists the public events relevant to your data. The Map view
of **Actionable Twins** lists the relevant events that name a place at one of your
located sites, and the events that name no place on the map.

## Returns and disposition

For returns, FACE reads the return window, quantities and restocking terms from your
contracts and proposes one of four dispositions: restock, refurbish, recycle or
landfill. It assumes no restocking percentage, refund fraction or return window the
documents do not state. See [Returns](/face/user-guide/agent-returns).

## What is not built

- There is no hazardous-goods play or persona, and no starter question written for these goods.
- FACE has no rule set for dangerous-goods acceptance by transport mode (ADR, RID, IMDG or 49 CFR). Rules you add under **Why** are your own.
- FACE does not look up or validate facility licences, waste codes or disposal certificates. They exist for FACE only as rows in your own systems.
- There is no case-file page. Ask for a case in words.
- Sensor readings reach FACE through your sensor connections; see [Live sensing and vision](/face/user-guide/live-sensing).
