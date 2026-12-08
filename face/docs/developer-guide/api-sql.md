---
type: API Reference
title: "SQL"
description: "SqlService runs read-only SQL against a configured connection, with driver-bound parameters, single or batched statements."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 25
resource: "https://docs.runink.org/face/docs/developer-guide/api/sql/"
---

# SQL

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

`SqlService` runs **read-only** SQL against one of the instance's configured connections (see
**Configuration, connections & runners**). The statement
goes to the connection's own engine, with parameters bound by the driver. FACE never builds SQL
from your values. The agent loop's `run_sql` tool uses the same service.

## Summary

| Service | RPC | Kind | Purpose |
| --- | --- | --- | --- |
| SqlService | **Execute** | Unary | Run a read-only query on a connection |
| SqlService | **ExecuteSelect** | Unary | The same as `Execute`, with its own message types |
| SqlService | **ExecuteBatch** | Unary | Run several read-only statements, one response each |

## Read-only rules

The server checks every statement before any connection is opened. The engine's driver checks it
again.

- FACE runs read-only queries; statements that could change data are refused with `INVALID_ARGUMENT` and a reason.

This check governs the *shape* of the query. What a query can read is governed by the
credentials of the connection it runs on, so give each connection a read-only database role.

## Engines

| Connection type | Behaviour |
| --- | --- |
| Snowflake, Databricks, PostgreSQL, MySQL | Executes the statement or statements through the driver, with `params` bound as positional parameters. |
| CCTV | No tabular result. The call fails with `INTERNAL`. Use the **vision services**. |
| Other connector types | Interpreted by that connector. A connector with nothing to query returns an error. |

**Several statements in one `sql`.** The statements run in order on one database session. Their
rows are concatenated into one `result_json` array. If the engine refuses some statements, the
call still succeeds (`success: true`), and `message` names how many were refused and why. Their
rows are **not** in the result. `params` cannot be combined with more than one statement.

## SqlService

Full name `semantics.v1.SqlService`.

### Execute

```proto
rpc Execute(ExecuteRequest) returns (ExecuteResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account. A reader is refused with `PERMISSION_DENIED`.
- **Errors:** `INVALID_ARGUMENT` if `connection_id` or `sql` is empty, the query breaks the **read-only rules**, the connection is not registered, or no connector exists for its type. `INTERNAL` if the connection record cannot be read, or the connector or engine fails (connecting, executing, or an unsupported type). The message carries the connector's error.

Runs `sql` on the connection. The connection's stored credentials are used. They never appear
in the request or the response. When the call is made as part of a fetch, the run is also
recorded in the **lineage log**.

#### Request: ExecuteRequest

| Field | Type | Description |
| --- | --- | --- |
| `connection_id` | `string` | Required. The connection to query. |
| `sql` | `string` | Required. One or more read-only statements. |
| `params` | `repeated string` | Positional parameters, bound by the driver. Allowed only with a single statement. |

#### Response: ExecuteResponse

| Field | Type | Description |
| --- | --- | --- |
| `success` | `bool` | `true` when the read completed, even if some statements in a batch were refused (see `message`). |
| `message` | `string` | Empty on a clean read. Otherwise names the statements the engine refused and why. |
| `result_json` | `string` | The rows, as a JSON array of objects keyed by column name. |
| `columns` | `repeated string` | Column names, in result order. |
| `affected_rows` | `int64` | Number of rows read. |

### ExecuteSelect

```proto
rpc ExecuteSelect(ExecuteSelectRequest) returns (ExecuteSelectResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** The same as **Execute**.

Identical to `Execute`, with separate request and response messages.

#### Request: ExecuteSelectRequest

| Field | Type | Description |
| --- | --- | --- |
| `connection_id` | `string` | Required. The connection to query. |
| `sql` | `string` | Required. One or more read-only statements. |
| `params` | `repeated string` | Positional parameters. Allowed only with a single statement. |

#### Response: ExecuteSelectResponse

| Field | Type | Description |
| --- | --- | --- |
| `success` | `bool` | As in `ExecuteResponse`. |
| `message` | `string` | As in `ExecuteResponse`. |
| `result_json` | `string` | JSON array of row objects. |
| `columns` | `repeated string` | Column names. |
| `affected_rows` | `int64` | Number of rows read. |

### ExecuteBatch

```proto
rpc ExecuteBatch(ExecuteBatchRequest) returns (ExecuteBatchResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `INVALID_ARGUMENT` if `connection_id` is empty or `statements` is empty. Per-statement failures are **not** returned as errors: each one appears in `responses`.

Runs each `StatementRequest` as a separate `Execute` on the same connection, in order. A statement
that fails yields a response with `success: false` and the message `statement <n> failed`. The
detail is not returned, so retry that statement alone with `Execute` to see why.

#### Request: ExecuteBatchRequest

| Field | Type | Description |
| --- | --- | --- |
| `connection_id` | `string` | Required. The connection for every statement. |
| `statements` | `repeated` **`StatementRequest`** | Required. The statements, run in order. |

#### Response: ExecuteBatchResponse

| Field | Type | Description |
| --- | --- | --- |
| `success` | `bool` | `true` only if every statement succeeded. |
| `responses` | `repeated` **`ExecuteResponse`** | One per statement, in order. |

## Messages

### StatementRequest

| Field | Type | Description |
| --- | --- | --- |
| `sql` | `string` | A read-only statement. |
| `params` | `repeated string` | Positional parameters for this statement. |
