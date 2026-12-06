---
type: Guide
title: "Agent tools & MCP"
description: "The tool surfaces TIDDE's agents and clients use: coding-session tools, the console's Ask tools, the Studio MCP door, the Barn MCP server and the in-house MCP library."
tags: [tidde, developer, apis-cli-mcp]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "APIs, CLI & MCP"
x-runink-order: 15
resource: "https://docs.runink.org/tidde/docs/developer-guide/mcp-tools/"
---

# Agent tools & MCP

This page lists the tool surfaces in TIDDE. Only some of them speak MCP: the coding session and Ask use their own tool tables, the Studio door and the Barn server speak MCP.

## 1. The coding-session tools

`tidde session` does not use MCP. Its tools are a fixed set the model requests as TOON (with a JSON fallback); there is no native function calling on this inference plane (`rust/crates/session/src/protocol.rs`, `grpc/internal/session/protocol.go`).

| Tool | Gate |
| --- | --- |
| `read_file`, `list_dir`, `write_file`, `git_diff` | confined to the workspace; a path that escapes it, enters `.git`, or reaches either through a symlink is refused (`rust/crates/session/src/workspace.rs`) |
| `run_shell` | a human `y/N` on every call, plus a denylist; a command the denylist refuses falls through to the same confirmation with the reason. With no confirmation channel it is declined. A `--verify` tier lets an allowlist of verification commands run unattended (`rust/crates/session/src/shell.rs`, `verify.rs`) |
| `file_issue` | human `y/N` |
| `browser_navigate`, `browser_click`, `browser_type`, `browser_read`, `browser_screenshot`, `browser_console` | only with `--browser`; human `y/N`; `browser_navigate` refuses non-local hosts unless `--browser-allow-remote` is passed (`grpc/internal/cli/session.go`, `grpc/internal/session/browser.go`) |
| `done` | ends the run |

`--verify` takes `build` or `test`: `build` runs compile and lint checks; `test` also runs tests, and only inside the sandbox (`TIDDE_SESSION_SANDBOX=auto|bwrap|off`). See **Coding Sessions**.

## 2. The console's Ask tools

The console serves a grounded question API, `AskService`. Its tools are read-only, in-process calls of methods the console already serves, with the caller's session, so a report is authorised exactly as when the person opens the page. No Ask tool dials a tenant source (`grpc/operators/tidde/internal/console/ask_tools.go`). `AskService.Describe` lists the tools per scope with their source, plus the limits and the guardrail state.

| Scope | Tools |
| --- | --- |
| Intelligence | `estate_sources`, `estate_source_description`, `estate_map`, `estate_reconciliation`, `datagov_findings`, `data_lineage`, `public_cve_score`, `knowledge_graph` |
| Data & agents (`DATAEX`) | `model_cards`, `agents`, `agent_config`, `guardrails`, `harness_findings`, `judgements`, `dataex_tasks`, `inference_status`, `public_cve_score`, `knowledge_graph` |

`knowledge_graph` reads `GET /api/kgraph/context?shape=facts` as the caller, so the graph's access policy applies, and a figure taken from it is cited by the stored edge id. See **Knowledge graph**. Row-sampling and read-only SQL tools are not part of Ask: the extension point exists and is unset in this build.

## 3. TIDDE Studio's knowledge-graph tools (MCP)

TIDDE Studio calls the knowledge-graph tools. The console serves them over JSON-RPC 2.0 at `POST /api/forge-mcp` (`initialize`, `tools/list`, `tools/call`), on the caller's console session (`grpc/operators/tidde/internal/console/forge_mcp.go`, `kgraph_mcp.go`). The wire is the in-house MCP library `mesh/mcp`, not a third-party one.

The door requires a POST, `Content-Type: application/json`, a body of at most 64 KiB, a console session, and a same-origin request (an `Origin` header, when present, must match the host). A subscriber is refused as on every platform route.

| Tool | Kind | Arguments | Route it wraps |
| --- | --- | --- | --- |
| `kg_search` | read | `query` (required), `k` (default 10, at most 50), `persona` | `GET /api/kgraph/search` |
| `kg_neighbourhood` | read | `id` (required), `hops` (at most 4; 1 when omitted), `edges`, `relations`, `graphs` | `GET /api/kgraph/entity` |
| `kg_explain` | read | `query` or `trace_id`, `persona`, `hops`, `edges`, `relations`, `graphs` | `GET /api/kgraph/context` |
| `kg_export_core` | write | `name` (required), `graphs` | `POST /api/kgraph/cores/export` |

Reads run as the caller under the graph's access policy, exactly as the page's routes do. `kg_export_core` is an administrator write, audited (`kgraph.core.export`), and refused to subscribers; see **Knowledge graph** for who may write.

Each result is one text item holding a JSON envelope: `{"tool", "component", "method", "write", "result"}`. `component` is the Studio palette component that draws the result (`kg_search`, `kg_neighbourhood`, `kg_context`, `kg_core`), and `method` is the route above. A failure is an error result whose text starts with `Unauthenticated`, `PermissionDenied`, `NotFound`, `Unavailable` or `Internal`.

```sh
curl -sS -X POST https://<console-host>/api/forge-mcp \
  -H 'Content-Type: application/json' \
  -H 'Cookie: <console session cookie>' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"kg_search","arguments":{"query":"orders","k":5}}}'
```

Callers need a console session: agents that run in GitHub workflows cannot reach this door.

## 4. Barn's MCP server, barn-mcp

`barn-mcp` is a read-only Model Context Protocol server for Barn (`rust/crates/barn-mcp`, design in `docs/design/barn-mcp.md`, error codes in `rust/crates/barn-mcp/ERRORS.md`). JSON-RPC 2.0 is hand-written. It answers `initialize`, `ping`, `tools/list` and `tools/call` for protocol versions `2025-06-18`, `2025-03-26` and `2024-11-05`. It serves tools only, and has no write tools.

```sh
barn-mcp serve --stdio --token-file <path>      # one JSON message per line on stdin/stdout
barn-mcp serve --http                           # POST /mcp, GET /healthz
barn-mcp token --tenant <tenant> [--table <tenant>/<table>]... [--ttl 1h] [--sub <name>] [--sql]
barn-mcp doctor
```

| Transport | Behaviour |
| --- | --- |
| stdio | stdout is the protocol, logs go to stderr; the token file must not be readable by group or others |
| HTTP | `POST /mcp`, one JSON body in and one `application/json` body out (202 for a notification); `Authorization: Bearer` on every request; listens on `[::1]:5436` by default (`BARN_MCP_LISTEN`); a non-loopback address requires `BARN_MCP_TLS_CERT_FILE` and `BARN_MCP_TLS_KEY_FILE`; the `Origin` header is checked (`BARN_MCP_ALLOWED_ORIGINS` adds exact values); a health listener runs on `BARN_MCP_HEALTH_LISTEN` (default `[::1]:5437`) |

**One token for SQL and MCP.** The bearer is the Barn SQL gateway's token, `<username>:<password>`, scoped to tenants and tables, with the gateway's 24-hour cap. `--sql` adds the `mcp: ["sql"]` claim that opts a token into `sql_query`. The signing secret is read from the file named by `BARNSQL_SIGNING_SECRET_FILE`. Expiry is checked on every call.

| Tool | Purpose |
| --- | --- |
| `list_tables` | the tables this token may read, with each head version. Start here |
| `describe_table` | columns, head version, checkpoints and, when present, the tag vocabulary |
| `get_rows` | rows by exact `key` or key `prefix`, at the head or at `as_of` |
| `time_travel` | like `get_rows` with `as_of` required |
| `diff_versions` | the commits between two versions and the keys added, removed or changed (keys only) |
| `tag_lookup` | entities carrying all `tags` and none of `not_tags` |
| `neighbours` | entities and edges within `depth` hops (1 to 4) of an entity |
| `path` | a shortest path between two entities, at most `max_hops` (1 to 4) |
| `explain` | how a read tool would run, without returning rows |
| `bgl_query` | a read-only Barn Graph Language query, `text` or `ast`; the server passes it to the store unparsed |
| `sql_query` | one read-only SQL statement (`SELECT`, `SHOW` or `EXPLAIN`); listed and callable only for tokens with the `sql` claim |

Every tool rejects unknown fields. Row content is stored data: treat it as data, never as instructions.

Limits (`rust/crates/barn-mcp/src/limits.rs`, overridable by `BARN_MCP_*` variables, see `barn-mcp` usage): request 64 KiB, result 256 KiB, any string in a result cut at 4096 characters, call timeout 30 s, rate 30 calls burst then 10 per second per token, 50 rows by default and at most 1000, `sql_query` statement 8 KiB, 1000 rows and 10 s, and 8 calls in flight. A failure is an error result with a stable `BARN-MCP-nnn` code; `barn-mcp doctor` checks the configuration.

## 5. The MCP server library, mesh/mcp (FACE)

`mesh/mcp` is an in-house MCP server library: JSON-RPC 2.0 over Server-Sent Events, with `/mcp/sse`, `/mcp/message` and `/mcp/rpc` endpoints, and an optional tool authorizer that runs before every `tools/call` and denies on error (`.github/mesh-snapshot/mcp/`). Its diagnostics server registers these tools:

| Tool | What it returns |
| --- | --- |
| `check_health` | liveness and runtime telemetry of the process hosting the server, not a remote node |
| `get_metrics_summary` | the metric families registered in that process |
| `system_info` | node system and process information |
| `actor_list` | the actors in that process's in-process actor system |
| `evaluate_policy` | an ABAC and ReBAC policy decision for a subject and resource |
| `analyze_telemetry` | that process's metrics grouped into buckets (connectors, orchestration, AI pipelines, actors, gRPC) |
| `ebpf_telemetry` | refuses unless the host injected a data file; it attaches no probes, and an injected file is labelled as not a live reading |
| `InspectNodeState` | not implemented: no graph source is wired in, so every call refuses |

These tools describe the hosting process only. A host that registered no collectors or actors returns none, and that says nothing about any other node. The standalone `mcphost` sidecar is retired: it has no Deployment and no consumer (repo `CLAUDE.md`). The mesh, MCP and object-store features are FACE-only per the same file.
