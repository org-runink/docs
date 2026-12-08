---
type: Guide
title: "Admin guide"
description: "The Admin guide is for a customer's TIDDE administrators: who may use TIDDE, what it connects to, and how it is set up. The rail footer holds the rows it covers: Admin (only for an admin of the instance in focus) and Settings."
tags: [tidde, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 1
resource: "https://docs.runink.org/tidde/docs/admin-guide/"
---

# Admin guide

The Admin guide is for a customer's TIDDE administrators: who may use TIDDE, what it connects to, and
how it is set up. The rail footer holds the rows it covers: **Admin** (only for an admin of the
instance in focus) and **Settings** (`flutter/lib/core/widgets/nav.dart`, `navFooterTabs`).

- **Access and roles**: Approved accounts, roles, the Admin page, write lists, and how an instance's members reach each app.
- **Integrations › Connections**: Data sources, knowledge ingest, and registering connections.
- **Integrations › Runners**: The managed runner, adding and deploying a self-hosted runner.
- **Personas**: The role you look at TIDDE as, which are on, and the default.
- **Trial and subscription**: What an admin needs to know about the trial and Billing. Prices are on runink.org.

## Settings

**Settings** is one page with these sections (`flutter/lib/features/settings/settings_screen.dart`):

| Section | What it holds | Who sees it |
| --- | --- | --- |
| **User** | who is signed in and how, the session, the instances you may use, **Sign out** and **Sign out everywhere**, appearance, language, legal notices | everyone |
| **Integrations** | **Connections** (`?tab=connections`) and **Runners** (`?tab=runners`); see **Integrations** and **Runners** | platform console |
| **Personas** | **Use this persona**; an admin turns personas on or off and sets the default ("Default for the organisation"). See **Personas** | platform console |
| **Briefs** | recurring briefs Ask TIDDE prepares for you: **Pause**, **Resume**, **Delete** (a deleted brief keeps its send history). A brief is created from the chat | platform console |
| **Chat history** | your earlier Ask TIDDE chats | platform console |
| **Billing** | your subscription and invoices; see **Trial and subscription** | everyone |

A subscriber's Settings has no Integrations, Personas, Briefs or Chat history section.

## Platform settings

On **Admin › Platform settings** (platform console only) an admin sets the GitHub organisation and default repository, the agentic feature gates, the managed repositories the agents work in, and the cloud providers (project and region). GitHub settings need an agent admin; cloud providers need a connection admin; saving is refused otherwise (`flutter/lib/features/admin/platform_settings_view.dart`, `grpc/operators/tidde/CLAUDE.md`). See **Access and roles**.
