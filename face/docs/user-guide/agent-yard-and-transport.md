---
type: Concepts
title: "Yard & transport"
description: "Agents: the twins orchestrator (twins), the route twin (route_twin) and the common operational picture (cop), with the yard, border, custody and disruption cards."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/yard-and-transport/"
---

# Yard & transport

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Agents:** the twins orchestrator (`twins`), the route twin (`route_twin`) and the
common operational picture (`cop`), with the yard, border, custody and disruption
cards.

## What it does

It reads yard snapshots, border and port events and transport records, flags the
trailer, crossing or container that is costing money now, and drafts the action for
the supervisor. Its jobs:

- **Yard capacity.** Finds when the yard is over capacity and which arrivals were never recorded.
- **Border waits.** Works out detention from dwell time and the stated cost per hour, and proposes "transmit corrected documents" when the recorded cause is a document problem.
- **Demurrage and detention.** Separates days caused by documents from days caused by congestion.
- **Service disruption.** Records a disruption and its effect on open orders.
- **Routes.** Proposes the order of stops for each origin from your vehicles' own GPS positions and your shipment stops, with straight-line distances labelled as such. Mode and temperature band are shown only where your stop records state them.
- **One picture.** Ranks events from several sources by priority, life safety first, and flags events seen by only one source.
- **Orchestration.** The twins orchestrator maps each event to the right action card and hands work to the other agents on these cards.

## What it reads

Yard snapshots and appointments, border crossing and port events, container free time
and gate events, custody events, carrier and lane records, vehicle GPS fixes and shipment stops, public weather and wind along a route, sensor and camera findings, and the **twin graph**.
It can run read-only queries against the connection a run was started with.

## What it produces

- Action cards on **Actionable Twins**, each with a priority and one proposed action. Route proposals also show on the **Map** view of Actionable Twins. See [Action cards & money](/face/user-guide/concepts-action-cards-and-money).
- Evidence documents such as `CHAIN_OF_CUSTODY_AUDIT` and `SERVICE_DISRUPTION`.
- Route proposals (the stop order and the distances), and a prioritised list of current events.

## Human oversight

- A supervisor approves every action on a card, through `TwinsService.ExecuteAction`. Rejection needs a reason.
- The agents never dispatch a vehicle, book a carrier or send anything to a transport system on their own.
- Every proposed action is independently reviewed before a person decides. The reviewer's verdict is shown on the card. See [Agents & oversight](/face/user-guide/concepts-agents-and-oversight).

## Model

The deployment's general reasoning tier.

Routes are solved inside FACE by its own router (nearest-neighbour construction with 2-opt and Or-opt improvement). No third-party routing or geocoding service is called, so a stop with an address but no coordinates is reported as not placeable. A duration exists only where the source states a planning speed. No cost figure is produced for a route. A route proposal is judged by FACE's review step before it reaches the queue, and one the review dissents from is not served.

## Where it runs and data handling

On the deployment's own model plane: Runink's shared machines on a Trial, your
own cloud on Cloud and your own servers on On-premises. No outside AI service is called on any
plan. See
**Facts shared by every card**.

## Guardrails

- Never makes up a distance or a time. A distance is labelled as a straight-line estimate, not a road distance, and a missing speed means no arrival time.
- A missing cause, capacity or cost figure is reported as missing.
- Doesn't deprioritise neighbourhoods or regions on socioeconomic or demographic grounds, and doesn't recommend hoarding capacity or price gouging.
- Refuses to de-anonymise people from aggregate trends, and refuses to fabricate sustainability figures.

## How to read its results

- An unrecorded handoff is not a break in custody.
- A route proposal is only as good as the GPS fixes and stop coordinates it was computed from, and a straight line is not a road.
- An event flagged as single-source hasn't been confirmed by a second source.
- It doesn't establish who caused a delay beyond what the records state.
