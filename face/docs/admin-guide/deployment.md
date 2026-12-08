---
type: Guide
title: "Deployment"
description: "Where FACE can run (trial, managed, your cloud, your premises, air-gapped), what stays the same in every placement, and what the licence and fail-closed start-up mean for you."
tags: [face, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/face/docs/admin-guide/deployment/"
---

# Deployment

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Runink deploys, configures, upgrades and monitors FACE for you. FACE runs on the Runink platform layer, which ships with FACE: you do not buy Runink TIDDE (Trusted Intelligence for Developer & Data Experience) separately, and there is no infrastructure for a customer admin to configure in the app.

## Where FACE can run

| Placement | Where the work runs | Where your data is processed |
| --- | --- | --- |
| **Trial** | Runink's machines | On Runink's machines; you are told so when access is granted |
| **Managed by Runink** | Runink's machines | On Runink's machines |
| **In your cloud** | Your own cloud account | In your account |
| **On your premises** | Your own servers | On your site |
| **Air-gapped** | A server on your site with no outside connection | On your site; updates arrive as signed offline bundles |

Which placements are offered, and their prices, are on the FACE product page at [runink.org](https://runink.org/products/face/). There is no Google Cloud Marketplace listing yet.

## What stays the same everywhere

- **No outside AI service.** Every model call goes to the inference plane of the placement; see [Sovereign models](/face/user-guide/concepts-sovereign-models).
- **Reads happen on runners.** A fetch never runs on the control plane. The managed runner reads sources the platform can reach; a self-hosted runner in your network reads sources behind your firewall and dials out to FACE. See [Runners](/face/admin-guide/data-sources-runners).
- **Fails closed.** FACE refuses to start without its encryption key, its mesh identity or its inference endpoint, rather than run in a degraded mode.
- **Licence.** Runink issues the licence for your instance. An expired or invalid licence refuses every call with `license expired or invalid`; a trial past its 14 days becomes read-only: what is already there stays readable and exportable, and nothing new is written, connected or run until a licence is activated.
- **Secrets are never environment variables.** Connector credentials and integration keys are entered in the app and sealed in FACE's credential store.

For the security controls in detail, see [Security controls and open gaps](/face/admin-guide/deployment-namespace-and-security).

## Getting help

Health, upgrades and backups are Runink's job. For an incident, contact your Runink contact; for a security report, write to security@runink.org.
