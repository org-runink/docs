---
type: Guide
title: "Migrating to BARN"
description: "How data gets into BARN, how the row shape changes, and the limits to plan around."
tags: [barn, user, migration]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Migrating to BARN"
x-runink-order: 50
resource: "https://docs.runink.org/barn/docs/user-guide/migrating-to-barn/"
---

# Migrating to Barn

This page explains how data gets into Barn, and what changes about querying it once
it is there. Read it before the per-database pages: the shape of the move is the same
for every source, and the surprises are here rather than there.

## What is different about Barn

Three things decide how a migration works.

**Barn stores a key and a payload, not columns.** A table is an append-only log of
`key -> bytes`. Your rows become one JSON document each.

**The SQL gateway is read-only.** It answers `SELECT`, `EXPLAIN`, `SHOW` and `SET`,
and it accepts `BEGIN`/`COMMIT` so existing clients do not break. There is no
`INSERT`, no `COPY` and no `CREATE TABLE`. You cannot migrate by connecting a SQL
client and loading rows; writes go through the Barn library.

**Every table presents the same columns.** Whatever your source table looked like,
in Barn it is:

| column | meaning |
| --- | --- |
| `key` | the row key you chose at import |
| `op` | what the entry did |
| `ts` | when it was written |
| `ver` | the table version it belongs to |
| `ord` | its order within that version |
| `payload` | your JSON document, as `jsonb` |
| `payload_raw` | the exact bytes, as `bytea` |

So a column `email` in your old table is `payload->>'email'` in Barn. The JSON
operators `->`, `->>`, `#>` and `#>>` are supported, along with `jsonb_typeof`,
`jsonb_array_length` and 60-odd other functions.

## The three steps

1. **Export each row as one line of JSON.** Every database in these guides can do
   this with one command.
2. **Choose a key.** It must be stable and unique. Re-importing the same key
   *replaces* that row rather than adding one, which is what makes an import safe to
   re-run after a failure.
3. **Import with the tool below.**

## The importer

This is a complete program. It was compiled against the published crates and run
against a real table before being put in this guide.

`Cargo.toml`:

```toml
[package]
name = "barn-import"
version = "0.1.0"
edition = "2021"

[[bin]]
name = "barn-import"
path = "src/main.rs"

[dependencies]
runi-barn = "0.2"
runi-context = "0.1"
runi-seal = "0.1"
serde_json = "1"
```

`src/main.rs`:

```rust
use runi_barn::{FileStore, Options, Row, Table};
use runi_context::Context;
use runi_seal::Kek;
use std::io::BufRead;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let a: Vec<String> = std::env::args().collect();
    if a.len() < 5 {
        return Err("usage: barn-import <root> <scope> <table> <key-field> < rows.jsonl".into());
    }
    let (root, scope, table, keyfield) = (&a[1], &a[2], &a[3], &a[4]);

    let hex = std::env::var("BARN_KEK_HEX")
        .map_err(|_| "set BARN_KEK_HEX to 64 hex characters (32 bytes)")?;
    if hex.len() != 64 {
        return Err("BARN_KEK_HEX must be exactly 64 hex characters".into());
    }
    let mut key = [0u8; 32];
    for i in 0..32 {
        key[i] = u8::from_str_radix(&hex[i * 2..i * 2 + 2], 16)?;
    }
    let kek = Kek::from_bytes(key, "barn-import")?;

    let store = FileStore::new(root)?;
    let t = Table::open(store, kek, scope, table, Options::default())?;
    let ctx = Context::background();

    let mut rows = Vec::new();
    for line in std::io::stdin().lock().lines() {
        let line = line?;
        if line.trim().is_empty() {
            continue;
        }
        let v: serde_json::Value = serde_json::from_str(&line)?;
        let k = v
            .get(keyfield)
            .ok_or_else(|| format!("row has no field {keyfield:?}: {line}"))?;
        let k = match k {
            serde_json::Value::String(s) => s.clone(),
            other => other.to_string(),
        };
        rows.push(Row::new(k, line.into_bytes()));
    }
    if rows.is_empty() {
        return Err("no rows on stdin".into());
    }
    let n = rows.len();
    let version = t.put(&ctx, &rows)?;
    println!("wrote {n} rows, table version {version}");

    let back = t.scan(&ctx, "")?;
    println!("scan sees {} live rows", back.len());
    Ok(())
}
```

Build and run it:

```sh
cargo build --release
export BARN_KEK_HEX=<64 hex characters>
./target/release/barn-import /var/lib/barn public people id < rows.jsonl
```

Running it twice over the same file is the check worth doing before you trust a
large import:

```
wrote 3 rows, table version 1
scan sees 3 live rows
wrote 3 rows, table version 2
scan sees 3 live rows
```

The version advances because a second commit happened; the live row count does not,
because the same keys replaced the same rows.

## The sealing key

`BARN_KEK_HEX` is the key the table is sealed with. **Use the same key every time.**
A table written with one key cannot be opened with another, and there is no recovery
path if you lose it. Keep it where you keep your other secrets, not in a shell
history or a build file.

## Limits to plan around

- **No bulk SQL load.** Imports go through the library, not through a SQL client.
- **No CSV or Parquet reader.** Convert to JSON lines first; the per-database pages
  show the one-line command for each source.
- **No vector index and no distance function.** Embeddings survive the move as
  arrays inside the payload, but Barn cannot rank by similarity. See the Postgres
  page for what that means in practice.
- **One document per row.** If your rows are very wide, the payload is wide too;
  Barn does not split columns into separate storage.

## Checking the result

```sql
SELECT count(*) FROM people;
SELECT key, payload->>'name' AS name FROM people LIMIT 5;
SELECT payload->>'email' FROM people WHERE payload->>'name' = 'Ada';
```
