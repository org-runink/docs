---
type: Guide
title: "TIDDE Studio"
description: "TIDDE Studio is the studio inside TIDDE that builds web apps and RIVER pipelines, and how TIDDE serves and verifies it."
tags: [tidde, user, tidde-studio]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "TIDDE Studio"
x-runink-order: 50
resource: "https://docs.runink.org/tidde/docs/user-guide/forge/"
---

# TIDDE Studio

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**TIDDE Studio** is a section of the Runink TIDDE console, next to Overview, Agents, DevEx, DataEx and Intelligence: the studio inside TIDDE that builds web apps and RIVER pipelines. In the console's rail the section is labelled **FORGE** and its one row is **New chat**; the code and the repositories it creates use the name `forge` (the `forge` issue label, the `forged` repository topic, `forge.yaml`). TIDDE Studio and TIDDE are one app, and the studio is its canvas-style side: its services run inside the TIDDE console, on the console's own session, and the studio is a console route, the lanes canvas. It has no domain, no OAuth client, no sign-in, no namespace and no service of its own (`grpc/operators/tidde/internal/console/forge_studio.go`). TIDDE also verifies every repository the studio creates.

> **Warning:** **Who may make the studio write to GitHub.** Creating a repository, filing work and approving lane changes are refused unless you are the installation's studio owner. The owner setting is `FORGE_OWNER_EMAIL` (comma-separated emails or `@domains`). When it is unset, the installation's platform admin (`TIDDE_PLATFORM_ADMIN`) alone may write; when both are unset, nobody may. This is deliberately the opposite of the console's other access lists, where unset means every admitted identity. The studio's reads (the studio, the chat history, the planner) need only a TIDDE session.

This section covers the studio as TIDDE serves and verifies it.

- **Chats and projects**: New chat, the Chats history, the Studio, renaming and deleting a project, deep links.
- **Project manifest & pipeline files**: `forge.yaml` spec v1 and what TIDDE checks in `.dsl` / `.herd` files.
- **Central verification (core/ci)**: how TIDDE finds, verifies and reports on every forged commit.
- **Verification profiles**: the web and pipeline profiles, and the `forgecheck` subcommands.
- **Troubleshooting**: capability notices and `core/ci` descriptions: cause and fix.

## How the pieces fit

| Piece | Where it lives | What it does |
| --- | --- | --- |
| Studio | console rail, tab `forgeStudio` | The lanes canvas as a console route, under a page header that names the chat and its project, with a notice for each missing capability (`GET /api/forge-studio`) |
| Chat history | the Studio header's Chats button | The person's recent chats, read from the console's in-process `runink.ui.chat.v1.ChatService`; the rail itself has only "New chat" |
| Studio services | the TIDDE console | Identity, Forge, Project and chat services on the console's gRPC-web server; GitHub writes only for the studio owner |
| Central verification | the `tidde-verify` workflow and its sweep | Verifies every private `forged` repository and posts the `core/ci` commit status |
| Forger | the `tidde-forge-run` workflow | Takes the oldest open `forge`-labelled issue and runs `tidde session` against it. **Disarmed by default** |

**GitHub is the database.** A forged app *is* its repository (topic `forged`). Its work queue is its `forge`-labelled issues. Its build state is the `core/ci` commit status on its default-branch head. TIDDE mirrors none of this.

**One path to file briefs: the studio's.** The console itself files no briefs and creates no repositories (`TestRemovedEndpointsAreNotRegistered` keeps it so).

> **Regrouped rail:** the studio appears in the rail as **Build** (its canvas as Build › Canvas), restyled; its behaviour is unchanged.
