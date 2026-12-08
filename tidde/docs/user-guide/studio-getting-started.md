---
type: Guide
title: "Chats and projects"
description: "New chat, the Chats history and the studio: one chat is one project, with deep links and what happens after a brief is filed."
tags: [tidde, user, tidde-studio]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "TIDDE Studio"
x-runink-order: 50
resource: "https://docs.runink.org/tidde/docs/user-guide/forge/getting-started/"
---

# Chats and projects

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

TIDDE Studio is the last category of the Runink TIDDE console rail (labelled FORGE). It has exactly one tab, **Studio** (`forgeStudio`). Under the section label the rail has one row, **New chat**; the Studio's header carries a **Chats** button that opens the **chat history**.

## Before you start

- **Use the web console.** The studio is a console route that talks to the console's own gRPC-web endpoint, which only a browser build reaches. Any other build shows "The FORGE studio opens in TIDDE's web console" and does not draw an empty pane.
- **Sign in to TIDDE.** Every studio call needs a TIDDE session, and the console must have sign-in configured: the studio acts as a named person on GitHub and in its audit, so it needs a signed-in email. There is no separate studio sign-in.
- **Nothing to deploy.** The studio runs inside the TIDDE console, so there is no studio service, namespace or key to wire. What can be missing is a capability: GitHub writes need the studio owner setting to name you, repositories need the console's GitHub App credentials, and planning needs the model router. The Studio says which, above the canvas. See **Troubleshooting**.

## One chat = one project

A studio **chat is a project**. A project is **one repository**, and each component is a **lane**: a folder that is either a RIVER pipeline or a web app. The lanes are declared in **`forge.yaml`** at the repository root.

The rail and the Studio header give you:

1. **New chat**. This opens the studio on a new, empty chat (`?chat=new`).
2. **Chats** (the button in the Studio header). It opens a list of the person's recent chats, newest first, each with a title and an age, plus a **Show all** control. A row's tooltip reads "Project <name>" or "Not created yet", then the lane count, then "App made before chats" for a repository imported as a one-lane chat.

The list is kept in the studio's own sealed store, per person. The console reads it with `runink.ui.chat.v1.ChatService/ListChats` over its own gRPC-web endpoint, on your TIDDE session.

The list has three distinct states, and each draws differently:

| State | What you see |
| --- | --- |
| Still reading | A loading state |
| Unreadable | The reason, and a retry |
| Read, no chats | An empty list. Start with **New chat** |

## Open the studio

1. **Choose a chat.** Click **New chat**, or open **Chats** and click a recent chat. The console hands the studio a new `?chat=` value, and the studio opens that chat.
2. **Read the header.** Above the canvas, the page header names what the studio is showing, following the chat the canvas says it shows:
   - for a chat that belongs to a project: the chat title, then "Project <name> · one repo, a folder per lane";
   - for a new chat, or one with no project yet: "Nothing is created until you approve it in the console.";
   - while the studio has not yet reported which chat it opened: "Opening the chat…".
3. **Work in the studio.** Everything inside the canvas is the studio. It carries no menu of its own: its options live in TIDDE's rail. Nothing is created until you approve it. The same Ask TIDDE assistant is available on this page and speaks the studio's commands (chips and the ⋮ menu).

## Rename or delete a project

Both are on the project page (`flutter/lib/features/forge/studio/app/project/`, `grpc/operators/tidde/internal/console/forge_delete.go`).

- **Rename the project** changes the display name only. Once the repository exists it keeps its name, so clones, links and the `core/ci` statuses keep working: the studio refuses to change a project's name after its repo exists. Before the repository exists, naming the project sets the repository name. Titles are capped at 120 characters.
- **Delete application** (also offered from the recent chats) first shows what would go, then asks you to type the application's name exactly: the typing is the approval. A draft has no repository, so deleting it touches no repository. A repository is deleted only when the studio owner setting names you and the repository is provably the studio's own. Only a session admin may delete another person's application. Each step is written to the audit chain (`forge.delete.<step>`) and shown live.

## Deep links

You can link straight to a chat:

```text
/?tab=forgeStudio&chat=<id>
/?tab=forgeStudio&chat=new
```

A chat id must match the studio's shape, `c-` followed by 16 hex digits, or `repo-<app name>`. Anything else is dropped. The old tab names `forgeApps` and `forgePipelines` are retired, and both redirect to `forgeStudio`. The studio link also takes `?panel=` (opens the side panel) and `?cmd=` (prefills the composer, never sends).

## What happens after a brief is filed

The studio files a brief as a `forge`-labelled issue in the forged repository. TIDDE consumes that queue with the **forger** (`.github/workflows/tidde-forge-run.yml`):

- It runs on the schedule `51 3,7,11,23 * * *` (UTC: four times a day, outside US Eastern business hours) or by `workflow_dispatch`. It takes the **oldest** open `forge` issue in the org, relabels it `forge:running`, and runs `tidde session start --repo <owner/name> --issue <n>` against it.
- If a PR comes out, the issue gets `forge:done` and a comment linking the **draft** PR. If not, it gets `forge:failed` and a comment saying why. A failed issue is not retried automatically: re-add the `forge` label to requeue it.
- The session verifies at the `build` tier. It rises to `test` only when the runner's sandbox is available, and the comment says which tier ran.
- The forger never merges, deploys or touches `main`, and handles one issue per run.

> **Warning:** **The forger is disarmed by default.** To arm it, set the Actions variable `TIDDE_FORGE_ENABLED=true`, or set `{"name":"forger","enabled":true}` in the console's agent controls. The variable wins over the console, and with neither the default is disarmed. A disarmed run reads nothing and writes nothing, and its step summary says "Forger is DISARMED". See [Agent fleet](/tidde/user-guide/agents-fleet).

Every push to a forged repository is then verified centrally. See [Central verification](/tidde/user-guide/studio-deployment-guide).
