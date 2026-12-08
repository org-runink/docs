---
type: Guide
title: "FACE Documentation"
description: "FACE by Runink (Fulfilment Autonomous Claims Engine) is Runink's sovereign operational-intelligence product: it connects to your warehouses, ERPs, telematics, sensors and cameras."
tags: [face, user, overview]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/face/"
---

# FACE Documentation

*FACE by Runink (Fulfilment Autonomous Claims Engine) is Runink's sovereign operational-intelligence product: it connects to your warehouses, ERPs, telematics, sensors and cameras, reasons over them with models Runink runs for you or that you host (never a third-party AI service), and produces auditable recommendations and evidence documents.*

**Sovereign AI · zero third-party LLM**

**Operational intelligence on your own data, with no third-party AI**

FACE connects to the systems your operation already runs, reasons over them with sovereign models you host, and hands people auditable recommendations and evidence.

**Read the overview**

- **Ask → Briefs → Options → Why → Actionable Twins**: Ask a question and get the answer first, have briefs ask it for you, compare the options, see why, and approve the drafted decisions.
- **Connect your estate**: Cloud warehouses and databases, enterprise SaaS, files and object storage, telemetry over MQTT, RFID, GPS and Modbus, and RTSP/ONVIF cameras, through runners that can sit inside your network.
- **Security & trust**: Authenticated, role-checked requests end to end; mutual TLS between platform services; sealed storage; write-only credentials; and no third-party AI service: models run by Runink for you, or hosted by you.
- **Evidence, not guesses**: Evidence documents grounded in your records, and a clear 'could not look' whenever FACE could not see.
- **User guide**: Every capability in the app: Overview, Ask, Briefs, Options, Why, Actionable Twins, live sensing, voice and Settings.
- **Admin and developer guides**: Access, data sources and runners for admins; the gRPC API and connector model for developers.

---

## Documentation

**FACE by Runink: Fulfilment Autonomous Claims Engine.** Logistics and fulfilment teams
lose money and hours to shortages, damaged loads, missed claim windows and carrier
invoices that don't match the contract. FACE connects to the systems you already run,
finds the cases, and drafts the claim, the evidence and the next step for a person to
approve. FACE is not generally available yet; see the [Overview](/face/user-guide/overview-what-is-face) for what is
built and what is not.

- [Overview](/face/user-guide/overview-what-is-face): What FACE is, who uses it, and its availability.
- [Concepts](/face/user-guide/concepts): The vocabulary, and how results are produced.
- [Architecture](/face/developer-guide/architecture): Components, the pipeline, where data goes, and security.
- [User guide](/face/user-guide/user-guide): Every capability in the app, page by page.
- [Admin guide](/face/admin-guide/deployment): Access, the Admin page, data sources and runners.
- [Developer guide](/face/developer-guide/developer-guide): The gRPC API, the connector model, and extending FACE.

## Conventions in these docs

- Names of settings, RPCs and messages on screen are copied from the product exactly.
If a page and the product disagree, the product is right. Please tell us.
- Every analysis page ends with a **Reading the results** note, and every security
page with the **scope** of its controls. Read those notes as carefully as the rest.
