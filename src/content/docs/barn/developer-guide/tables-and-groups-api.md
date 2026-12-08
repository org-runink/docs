---
type: Guide
title: "Tables and groups API (Fs, Table, TableGroup)"
description: "Mount an app root, read and write tables, and commit to several tables atomically with a TableGroup: adopt rules, idempotency keys, expect_version, group views and the BARN-MT error codes."
tags: [barn, developer]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: barn
x-runink-guide: developer-guide
x-runink-group: "Tables and Storage"
x-runink-order: 10
resource: "https://docs.runink.org/barn/docs/developer-guide/tables-and-groups-api/"
---

# Tables and groups API (Fs, Table, TableGroup)

This page is for developers who store application data in BARN, the application metastore engine, from Rust. It covers three types of the `runink-appfs` crate: `Fs` (an app's root), a table (a versioned key/value table under it) and `TableGroup` (an atomic commit over several tables).

For the words used here (tenant, version, tombstone, put-if-absent) read [BARN concepts](../../user-guide/concepts/) first.

**What runs today.** The Go package `appfs` is still what several apps import; the Rust crate is a byte-compatible port, so a tree written by one opens in the other (`rust/README.md`, section "Cut-over"). The group commit API below exists in the Rust crate only (`rust/appfs/src/group.rs`). Items marked **next release** are in open changes, not on the main branch.

## The shape of a root

An `Fs` is one app's root, optionally narrowed to one tenant. Everything under it is a table; a "file" is a row.

| Path under the root | Is |
| --- | --- |
| `etc/<key>` | a row of the table `etc` |
| `home/<user>/<key>` | a row of the table `home/<user>` |
| `var/lib/<table>/<key>` | a row of the table `var/lib/<table>` (the name `comet` is reserved) |
| `run/<table>/<key>` | a row of the table `run/<table>` (the name `sessions` is reserved) |
| `var/log/<stream>` | an append-only log; file calls refuse it |
| `var/cache/<key>` | memory only; never written to the store |

Rules (`rust/appfs/src/path.rs`):

- An app name matches `[a-z0-9][a-z0-9-]{1,61}[a-z0-9]` (3 to 63 characters), so it is also a valid bucket name.
- Every path segment is 1 to 128 characters of `[a-z0-9._-]`; no empty, `.` or `..` segment, no leading `/`.
- A tenant root is `tenants/<t>/` under the app root. A tenant root cannot be narrowed again.

## Mount a root

Three ways, all in `rust/appfs/src/barn.rs` and `src/objectstore.rs`:

| Call | Backend |
| --- | --- |
| `Fs::mount_local(dir, app, enc)` | sealed files under `<dir>/<app>/` (files 0600, directories 0700) |
| `Fs::mount_objectstore(&blobs, app, bucket, enc).await` | a scoped view of an S3-compatible object store; creates the bucket if the credential may |
| `Fs::mount(app, backend)` | any `Backend` you implement (`put`, `put_if_absent`, `get`, `list`, `delete`) |

`enc` is the app's encrypter. Build it with `app_encrypter(primary_kek, retired_keks, app)` or `app_encrypter_from_secret(&secrets, app)`. There is no unencrypted mode: no key is an error, and the root does not mount. See Sealing and keys.

```rust
use runink_appfs::{Fs, app_encrypter, runi_context::Context};

// `kek` is 32 bytes you loaded from your secret store.
let enc = app_encrypter(&kek, &[] as &[Vec<u8>], "myapp")?;
let fs = Fs::mount_local("/var/lib/myapp-data", "myapp", enc)?;
let tenant = fs.for_tenant("acme")?;          // the tenants/acme/ sub-root, same key

let ctx = Context::background();
tenant.write_file(&ctx, "etc/policy.json", br#"{"mode":"strict"}"#)?;
let bytes = tenant.read_file(&ctx, "etc/policy.json")?;
```

## Files, tables and logs

| Call | What it does |
| --- | --- |
| `write_file(ctx, path, data)` | one commit, one sealed block; the row key is the path below the table directory |
| `read_file(ctx, path)` | the live row; absent is `Error::NotFound` |
| `remove(ctx, path)` | a tombstone; removing an absent path is not an error |
| `read_dir(ctx, dir)` | the full paths under a table directory, sorted |
| `table(name)` | `var/lib/<name>` as a full table: `put`, `delete`, `get`, `scan`, `version`, `snapshot(version)` |
| `vacuum(ctx, name, retention)` | removes data files no retained version needs; retention below 10 minutes is refused (`MIN_RETENTION`, `runi-barn`) |
| `log(stream)` | `var/log/<stream>`: `append`, `read(since)`, `version`; there is no delete path |
| `sessions()` | `run/sessions` with `create`, `validate`, `touch`, `revoke`, `revoke_all`, `sweep` |

A table is a set of immutable data files plus a commit log. The only coordination is an atomic create of the next log entry, so any number of readers and writers can share one table. A write that loses the race re-reads the head and retries, up to 32 attempts (`runi-barn`, `Options::max_attempts`). Versions are dense: 1, 2, 3 and so on. Rows merge by key, last writer wins on (version, ordinal); a delete is a tombstone row.

What a table does not have: joins, secondary indexes, uniqueness beyond the key, and SQL (`runi-barn` `lib.rs`, "What it is not"). A single table commit changes one table. For several tables at once, use a group.

## Commit groups

A `TableGroup` commits changes to several tables so that all become visible, or none. It is for data that must agree: a version row and a channel pointer, a snapshot and its index.

```rust
let g = fs.group("release")?;                       // no I/O
g.adopt(&ctx, &["versions", "channels"], true)?;    // one-way; see the rules below

let mut tx = g.begin()?;
tx.idempotency_key("rel-42")
    .put("versions", &[Row::new("1.4.0", meta)])?
    .put("channels", &[Row::new("stable", ptr)])?;
let done = tx.commit(&ctx)?;                        // both visible, or neither

let view = g.snapshot(&ctx, done.seq)?;             // one consistent cut
```

`Row` is `runink_appfs::runi_barn::Row`. Member tables are the same `var/lib/<name>` tables as before, so a table that was never adopted is untouched. The group's own commit records live under `var/groups/<group>/` of the root, a path no file call can reach (`rust/appfs/src/group.rs`).

### Adopt: the rules

`adopt(ctx, tables, writers_upgraded)` makes tables members of the group.

- **It is one-way.** There is no un-adopt.
- **It needs `writers_upgraded = true`.** Without it the call fails with `BARN-MT-017` and nothing is adopted. The flag is your statement that every writer of these tables knows about groups.
- **Stop old writers first.** A writer that does not know about groups, such as an older build or a Go process, is not refused by the store. It can still append to the table's log. The group then keeps its own view, the per-table log keeps the foreign entry, and the two diverge: a reader of the plain log does not see the group's rows. The table forks, silently. Stop every old or Go writer of these tables before you adopt, and keep them stopped.
- **A table has one group.** Adopting a table that belongs to another group fails with `BARN-MT-016`.
- **Adopting again is safe.** A table already in this group is a no-op and no row changes.
- **After adopt, write through the group.** A direct `write_file` or `Table::put` on a member fails with `BARN-MT-004`. Read members through the group (`latest`, `snapshot`), not through `Fs::table`: that handle cannot see the group's records.
- **Existing history stays readable.** Rows written before the adopt, including history written by Go, read identically through the group, and time travel to a cut before a group commit still shows the old rows.

The Go-written-history behaviour above is pinned by the adopt tests of the open change "adopt over Go-written history" (`rust/appfs/tests/adopt_go.rs`, **next release**). The one-way rule and the `BARN-MT-017` check are in the main branch (`rust/appfs/src/group.rs`, `rust/vendor/runi-barn/MULTITABLE.md`).

A fork is detected, not prevented: it is reported as `BARN-MT-006`, and `maintain` lists the table in `faulted_tables` instead of failing. Other tables keep rolling forward (`MULTITABLE.md`).

### Commit: idempotency and expect_version

| Call | Meaning |
| --- | --- |
| `begin()` | start a transaction; nothing is written until `commit` |
| `put(table, rows)` | upsert rows |
| `delete(table, keys)` | tombstone keys |
| `idempotency_key(key)` | a second commit with the same key within the last 10,000 group records is a no-op that returns the first result (`IDEM_WINDOW`) |
| `expect_version(table, v)` | valid only if the table is still at version `v`; a stale version fails with `BARN-MT-008` and nothing becomes visible |
| `commit(ctx)` | commits every table's change atomically |
| `abort()` | discards the transaction; dropping it does the same |

`commit` is safe to call again after any error. A transaction that landed is recognised by its id and never applied twice. When the store fails near the commit point you get `BARN-MT-011`: call `commit` again.

`expect_version` gives read-modify-write at table granularity. Read the version from a view, then pass it:

```rust
let view = g.latest(&ctx)?;
let v = view.table_version("channels").unwrap();

let mut tx = g.begin()?;
tx.expect_version("channels", v)?
    .put("channels", &[Row::new("stable", new_ptr)])?;
match tx.commit(&ctx) {
    Err(e) if e.barn_code() == Some("BARN-MT-008") => { /* re-read, re-plan, commit again */ }
    other => { other?; }
}
```

Limits, stated by the crate (`MULTITABLE.md`): the expectation covers only tables the transaction writes, so a table you only read cannot be asserted and write skew is possible. A writer without an expectation overwrites a read-modify-write. Only transactions that all use `expect_version` exclude each other. There are no per-key expectations.

A transaction may name at most 1,024 tables (`MAX_PARTICIPANTS`, `runi-barn`); more is `BARN-MT-012`. Data files older than 5 minutes (`MAX_COMMIT_AGE`) make a commit fail with `BARN-MT-010`: start a new transaction.

### Group views

| Call | Returns |
| --- | --- |
| `g.seq(ctx)` | the group's commit sequence number now |
| `g.latest(ctx)` | one consistent cut of every member at the current head |
| `g.snapshot(ctx, seq)` | the same cut at commit `seq` |
| `view.tables()`, `view.seq()` | the member tables and the cut's sequence |
| `view.table_version(table)` | the table's version at this cut; feed it to `expect_version` |
| `view.get(ctx, table, key)` | the live row, or `None` |
| `view.scan(ctx, table, prefix)` | every live row whose key starts with `prefix` |

### Maintenance

`g.maintain(ctx, orphan_grace)` finishes a crashed commit's per-table logs, writes a checkpoint and deletes orphan data files older than `orphan_grace`. It is safe to repeat. Grouped tables refuse `compact` and `vacuum` on their own; use `maintain` (`MULTITABLE.md`, "explicit v1 limits").

## Error codes

Group errors keep the text of the underlying library, so the code stays in the message. Use `e.barn_code()` for the `BARN-MT-NNN` string, `e.barn_kind()` for the error kind and `e.barn_error()` for the library error (`rust/appfs/src/group.rs`).

| Code | Raised when you |
| --- | --- |
| `BARN-MT-004` | write directly to a member table |
| `BARN-MT-005` | name a table in a transaction that is not a member |
| `BARN-MT-006` | find a forked member log (a writer outside the group committed) |
| `BARN-MT-008` | commit with a stale `expect_version`, or the record replays as void |
| `BARN-MT-011` | hit a store failure near the commit point: call `commit` again |
| `BARN-MT-012` | pass invalid input: empty transaction, bad table name, empty key, too many tables |
| `BARN-MT-016` | adopt a table that belongs to another group |
| `BARN-MT-017` | adopt without `writers_upgraded = true` |

Cause and fix for every code, including the ones not listed here, are in the error code registry.

## Related pages

- [Migrations on BARN](../migrations-on-barn/): versioned, forward-only migrations that run on a group (**next release**).
- [Application metadata in BARN](../../../../tidde/docs/developer-guide/application-metadata-appmeta/): a consumer of group commits.
