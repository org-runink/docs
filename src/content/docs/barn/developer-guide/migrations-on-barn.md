---
type: Guide
title: "Migrations on BARN"
description: "Run versioned, forward-only migrations on the tables of a commit group: Step and Migrator, the marker table, one commit per step, copy-verify-tombstone, seed_applied, per-tenant failure and the BARN-APPMIG codes."
tags: [barn, developer]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: barn
x-runink-guide: developer-guide
x-runink-group: "Tables and Storage"
x-runink-order: 30
resource: "https://docs.runink.org/barn/docs/developer-guide/migrations-on-barn/"
---

# Migrations on BARN

> **Next release.** The migration runner is in an open change to the store repository (the `migrate` module of `runink-appfs`). It is not on the main branch yet. Everything on this page is read from that change's code and tests (`rust/appfs/src/migrate.rs`, `rust/appfs/tests/migrate.rs`). Names may still change before it ships.

When the shape of your data changes, you migrate it: split a field, copy rows into a new table, retire an old one. The runner applies an ordered list of steps to the tables of one [commit group](../tables-and-groups-api/), records each step as done, and never applies a step twice.

It is built for apps that keep their data in BARN with one group per tenant.

## The model in six rules

1. **Steps are ordered and permanent.** A step has an `id` that never changes, and its place in the list is its order.
2. **One commit per step.** A step's data writes and its marker row go into one group commit. Either both land or neither does.
3. **Forward-only.** There is no down step.
4. **A step only stages writes.** It may be called again after a conflict, so it must have no side effects outside the transaction it is given.
5. **No hard deletes.** A step can put rows and tombstone rows. It cannot remove them. Copy first, verify, then tombstone, as two steps.
6. **Fail closed, per tenant.** A scope the runner cannot trust applies nothing, and its failure does not stop other scopes.

## Define steps

```rust
use runink_appfs::{Migrator, Step, MigrateTx, TableGroup, Result, runi_barn::Row, runi_context::Context};

struct Env;   // whatever your steps need: another Fs, a legacy reader, or ()

fn split_name(ctx: &Context, g: &TableGroup, tx: &mut MigrateTx<'_, '_>, env: &Env) -> Result<()> {
    // read through g.latest(ctx); stage writes on tx
    tx.put("people", &[Row::new("p-1", b"...")])?;
    Ok(())
}

const STEPS: &[Step<Env>] = &[
    Step { id: "0001-split-name", spec: "split name into first and last", apply: split_name },
];
```

| Field | Meaning |
| --- | --- |
| `id` | stable text, the marker row key; no control characters |
| `spec` | the human description. Its SHA-256 is recorded. **Edit it after the step ran and the step is refused** (`BARN-APPMIG-002`) |
| `apply` | stages the step's writes. Read the group with `g.latest(ctx)`. Read anything else through `env`, which the runner never touches |

Inside `apply`, the transaction offers `put(table, rows)` and `tombstone(table, keys)` only. A tombstone is a log record: the row stays visible in earlier versions and in a snapshot taken before the commit. Writing the marker table from a step is refused.

## Run

```rust
let m = Migrator::new("myapp", "acct-42", STEPS)?;
let report = m.run(&ctx, &fs.group("myapp-acct-42")?, &env)?;
// report.applied: steps this run applied, in order
// report.skipped: steps already recorded (earlier run, another runner, or a seed)
```

`Migrator::new(app, scope, steps)` checks the app, the scope and the list: app and scope are non-empty text, step ids are non-empty and unique. A bad list is `BARN-APPMIG-007`.

Use **one group per scope**, where a scope is a tenant. You loop over your scopes and keep going past a scope whose `run` fails (the crate documents this loop; it does not provide it). The test `an_unreadable_scope_fails_alone` runs three scopes with one unreadable: the other two succeed, and the failure carries code `BARN-APPMIG-003` and the scope name.

`run` is idempotent and safe to start from several processes at once. In the tests, two concurrent runners apply each step exactly once, and a crash at any write resumes without a double apply.

## The marker table

The marker table `appfs-migrations` lives in the same group as your data. `run` adopts it into the group itself, with the writers-upgraded acknowledgement set. So the rule from [Adopt: the rules](../tables-and-groups-api/#adopt-the-rules) applies to the whole group: every writer of its tables must know about groups before you run.

One row per applied step:

| Part | Value |
| --- | --- |
| row key | the step id |
| row value | JSON `{"applied_at": <unix nanoseconds>, "spec_sha256": "<hex>"}` |

## What one step does

For each step in order, `run`:

1. Reads the markers. If this step is recorded, it is skipped.
2. Begins a group transaction with the idempotency key `<app>/<scope>/<step id>`.
3. Expects the marker table to still be at the version it just read.
4. Calls `apply` to stage the step's writes, then adds the step's marker row.
5. Commits.

The idempotency key makes a second commit of the same step a no-op, even from another process. The version expectation covers a runner that raced past the idempotency window: on a conflict (`BARN-MT-008`) it re-reads the markers and starts again. A commit that may have landed (`BARN-MT-011`) is committed again, up to 3 times. After 5 lost races on one step the run stops with `BARN-APPMIG-008`.

## Refused before anything is applied

Before it applies any step, and again before each one, `run` checks the recorded markers against its own list:

| Found | Result |
| --- | --- |
| a marker for a step id this binary does not know | `BARN-APPMIG-001`: newer data, older binary. Nothing is applied |
| a recorded spec hash that differs from the step's `spec` | `BARN-APPMIG-002`: the step was edited after it was applied. Nothing is applied |
| a marker row that is not valid marker JSON | `BARN-APPMIG-006` |
| a group that cannot be opened or read (unreadable, unsealed, foreign key) | `BARN-APPMIG-003` |

This is the fail-closed part: an older binary never runs against data a newer binary has already migrated.

## Copy, verify, tombstone

Never move data in one step. Use two or three:

1. **Copy** the rows to their new shape in a new table (one step, one commit).
2. **Verify** by reading the new rows back, in a later step or in a test.
3. **Tombstone** the old rows only then (a later step).

If the copy is wrong, the old rows are still there. If the tombstone is wrong, the old rows are still in earlier versions: `snapshot` at a sequence before the tombstone commit returns them (shown by the test `tombstone_is_a_group_delete_not_a_hard_delete`).

A step can copy from a second `Fs` that you pass in `env`: the read happens in `apply`, and the write and the marker land in one commit. If the process dies halfway, the step runs again from the start.

## Seed a scope that is already migrated

`seed_applied(ctx, group, ids)` records steps as applied **without running them**. Use it for a scope that an older marker scheme already migrated: import that old state once, then let the runner take over.

```rust
let report = m.seed_applied(&ctx, &group, &["0001-split-name"])?;
```

Ids already recorded are left alone (they show in `skipped`). An id the binary does not know is `BARN-APPMIG-009`. The seed is one commit with the idempotency key `<app>/<scope>/seed`, and each recorded step logs a `seeded` event.

## Events

Each outcome is one JSON line, sent to stderr unless you set a sink with `with_sink(|line| ...)`:

```json
{"event":"appfs.migrate","scope":"acct-42","step":"0001-split-name","outcome":"applied"}
```

| Field | Values |
| --- | --- |
| `outcome` | `applied`, `replayed`, `skipped`, `seeded`, `refused`, `failed` |
| `step` | the step id, when one is involved |
| `code` | the `BARN-APPMIG-NNN` code, on `refused` and `failed` |

Events never carry row payloads or keys. A refused step logs both a `refused` and a `failed` event.

## Error codes

Defined as constants in `rust/appfs/src/migrate.rs`. The change has no `ERRORS.md` for this family, so the meaning is the constant's own documentation and the cause is read from where the code raises it. `MigrateError` has `code()`, `scope()` and `step()`; its text starts with the code.

| Code | Meaning | Raised when | What to do |
| --- | --- | --- | --- |
| `BARN-APPMIG-001` | The marker holds a step id this binary does not know. | The data was migrated by a newer binary. | Run a binary that has that step. |
| `BARN-APPMIG-002` | The recorded spec hash differs from the step's spec. | The `spec` text of an applied step was edited. | Restore the original `spec` text. Add a new step for a change. |
| `BARN-APPMIG-003` | The scope's group could not be opened or read. | Unreadable, unsealed, or sealed for another place. | Check the backend and the keys for that scope. Other scopes are not affected. |
| `BARN-APPMIG-004` | A step's `apply` returned an error. Nothing of it was committed. | The step failed, or tried to write the marker table (the marker-write text, `BARN-APPMIG-010`, is in the cause). | Fix the step and run again. |
| `BARN-APPMIG-005` | The step's group commit failed. | A store or group error; the inner `BARN-MT-NNN` is in the source error. | Run again: the commit is idempotent. See the registry. |
| `BARN-APPMIG-006` | A marker row is not valid marker JSON. | A row in `appfs-migrations` lacks `spec_sha256`. The error names the step. | The runner does not repair marker rows. Inspect the row. |
| `BARN-APPMIG-007` | The step list, app or scope is invalid. | Empty or duplicate step id; empty app or scope. | Fix the list. |
| `BARN-APPMIG-008` | The marker-version race was lost more than 5 times. | Many runners on one scope. | Run again later. |
| `BARN-APPMIG-009` | `seed_applied` named a step id the binary does not know. | A typo, or a step missing from the list. | Fix the id. |
| `BARN-APPMIG-010` | A step tried to write the marker table. | `put` or `tombstone` on `appfs-migrations`. | Remove that write. The runner owns the table. |

`BARN-APPMIG-010` is raised as the cause of a `BARN-APPMIG-004` error: the test `tombstone_is_a_group_delete_not_a_hard_delete` asserts `code()` is `BARN-APPMIG-004` for a step that touches the marker. In the code, 010 appears only in that message text; no path was found that returns it from `code()`.

## Related pages

- [Tables and groups API](../tables-and-groups-api/): groups, adopt, `expect_version`.
- [Application metadata in BARN](../../../../tidde/docs/developer-guide/application-metadata-appmeta/): the console's seed importer and atomic multi-table publish.
