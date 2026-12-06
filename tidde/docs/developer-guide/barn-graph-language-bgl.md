---
type: Guide
title: "BARN graph language (BGL)"
description: "The tag, node, neighbour and path query language for BARN, with budgets, as-of-version reads and explain."
tags: [tidde, developer, barn]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "BARN & Data Access"
x-runink-order: 22
resource: "https://docs.runink.org/tidde/docs/developer-guide/barn-graph-language-bgl/"
---

# BARN graph language (BGL)

BGL answers graph-shaped questions about data stored in BARN: which entities carry a tag, what is next to this one, how two are connected. It is small on purpose: four statements, read-only, every answer bounded and explainable (`rust/crates/barn-bgl/src/lib.rs`).

You can send BGL through the `bgl_query` MCP tool (see [BARN MCP and the operation layer](../barn-mcp-and-operations/)). The same rows are visible to SQL, so you can always check a BGL answer with a `SELECT` at the same version.

## How the layers fit

```
BGL text or JSON -> barn-bgl (parse, plan) -> barn-ops <- MCP and native API (typed calls)
                                                 |  scope, limits, trace
                                                 v
                                       one versioned BARN table
```

One parser turns the text form into a query; the JSON form is the same syntax tree; a planner maps it onto exactly one operation of `barn-ops`. BGL, SQL and MCP therefore read the same rows through the same layer (`docs/design/barn-bgl.md`).

## Where the graph lives

Graph rows live in **one BARN table per tenant**, named `graph` by default, told apart by key prefix:

| Key | Payload | Role |
| --- | --- | --- |
| `n/<id>` | `{"class","label","props":{},"tags":["vip","region=east"],"prov":{}}` | a node |
| `e/<s>/<p>/<o>` | `{"props":{},"tags":[],"prov":{}}` | an edge from `s` to `o` of type `p` |
| `t/<tag>/<id>` | `{"id","tag"}` | a tag index row; removing a tag is a tombstone |

Ids, classes and edge types are `[A-Za-z0-9._:-]` and 1 to 128 characters. Tags are lowercase `[a-z0-9_.:-]` with an optional `=value`, at most 64 bytes. None may contain `/`, so keys split without ambiguity. The tag index rows are authoritative for tag lookups.

Because SQL sees the same rows, these are equivalent:

```sql
SELECT key FROM acme.graph WHERE key LIKE 't/vip/%';          -- BGL: tag #vip
SELECT key FROM acme.graph WHERE key LIKE 'e/c05/placed/%';   -- BGL: nbr c05 out:placed depth<=1
SELECT payload FROM acme.graph WHERE key = 'n/c05' AS OF VERSION 2;
```

The gateway also exposes `barn_meta.tags` and `barn_meta.edges` over the tag and edge rows of every table the session can see.

## Statements

One statement per call, keywords are case-insensitive, `--` starts a comment, ASCII only, at most 8,192 bytes and 512 tokens (`BARN-BGL-004`).

```
tag  #vip #region=east !#disputed class=Order limit 20
node c05
nbr  c05 out:placed,in:contains depth<=2 #catalog !#retired class=Product limit 40
path c02 to p02 via out:placed,contains max 4
```

| Statement | Meaning |
| --- | --- |
| `tag` | nodes that have **all** the `#tags` and none of the `!#tags` (and the class, if given), ascending by id, through the tag index |
| `node X` | one node; the same as `nbr X depth 0` |
| `nbr X` | the breadth-first neighbourhood of `X`; default depth 2 |
| `path A to B` | one shortest path; default at most 4 hops, ties broken by edge order |

For `nbr`, the tag and class filters choose which reached nodes are **returned**; the seed always is, and the traversal passes through the others.

**Edge selectors** for `nbr` and `via`: `out:TYPE`, `in:TYPE`, `both:TYPE` or a bare `TYPE` (which means both directions), and `*` for any type, comma separated. With no selector, every type in both directions.

**Modifiers**, in any order after the head:

| Modifier | Effect |
| --- | --- |
| `in TABLE` | read another table than `graph` |
| `as of version N` | read the table as it was at version `N`; an unknown version is `BARN-OPS-005` |
| `limit N` | cap the result |
| `budget rows<=N bytes<=N ms<=N hops<=N edges<=N fanout<=N scan_rows<=N` | tighten this call's limits. Write it last, so its `name<=N` words are not mistaken for other modifiers |
| `explain` | return the plan and read no rows |

### Not in v1

`match`, `near`, `recall`, `as of checkpoint`, `branch`, `return trace` and aggregation are refused with `BARN-BGL-002`. The trace is always returned. There is no write statement: BGL cannot create nodes, edges or tags.

## JSON form

The same query as JSON, for clients that build requests programmatically. Unknown fields are refused by name (`BARN-BGL-003`).

```json
{"op":"nbr","from":"c05","edges":["out:placed"],"depth":2,"all":["open"],"none":[],
 "class":"Order","limit":40,"table":"graph","as_of":3,
 "budget":{"edges":200,"ms":500},"explain":false}
{"op":"tag","all":["vip"],"none":["region=east"],"class":null,"limit":20}
{"op":"path","from":"c02","to":"p02","via":["out:placed","contains"],"max":4}
```

`to_text` prints the canonical text, and parsing it again gives the same query; the same holds for the JSON form (`rust/crates/barn-bgl/tests/bgl.rs`).

## Limits and budgets

| Limit | Default | Hard cap | When exceeded |
| --- | --- | --- | --- |
| rows returned | 100 | 10,000 | `truncated.by = rows` |
| bytes returned | 1 MiB | 16 MiB | `truncated.by = bytes` |
| time | 5,000 ms | 30,000 ms | error `BARN-OPS-004` |
| hops (depth, `max`) | 4 | 4 | a request above it is an error, `BARN-OPS-003` |
| edges returned by a traversal | 60 | 400 | `truncated.by = edges` |
| fan-out per node | 50 | 200 | `truncated.by = fanout` |
| rows scanned by one call | 500,000 | 2,000,000 | error `BARN-OPS-003`; never a partial answer |

A `budget` can lower a limit, not raise it past the hard cap: a request above a hard cap is an error, not a silent clamp. When a traversal bound cut the answer, the response says which in `truncated`, and the trace shows the hop where it stopped.

## What a response contains

Every response carries `version` (the table version it was read at), `req_id`, `trace_id`, `truncated {by, reason}`, a `trace` of how it was computed and the typed body. Same request, same version and same trace id give the same bytes: lists are sorted, and `req_id` is a hash of the trace id, the operation and the version. Volatile fields (elapsed time, cache state, rows scanned) appear only when timing is switched on.

## Scope

A call carries the credential's tenants and optional `tenant/table` entries. A tenant or table outside the scope returns `BARN-OPS-001`, identical to one that does not exist, so scope cannot be probed. The same node id in two tenants never mixes.

## Errors

| Code | Meaning |
| --- | --- |
| `BARN-BGL-001` | syntax error; the message has the line and column |
| `BARN-BGL-002` | a construct that v1 does not have |
| `BARN-BGL-003` | the JSON form is not valid |
| `BARN-BGL-004` | statement longer than 8,192 bytes or 512 tokens |
| `BARN-OPS-001` to `-007` | not found or out of scope; malformed field; a hard limit; time budget; unknown version; store failure; a malformed graph row skipped and counted |

Statements are logged only by hash and byte count, and tag values, ids and payloads never appear in logs (`rust/crates/barn-bgl/ERRORS.md`, `rust/crates/barn-ops/ERRORS.md`).

## Limits of this version

Read-only. Multi-table commit is not built, so v1 keeps node, tag and edge rows in one table so that each commit is atomic. A future write path must write the node's tags and the tag index rows in one commit (`docs/design/barn-bgl.md`).
