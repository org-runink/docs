---
type: Guide
title: "FACE overview and availability"
description: "FACE by Runink (Fulfilment Autonomous Claims Engine) takes the chasing out of logistics claims and exceptions. Today a shortage, a warm reefer or an overbilled accessorial is found."
tags: [face, user, overview]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/face/user-guide/overview-ref/"
---

# FACE overview and availability

**FACE** by Runink (*Fulfilment Autonomous Claims Engine*) takes the chasing out of
logistics claims and exceptions. Today a shortage, a warm reefer or an overbilled
accessorial is found by someone reading across the warehouse system, the telematics
feed and the paperwork, often after the claim window has closed. FACE connects to the
systems an operation already runs (warehouses, ERPs, telematics, sensors, cameras),
finds those cases, and hands a person the answer, the evidence and the drafted decision
to approve.

**Who uses it:** operations, finance and claims teams in logistics, fulfilment and
field operations, and the admins who connect their systems.

The models FACE reasons with are served by an inference plane the deployment configures:
Runink's machines on a trial or when Runink runs FACE for you, your own servers when
you host it. FACE calls no third-party AI service.

## Availability

> **Note:** FACE is **not generally available yet**. What exists today:
> 
> - **Built:** the web app (the cockpit these pages describe), the gRPC API, the data connectors and the agents.
> - **Mobile apps:** these pages describe the web app only.
> - **Access:** by approval only. A trial lasts 14 days, then the workspace is read-only; access is granted by Runink. See [Access and the trial](/face/admin-guide/access-and-trial).

Runink FACE is sold separately from Runink's other products: Runink TIDDE (Trusted
Intelligence for Developer & Data Experience), Runink PULSE (Prescriptive Unified Lead
& Social Engine) and Runink LUNA (Lifestyle Understanding & Navigation Assistant). Plans and prices are on the product
page at [runink.org](https://runink.org/products/face/).

- **What FACE is**: The journey: Ask, Briefs, Options, Why and Actionable Twins.
- **Use case: dangerous goods and luxury assets**: Track, reclaim and validate distressed goods on the quickstart estate.

## Where to go next

| If you are… | Read |
| --- | --- |
| New to the vocabulary | **Concepts** |
| Assessing how FACE is built and secured | **Architecture** |
| An operator or analyst using FACE day to day | **User guide** |
| Connecting systems or managing your organisation | **Admin guide** |
| Integrating or extending FACE | **Developer guide** |
