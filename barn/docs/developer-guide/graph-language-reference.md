---
type: Guide
title: "Graph language reference (BGL)"
description: "BGL asks graph-shaped questions about entities stored in a BARN table: which entities carry a tag, what is next to this one, how two are connected. It is small on purpose. It has four statements, it is read-only, and every answer"
tags: [barn, developer]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: developer-guide
x-runink-group: "Reference"
x-runink-order: 230
resource: "https://docs.runink.org/barn/developer-guide/graph-language-reference"
---


# Graph language reference (BGL)

BGL asks graph-shaped questions about entities stored in a BARN table: which entities carry a tag, what is next to this one, how two are connected. It is small on purpose. It has four statements, it is **read-only**, and every answer is bounded.

This page describes what a caller needs to send a query and read the answer. It does not describe how graph data is laid out inside a table or how the engine plans a query; those are not part of the published contract in this version. For the console side see BARN graph language (BGL) in the TIDDE guide.

## How you send a query

| Way | How |
| --- | --- |
| MCP | the `bgl_query` tool: `table`, and exactly one of `text` or `ast`. See [MCP reference](/barn/developer-guide/mcp-reference). The server passes the query on unparsed |
| Typed MCP tools | `tag_lookup`, `neighbours`, `path` give the same answers without writing BGL |

BGL cannot create, change or delete anything. There is no write statement.

The table you query must already hold graph rows written by the application that owns the data. A table without them answers `BARN-MCP-013`.

## Statements

One statement per call. Keywords are case-insensitive. `--` starts a comment to the end of the line. The text is printable ASCII, at most 8,192 bytes and 512 tokens (`BARN-BGL-004`).

```
tag  #vip #region=east !#disputed class=Order limit 20
node c05
nbr  c05 out:placed,in:contains depth<=2 #catalog !#retired class=Product limit 40
path c02 to p02 via out:placed,contains max 4
```

| Statement | Meaning |
| --- | --- |
| `tag` | entities that have **all** the `#tags`, none of the `!#tags`, and the class if one is given. Needs at least one `#tag` or a `class=` |
| `node ID` | one entity |
| `nbr ID` | the neighbourhood of an entity, default depth 2 |
| `path A to B` | one shortest path between two entities, default at most 4 hops |

For `nbr`, the tag and class filters choose which reached entities are **returned**. The starting entity is always returned, and the walk passes through entities the filter hides.

**Names.** Ids, classes, edge types and table names match `[A-Za-z0-9._:-]` and are 1 to 128 characters. A tag is lowercase `[a-z0-9_.:-]`, optionally `name=value`, at most 64 bytes.

**Edge selectors**, for `nbr` and for `via` on `path`: `out:TYPE`, `in:TYPE`, `both:TYPE` or a bare `TYPE` (both directions), and `*` for any type, comma separated. With no selector every type is followed in both directions.

**Modifiers**, in any order after the head:

| Modifier | Applies to | Effect |
| --- | --- | --- |
| `in TABLE` | all | read this table instead of the default one |
| `as of version N` | all | read the table as it was at version `N`; an unknown version is `BARN-OPS-005` |
| `limit N` | `tag`, `nbr` | cap the result |
| `depth N` (also `depth<=N`) | `nbr` | hops to walk |
| `max N` | `path` | most hops |
| `via SELECTORS` | `path` | edge types the path may use |
| `budget rows<=N bytes<=N ms<=N hops<=N edges<=N fanout<=N scan_rows<=N` | all | tighten this call's limits; write it last |
| `explain` | all | return the plan and read no rows |

A modifier that does not apply to the statement is a syntax error that says so (`BARN-BGL-001`).

Anything outside these four statements and their modifiers is refused. Words that belong to constructs this version does not have are answered with `BARN-BGL-002` and a message; any other unknown word is `BARN-BGL-001`.

## JSON form

The same query as a JSON object, for programs. It is what `bgl_query` takes in `ast`. An unknown field is refused by name (`BARN-BGL-003`).

```json
{"op":"nbr","from":"c05","edges":["out:placed"],"depth":2,"all":["open"],"none":[],
 "class":"Order","limit":40,"table":"graph","as_of":3,
 "budget":{"edges":200,"ms":500},"explain":false}
```

| `op` | Fields besides `table`, `as_of`, `budget`, `explain` |
| --- | --- |
| `tag` | `all`, `none`, `class`, `limit` |
| `node` | `id` |
| `nbr` | `from`, `edges`, `depth`, `all`, `none`, `class`, `limit` |
| `path` | `from`, `to`, `via`, `max` |

`budget` takes `rows`, `bytes`, `ms`, `hops`, `edges`, `fanout`, `scan_rows`. Printing a query as text and parsing it again gives the same query, and the same holds for the JSON form.

## Limits and budgets

A `budget` can lower a limit but never raise it past the hard cap. A request above a hard cap is an error, not a silent clamp.

| Limit | Hard cap | When exceeded |
| --- | --- | --- |
| rows returned | 10,000 | `truncated.by = rows` |
| bytes returned | 16 MiB | `truncated.by = bytes` |
| time | 30,000 ms | error `BARN-OPS-004` |
| hops | 4 | error `BARN-OPS-003` |
| edges returned by a walk | 400 | `truncated.by = edges` |
| fan-out per entity | 200 | `truncated.by = fanout` |
| stored rows read by one call | 2,000,000 | error `BARN-OPS-003`; never a partial answer |

Defaults are lower than the caps. Over MCP the result is further bounded by the MCP limits (see [MCP reference](/barn/developer-guide/mcp-reference)).

## The answer

A response carries the table `version` it was read at, `req_id`, `trace_id`, `truncated` (which bound cut it and why), a trace of how it was computed, and the typed body. The same request at the same version returns the same answer. A tenant or table outside the token's scope gives `BARN-OPS-001`, identical to one that does not exist.

## Error codes

Parser and JSON form:

| Code | Meaning | Cause | Fix |
| --- | --- | --- | --- |
| `BARN-BGL-001` | syntax error; line and column are in the message | a typo, a bad tag or id, a modifier that does not apply | compare with the statements above |
| `BARN-BGL-002` | a construct this version does not have | a statement written from a later design | use `tag`, `node`, `nbr` or `path` |
| `BARN-BGL-003` | the JSON form is not valid | unknown field, wrong type, missing field | the message names the field |
| `BARN-BGL-004` | the statement is longer than the parser accepts | a generated statement with thousands of tags | at most 8,192 bytes and 512 tokens |

Execution:

| Code | Meaning | Fix |
| --- | --- | --- |
| `BARN-OPS-001` | tenant, table or entity not found, or outside the credential's scope (same answer on purpose) | check names and the token's scope |
| `BARN-OPS-002` | a request field is malformed (bad id, tag, depth, empty tag lookup) | fix the named field |
| `BARN-OPS-003` | a hard limit stopped the call | narrow with a tag, or ask for less |
| `BARN-OPS-004` | the time budget ran out | narrow the request |
| `BARN-OPS-005` | the `as of` version does not exist | `describe_table` shows the head |
| `BARN-OPS-006` | the store failed | check the store, retry |
| `BARN-OPS-007` | a graph row is malformed and was skipped and counted | a writer that did not follow the graph row convention |
| `BARN-OPS-099` | internal error | file it with the `trace_id` |

Statements are logged only by hash and size. Tag values, ids and payloads never appear in logs.
