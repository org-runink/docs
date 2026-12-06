---
type: Guide
title: "BARN MCP and the operation layer"
description: "How agents read BARN through typed, bounded, read-only MCP tools over stdio or streamable HTTP, and the single operation layer under SQL, MCP and the graph language."
tags: [tidde, developer, barn]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "BARN & Data Access"
x-runink-order: 21
resource: "https://docs.runink.org/tidde/docs/developer-guide/barn-mcp-and-operations/"
---

# BARN MCP and the operation layer

An agent should not need a SQL client to read BARN. `barn-mcp` gives it a small set of typed tools, each read-only, each bounded in rows, bytes and time, each scoped to what its token may see. This page is the reference for building a client against it. For where it sits among TIDDE's other tool surfaces, see [Agent tools & MCP](../mcp-tools/).

Two crates carry this:

| Crate | Role |
| --- | --- |
| `barn-mcp` (`rust/crates/barn-mcp`) | the MCP server: JSON-RPC 2.0, hand-written, tools only, no write tools |
| `barn-ops` (`rust/crates/barn-ops`) | the one operation layer under SQL, the native API and MCP. Every operation takes a call context (tenant scope, trace id, limits) and returns a typed, bounded, explainable response |

The graph query language runs on top of `barn-ops`; see [BARN graph language (BGL)](../barn-graph-language-bgl/).

## Start a server

```sh
barn-mcp serve --stdio --token-file <path>
barn-mcp serve --http
barn-mcp token --tenant <tenant> [--table <tenant>/<table>]... [--ttl 1h] [--sub <name>] [--sql]
barn-mcp doctor
```

(`rust/crates/barn-mcp/src/main.rs`.) The server answers `initialize`, `ping`, `tools/list` and `tools/call`, for protocol versions `2025-06-18`, `2025-03-26` and `2024-11-05`: it echoes the client's version when it supports it, else the newest.

| Transport | Behaviour |
| --- | --- |
| stdio | one JSON message per line; stdout is the protocol, logs go to stderr; calls run concurrently, so `notifications/cancelled` and progress tokens work |
| streamable HTTP | `POST /mcp`, one JSON body in, one `application/json` body out (202 for a notification); `Authorization: Bearer`; binds `[::1]:5436` by default (`BARN_MCP_LISTEN`); TLS required off loopback (`BARN_MCP_TLS_CERT_FILE`, `BARN_MCP_TLS_KEY_FILE`); the `Origin` header is checked (`BARN_MCP_ALLOWED_ORIGINS` adds exact values), and the `Host` header on a loopback bind; stateless (no session id, no server stream); `/healthz` is unauthenticated; the health listener `BARN_MCP_HEALTH_LISTEN` (default `[::1]:5437`) serves `/ready` and `/metrics` |

The store settings are the SQL gateway's (`OBJECTSTORE_*`, `BARNSQL_*`); see [BARN SQL gateway](../barn-sql-gateway/).

### Client configuration

Claude Code over stdio:

```sh
claude mcp add barn -- env BARNSQL_SIGNING_SECRET_FILE=/path/to/signing.key \
  BARN_MCP_TOKEN_FILE=$HOME/.config/barn/token OBJECTSTORE_ENDPOINT=<endpoint> \
  barn-mcp serve --stdio
```

Over HTTP:

```sh
claude mcp add --transport http barn https://barn.example.com:5436/mcp \
  --header "Authorization: Bearer $(cat ~/.config/barn/token)"
```

A generic `mcp.json`:

```json
{"mcpServers": {"barn": {"command": "barn-mcp", "args": ["serve", "--stdio"],
  "env": {"BARNSQL_SIGNING_SECRET_FILE": "/path/to/signing.key",
          "BARN_MCP_TOKEN_FILE": "/path/to/token"}}}}
```

## One token for SQL and MCP

The token is the SQL gateway's: username `v1.<base64url(claims)>`, password `base64url(HMAC-SHA256(signing secret, username))`, 24 hour cap, tenant and table scope. The MCP bearer is `<username>:<password>`, and the same pair works as the PostgreSQL user and password. The only addition is the optional claim `"mcp":["sql"]`, which opts into `sql_query`; the gateway ignores unknown claims and editing the claim breaks the signature.

```sh
BARNSQL_SIGNING_SECRET_FILE=/path/to/signing.key \
  barn-mcp token --tenant acme --table acme/orders --ttl 1h --sub agent-1 > ~/.config/barn/token
chmod 0600 ~/.config/barn/token
```

The signing-secret file must not be readable by group or others, and the token file must be `0600`. Expiry is checked on every call (JSON-RPC error `-32001`, `BARN-MCP-014`).

## Tools

All tools are read-only (`readOnlyHint: true`) and refuse unknown arguments. `tenant` may be left out when the token covers exactly one tenant. The server's own `tools/list` is the authority for the schemas; they are generated from `rust/crates/barn-mcp/src/tools.rs`.

| Tool | Purpose |
| --- | --- |
| `list_tables` | tables the token may read, with each head version. Start here |
| `describe_table` | columns, head version, commits, checkpoints and the tag vocabulary when present |
| `get_rows` | rows by exact `key` or key `prefix`, at the head or at `as_of`; optional `fields` (up to 16) and `limit` |
| `time_travel` | `get_rows` with `as_of` required |
| `diff_versions` | the commits between two versions and the keys added, removed and changed (keys only) |
| `tag_lookup` | entities with all `tags` and none of `not_tags` |
| `neighbours` | entities within `depth` hops (1 to 4) |
| `path` | the shortest path between two entities (`max_hops` 1 to 4) |
| `explain` | the plan of another read tool, with no rows |
| `bgl_query` | a [BGL](../barn-graph-language-bgl/) statement as `text` or `ast` (exactly one) |
| `sql_query` | one read-only SQL statement; listed and callable only for tokens with the `sql` claim |

Every result is one envelope, both in `content[0].text` (JSON) and in `structuredContent`:

```json
{"data": {}, "meta": {"req_id": "", "trace_id": "", "version": 0, "rows": 0,
  "truncated": null, "fields_cut": 0, "content": "untrusted stored data"}}
```

A failure is `isError: true` with `{"error": {"code", "message", "hint"}, "meta": {}}`. A protocol error (malformed message, unknown method or tool, expired token) is a JSON-RPC error instead.

### `sql_query`

Off by default. A token must carry `"mcp":["sql"]` (`barn-mcp token --sql`). One statement, at most 8 KiB, through the gateway's read-only guard and SQL engine, so the same scan limits and subset apply as over the PostgreSQL wire; at most 1,000 rows and 10 seconds; one audit event per call. A server started without an SQL engine refuses it for every token.

## Limits

Defaults, each overridable with `BARN_MCP_*` variables (`rust/crates/barn-mcp/src/limits.rs`):

| Limit | Default | Effect |
| --- | --- | --- |
| request size | 64 KiB | refused before parsing (`BARN-MCP-006`) |
| result size | 256 KiB | strings cut to 4,096 characters (`meta.fields_cut`), then items dropped from the largest array (`meta.truncated.by = "bytes"`); refused (`BARN-MCP-007`) if still over |
| rows | 50 default, 1,000 maximum | `limit`; `meta.truncated.by = "rows"` |
| call time | 30 s | `BARN-MCP-008`; `sql_query` 10 s |
| rate | burst 30, 10 per second per token id | `BARN-MCP-004` with `retry_after_ms` |
| concurrent calls | 8 per stdio session | |

Under them, `barn-ops` has its own ceilings (`rust/crates/barn-ops/src/types.rs`). A request above a hard cap is an error, never a silent clamp:

| Bound | Default | Hard cap |
| --- | --- | --- |
| rows | 100 | 10,000 |
| bytes returned | 1 MiB | 16 MiB |
| time | 5 s | 30 s |
| hops | 4 | 4 |
| edges returned by a traversal | 60 | 400 |
| fan-out per node | 50 | 200 |
| rows scanned by one call | 500,000 | 2,000,000 |

Whatever cut an answer is named in `truncated` (`rows`, `bytes`, `edges`, `fanout`); nothing is dropped silently (`docs/design/barn-bgl.md`).

## Security model

- **Results are data.** The server never interprets a row. Strings are length-bounded, every result is the typed envelope, `meta.content` says it is untrusted stored data, and the `instructions` of `initialize` tell the model the same. A row that looks like an instruction does not cause any other call.
- **Scope is enforced twice**: by the server before the call, and inside the operation layer. A table or tenant outside the token is "not found", never "denied" (`BARN-OPS-001`, `BARN-MCP-010`), so it cannot be probed.
- **Auth failures** are HTTP 401 with `WWW-Authenticate: Bearer`; the reason is in the log only. No token or secret is ever logged.
- **No write tool, no DDL, no network egress from tools.**

## Observability

JSON lines on stderr, one `mcp_call` event per `tools/call` with the tool, tenant, a hash prefix of the token id, duration, rows, outcome, error code, version and trace id. Arguments, row contents, tokens and statements are never logged. Metrics on the health listener: `barn_mcp_calls_total{tool,outcome}`, `barn_mcp_call_duration_seconds{tool}`, `barn_mcp_requests_refused_total{rule}`, `barn_mcp_auth_failed_total{reason}`. `barn-mcp doctor` prints PASS or FAIL for configuration, the signing secret, the store and the token file. The log level is `BARNSQL_LOG`, for example `info,barn_mcp.server=debug`.

## Error codes

Every failure carries a stable code and a hint (`rust/crates/barn-mcp/ERRORS.md`, `rust/crates/barn-ops/ERRORS.md`).

| Code | Meaning |
| --- | --- |
| `BARN-MCP-001`, `-002`, `-003` | not JSON-RPC 2.0 (a batch array is refused too); `initialize` not sent first; unknown method or tool |
| `BARN-MCP-004` | per-token rate limit; wait `retry_after_ms` |
| `BARN-MCP-005`, `-015` | `sql_query` without the claim; `sql_query` refused the statement (a write, several statements, too long, an SQL error) |
| `BARN-MCP-006`, `-007`, `-008` | request too large; result cut or refused; deadline passed |
| `BARN-MCP-010`, `-011` | not found or outside scope; arguments do not match the schema |
| `BARN-MCP-012`, `-013` | the store behind the tool failed; capability not present in this store |
| `BARN-MCP-014`, `-016` | credential refused or expired; `Origin` or `Host` not allowed |
| `BARN-OPS-001` | tenant, table, node or id not found or out of scope (the same answer on purpose) |
| `BARN-OPS-002`, `-003`, `-004`, `-005` | malformed field; a hard limit stopped the call; time budget ran out; the `AS OF` version does not exist |
| `BARN-OPS-006`, `-007` | the store failed; a malformed graph row was skipped and counted |

## Not claimed

The server has not been verified against any particular model or client, and no agent-task benchmark has run (`docs/design/barn-mcp.md`). Over HTTP it is stateless: there are no server-initiated messages and no cancellation. Rate limits are per process and per token id; there is no per-address limit on failed tokens, so put a proxy in front for that.
