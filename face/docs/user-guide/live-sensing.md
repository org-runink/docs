---
type: Guide
title: "Live sensing and vision"
description: "Cameras, sensors, field readers and devices are connection types: an admin connects them under Data sources, and each one's card on the Ask page (How FACE knows this › Connections)."
tags: [face, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/user-guide/live-sensing/"
---

# Live sensing and vision

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Cameras, sensors, field readers and devices are **connection types**: an admin connects
them under **Data sources**, and each one's card on the
Ask page (**How FACE knows this › Connections**) opens its live view with that
connection already chosen. See [Ask](/face/user-guide/ask).

| View | What you see | Status |
| --- | --- | --- |
| **Live sensors** | What the always-on sensor connections are hearing, the candidate findings their detectors raised and, for admins, the health of the ingest path. | Built; needs a sensor connection. |
| **Field reader** | A live view of a handheld field reader carried around a yard, a dock or a cold store. | Built; needs a field-reader connection. |
| **Surveillance** | Camera feeds graded frame by frame (**Threat Detected** or **No Threat Detected**), sensor cueing and the event feed. Photos taken with **Camera Input** on Ask are listed under **Captured media**. | Built; needs a camera connection. |
| **Devices** | The devices a device connection reported. | Built; needs a device connection. |
| **Store interest** | For a shop floor: visitors per zone and hour as a heatmap, and layout suggestions a person approves. | Built; off until an admin enables it per camera and records the privacy checklist. |
| **Receipt reading** | Text and fields read off a photographed paper receipt on Ask. | Built; see [Ask](/face/user-guide/ask). |

## What these views show

- A reading with no stated value shows the fault, not a number.
- An empty list says why it is empty.

## Store interest is aggregate only

Store interest shows aggregate counts only and never identifies anyone. An admin turns it on camera by
camera, draws the zones and records a privacy impact checklist; its suggestions become
cards a named person approves on **Actionable Twins**.

How frames are graded and located is in **Vision & CCTV**.
