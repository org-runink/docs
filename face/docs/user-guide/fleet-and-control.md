---
type: Guide
title: "Routes, fleet and the twin map"
description: "FACE places each asset where your fetched data says it is, proposes route changes for a person to approve, and gives approved suppliers a portal for their own orders."
tags: [face, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/user-guide/fleet-and-control/"
---

# Routes, fleet and the twin map

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE places each asset where your fetched data says it is and proposes route changes
for a person to approve. Supplier contacts can see and answer their own orders in a
supplier portal.

## The map

**Actionable Twins › Map** shows each asset at the position its data states, with its
pending decisions, site plans and twin entities. Route proposals and vehicle cards open
over the map. Routes are computed by FACE itself from positions it already holds; no
outside routing service is called. The basemap is served by FACE from map data shipped
in its own image, so the map needs no outside tile server.

## Supplier tiers and the supplier portal

**Supplier tiers** show who supplies whom. Approved supplier contacts can sign in to a
supplier portal that lists only the orders addressed to their own party; every change a
supplier makes (a confirmation, a new date or quantity, a document, a sub-supplier)
arrives as a proposal card that a named person approves. Nothing a supplier does
changes your data by itself.

An admin links a contact to a supplier party; the link alone grants no sign-in. The
platform must also have approved that address as a supplier of the same party. There
is no self-sign-up and no guest link. See [Access and the trial](/face/admin-guide/access-and-trial).

**Status:** built; supplier sign-in needs Runink to approve each supplier contact.
