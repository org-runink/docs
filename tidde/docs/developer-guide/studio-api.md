---
type: API Reference
title: "TIDDE Studio API reference"
description: "The TIDDE-side contracts with TIDDE Studio: the capabilities endpoint, the Studio link parameters, the Studio gRPC-web services and the HTTP routes the canvas uses. Studio runs inside the TIDDE console."
tags: [tidde, developer, apis-cli-mcp]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "APIs, CLI & MCP"
x-runink-order: 15
resource: "https://docs.runink.org/tidde/docs/developer-guide/forge-api/"
---

# TIDDE Studio API reference

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

These are the TIDDE-side contracts with TIDDE Studio (Build › Canvas). Studio's services (`forge.v1`) run inside the TIDDE console and are served on the console's own same-origin gRPC-web endpoint, on the console session, like every other console service. There is no separate Studio service, no `forge-system` namespace and no proxy in front of it (`grpc/operators/tidde/internal/console/forge_studio.go`).

`/forge/` and every path under it is unrouted and falls through to the console shell like any unknown path, so the only door to Studio is the console's own, behind the Studio write gate below (`removed_endpoints_test.go` keeps it that way).

## Who may write to GitHub

Studio acts as a named person on GitHub and in its audit log, so every Studio method needs a signed-in person, including on a console with no sign-in configured (which refuses with a sentence naming `GOOGLE_CLIENT_ID` and `CONSOLE_ADMIN_PASSWORD`). Subscribers are refused like every platform page.

The RPCs that write to GitHub are `ForgeService.CreateApp`, `ForgeService.RequestChange` and `ProjectService.ApproveChat` (and the deprecated `ChatService.ApproveChat`). They fail closed, decided by `forgeWriteDecision`:

1. `FORGE_OWNER_EMAIL` set: it alone decides (comma-separated e-mails or `@domains`); a caller not named is refused.
2. Unset, `TIDDE_PLATFORM_ADMIN` set: only the administrator it names.
3. Both unset: nobody.

Unset does not mean everyone here, unlike the console's other administrator lists. Reads and Studio-local writes (`ProposePlan`, `SetDraft`, chat create and append, which touch only Studio's own storage) stay at the platform tier. The studio re-checks the decision itself, so a write that reached it any other way is refused there too.

## GET /api/forge-studio: what the studio can do for you

A read, behind a console session, for platform users only (`forge_studio_status.go`). It returns one entry per capability, each with the setting that decides it and, when it is missing, the console's own sentence:

```json
{
  "githubWrites": {"available": false, "variable": "FORGE_OWNER_EMAIL", "reason": "…"},
  "githubApp":    {"available": true, "variable": "TIDDE_GH_APP_ID", "org": "<github-org>"},
  "planner":      {"available": true, "variable": "INFERENCE_REMOTE_URL"}
}
```

| Capability | Missing when | Effect |
| --- | --- | --- |
| `githubWrites` | the write gate above refuses the caller: neither `FORGE_OWNER_EMAIL` nor `TIDDE_PLATFORM_ADMIN` names them, or the console has no sign-in. `variable` names the setting that decided | Studio will not create repositories, file work or approve chats for you. The same predicate gates the write RPCs, so the page and the gate cannot disagree |
| `githubApp` | the console's GitHub App credentials are not set (`TIDDE_GH_APP_ID` and `TIDDE_GH_APP_PRIVATE_KEY`, or the unprefixed names), or the organization the App resolved to at startup failed. `org` names where repositories go when it is available | Studio cannot create repositories or read the organization's apps |
| `planner` | `INFERENCE_REMOTE_URL` is unset, or the model router does not answer | the planner cannot propose a plan |

The router check reuses the console's cached model-endpoint probe (`GET /v1/models`) and never makes a completion. Nothing on this endpoint calls GitHub: `githubApp` says whether the credentials are configured, not whether GitHub accepted them. Studio shows one notice per missing capability above the canvas.

Studio reads each app's build state from its `core/ci` commit status (`internal/forge/ghforge/coreci.go`). Work it files on GitHub carries the `forge` label.

## Studio link parameters

The link the console hands Studio, as `/forge/?…`: the path is only the carrier, the canvas reads the parameters (`flutter/lib/features/forge/models/forge_command.dart`, `flutter/lib/features/forge/studio/app/link_prefill.dart`). Values are percent-encoded, spaces as `%20` and never `+`, and appear in a fixed order: `chat`, `app`, `panel`, `cmd`.

| Param | Meaning |
| --- | --- |
| `chat` | The chat (a project) to open: a Studio chat id (`c-` plus 16 hex digits, or `repo-<app name>`), or `new` for an empty chat. View state: Studio keeps it, so a reload shows the same chat |
| `panel` | The side panel to open: `components`, `draft` or `details`. View state |
| `app` | Legacy, from before chats: an app name (`^[a-z0-9][a-z0-9-]{0,99}$`), which Studio opens as the one-lane chat `repo-<name>`. Kept so old links work; the console sends `chat` |
| `cmd` | A command Studio prefills into its console and never sends: the person pressing send is the approval. Studio strips it from its address after reading it and caps it at 8000 UTF-8 bytes. Control characters other than tab and newline are dropped |

Console deep links: `/?tab=forgeStudio&chat=<id>` (and the legacy `&app=<name>&panel=<panel>`). An unknown or malformed value is ignored.

## Studio gRPC-web services

Registered on the console's gRPC-web server (`grpc/operators/tidde/internal/forgeapi/proto/forge/v1`):

| Service | Methods |
| --- | --- |
| `IdentityService` | `WhoAmI` |
| `ForgeService` | `CreateApp` (stream), `RequestChange` (stream), `ListApps`, `GetApp`, `ListIterations`, `ProposePlan`, `GetPlan` |
| `ProjectService` | `GetProject`, `SetDraft`, `ApproveChat` (stream) |
| `ChatService` (deprecated) | `ListChats`, `GetChat`, `CreateChat`, `AppendMessages`, `SetDraft`, `ApproveChat` (stream) |

The planner calls the console's one inference client, labelled `forge-planner`. A plan decodes in its own goroutine, one at a time: a second concurrent plan is refused as `ResourceExhausted`. Studio keeps its own sealed storage root, separate from the console's tables.

## HTTP routes of the canvas

| Route | Purpose | Gate |
| --- | --- | --- |
| `GET /api/forge-studio` | capabilities (above) | session, platform |
| `POST /api/forge-mcp` | the knowledge-graph tools, see [TIDDE Studio API reference](/tidde/developer-guide/studio-api) | session, same-origin |
| `GET /api/forge-delete?chat=<id>[&owner=<email>]` | what deleting an application would remove; changes nothing | session |
| `POST /api/forge-delete` | `{chat, owner?, confirm, runId?}`: delete the application after the typed name is confirmed exactly; progress follows `GET /api/audit-runs?audit=forge-delete&run=<id>`; each step is audited as `forge.delete.<step>` | session; only an administrator may delete another person's application; repository deletion needs the write gate (`forge_delete.go`) |
| `GET /api/forge-documents` | the documents ingested and their documented mapping edges, plus what could not be read | session |
| `POST /api/forge-documents` | multipart field `file`: ingest one `.docx` (at most 10 MiB; at most 20 documents and 400 edges kept) | write gate, same-origin |
| `DELETE /api/forge-documents?id=<id>` | erase one document's edges | write gate, same-origin |
| `GET /api/forge/projects/<project>/contracts` | the lane data contracts of a project repo | session, platform |
| `GET /api/forge/projects/<project>/activity` | the repo's recent commits and pull requests, mapped to lanes | session, platform |
| `POST /api/forge/projects/<project>/intake` | read uploaded documents and propose mappings and questions | write gate, same-origin |

**Documented is never observed.** Edges from an ingested document are stored under their own key beside the observed lineage, carry `provenance: "documented"`, `observed: false` and `verified: false`, and `GET /api/data-lineage` does not read them. A row the extractor cannot read with certainty is listed in `unreadable[]` with its place and reason and is not an edge. A document whose edges do not fit the budget is refused whole (`forge_documents.go`). The audit trail records identifiers and counts only.

### The project routes (Rust console)

The three `/api/forge/projects/` routes are implemented in the Rust console (`rust/crates/tidde-console/src/s14a_forge_canvas`, `s14c_forge_intake`), read through the console's GitHub App, and need no Go twin. `<project>` is a repository name in the App installation's organization, `^[a-z][a-z0-9-]{1,38}$`; anything else is `400`.

- `contracts` reads `contracts/<name>.v<N>.yaml` files, checked against the lanes in the repo's `forge.yaml`. Each row carries `name`, `version`, `producer_lane`, `consumer_lane`, `owner`, `refresh`, `path` and `columns` (`name`, `type`). Limits: a file over 64 KiB, more than 100 contracts, or an unknown key makes the whole answer `502` naming the file, never a silently skipped one (`rust/crates/tidde-forge/src/contract.rs`).
- `activity` returns `items` (`kind`, `title`, `ref`, `state`, `url`, `at`, and `lane` when the files touch a lane's folder), newest first, at most 30 (`rust/crates/tidde-forge/src/activity.rs`). An item touching no lane folder carries no lane rather than a guessed one.
- Both answer `503` with a reason when the GitHub App is not configured and `502 {"error": …}` when a repo cannot be read: never an empty list standing in for "could not read". Both add `read_at`.
- `intake` takes `{"files": [{"name", "media_type", "bytes_b64"}]}` (JSON, at most 8 files, 20 MiB decoded in total, 28 MiB body; `.docx` and `.xlsx` source-to-target mappings) and answers `{documents, mappings, questions, note, read_at}`. It only proposes: nothing is filed, committed, sent or stored, macros are refused and formulas are read by their stored result. It is audited as `forge.intake.propose` with counts only. Errors: `403` with no sign-in or a refused write gate or a cross-origin request, `401` with no session, `413` over the limits, `415` not JSON.
