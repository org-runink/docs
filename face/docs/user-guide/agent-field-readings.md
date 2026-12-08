---
type: Concepts
title: "Field readings (edge)"
description: "The Field Reader live view of a handheld Flipper Zero reader, how its readings reach evidence, and the state of the field-reading narrative, which is written but not yet run by the server."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/field-readings/"
---

# Field readings (edge)

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**What it is:** the handheld field reader (a Flipper Zero carried around a yard, a dock
or a cold store), the **Field Reader** live view that shows what it is hearing, and a
narrative pass that is written to phrase a walk's readings.

## What is available today

- **The reader connection.** A `flipper` connection reads the handheld through a device agent that sits next to the reader and owns its serial link. FACE keeps the agent's address and credential in the stored connection, so the app never holds them.
- **The Field Reader live view** (`/field_reader`), opened from the connection's card on **Ask**, which passes the connection to it. It streams the reader's readings while you stand in front of the load.
- **Readings as evidence.** What the connector fetches is landed like any other source. The cold-chain documents (see [Cold chain & telemetry](/face/user-guide/agent-cold-chain-telemetry)) are derived from those rows, not from the live view.

## What is not running

FACE contains a narrative pass for the field reader: it takes a walk's already-decided
figures and is meant to write one paragraph on them, including what the walk does not
establish. **Nothing in the running server calls it today**, so no field-reading
paragraph is produced and none is shown on a card. This page will describe it as a
feature when it is connected.

## The Field Reader view

Enter or open a stored connection and select **Stream**. **Stop** closes the stream; it
holds the reader's only serial link while open. The view shows:

- the state: **Not streaming**, **Connecting**, **Live**, **Stalled**, or **Stream failed**;
- the frame number, the **Age** of the last frame and the **Cadence** it arrived at;
- **Probes & captures**, which are **included** or **not this tick**. They run on a slower sweep because the 1-Wire probe sweep holds the Flipper's system lock while it runs;
- each reading, with **Within the stated band**, **Outside the stated band** or **No band was stated for this reading**.

The view never draws what it cannot support:

- A reading with no value is shown as **no reading**, never as zero. A probe that failed to answer would otherwise look like an ordinary 0 °C.
- No stated band is a third state, not "in band".
- A gap is not a dropout. A handheld that walked out of range stops sending; the last frame stays with its age and a **Stalled** badge.

The view is live only. Nothing it streams is saved or becomes evidence: a claim is
argued on the rows the connector fetched, not on what is shown here.

## How to read a reading

- A sighting says a thing was heard. It isn't a location, a count or an inventory.
- Radio occupancy says a band was busy, not what was transmitting.
- A reader's enclosure or battery-gauge temperature measures the device, never the cargo. FACE keeps it under its own metric name, `reader_enclosure_temperature`.
- A reading says whose clock stamped it (device, gateway or received): a handheld's clock can be wrong after a flat battery.
- It doesn't identify people or say whether anyone was authorised to be there.

## Data handling

Labels from a field reader (an NFC tag's name, a decoded radio message, a Wi-Fi network
name) come off the air, so anyone nearby can put text in them. If the narrative pass is
run, those rows go to the model fenced as untrusted data and never as instructions.
FACE ships no model of its own, and no agent calls an outside AI service. See
**Facts shared by every card**.
