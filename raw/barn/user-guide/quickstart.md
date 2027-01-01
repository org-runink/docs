---
type: Guide
title: "Quickstart: a single-node BARN"
description: "Install a single-node BARN with a read-only SQL endpoint on one Linux machine, and run your first query."
tags: [barn, user, quickstart, install]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Getting started"
x-runink-order: 20
resource: "https://docs.runink.org/barn/user-guide/quickstart/"
---

# Quickstart: a single-node BARN

This puts a working BARN on one Linux machine: an object server holding the data, a
read-only SQL endpoint in front of it, and a sample table you can query. It takes a
couple of minutes and touches nothing outside your home directory.

If you want to know what BARN *is* first, read [What is BARN](../what-is-barn/).

## Before you start

- **Linux, x86_64.** That is the only build published today.
- **No root.** Everything lands under `~/.local`. The installer refuses to run as root
  unless you pass `--system`.
- **Outbound HTTPS to `runink.org`** for the download. The installer sends nothing
  anywhere else.
- A PostgreSQL-protocol client such as `psql`, to run the query at the end.

## 1. Look before you leap

The installer supports a dry run. It prints the full plan — every path it would write,
every port it would bind — and changes nothing:

```sh
curl -fsSL https://runink.org/barn/install.sh | sh -s -- --dry-run
```

Reading a script before piping it to a shell is a reasonable habit, and this one is
written to be read: it is a single function invoked on the last line, so a download cut
short can never run half of it.

## 2. Install

```sh
curl -fsSL https://runink.org/barn/install.sh | sh
```

The installer downloads one archive plus `SHA256SUMS`, **verifies the checksum before
running anything**, and then sets up:

| What | Where |
| --- | --- |
| The installer itself | `~/.local/bin/runink-barn-install` |
| Binaries for this version | `~/.local/share/runink-barn-dist/<version>/` |
| Data, logs, secrets, TLS | `~/.local/share/runink-barn/` |
| Service units, when using systemd | `~/.config/systemd/user/` |

It generates its own credentials, an at-rest key and a local CA, seeds a sample table,
starts both services, and then verifies its own work: that a token-authenticated query
over TLS returns rows, that a write is refused, and that a wrong credential is refused.

### Verifying the signature

The checksum only catches a damaged download — it cannot tell you *who* published the
file. To check that, verify the detached signature over `SHA256SUMS` against the Runink
release key, whose fingerprint is pinned inside `install.sh` itself:

```sh
curl -fsSLO https://runink.org/barn/releases/latest/SHA256SUMS
curl -fsSLO https://runink.org/barn/releases/latest/SHA256SUMS.asc
curl -fsSL  https://runink.org/barn/runink-release.asc | gpg --import
gpg --verify SHA256SUMS.asc SHA256SUMS
```

A `Good signature` line carrying that fingerprint means the archive is ours. If the
installer tells you no signature is published for a release, treat it as unverified.

## 3. Check it is up

```sh
runink-barn-install status
```

You should see both services `running`, and `SQL port accepts connections`. Three ports
are bound on loopback: `5433` for SQL, `5434` for health, `9000` for the object server.

```sh
curl -s http://127.0.0.1:5434/healthz     # -> ok
```

## 4. Query the sample table

The install seeds `sample.customers` with 20 synthetic rows.

Mint a credential. It prints **once**, is not stored, and expires:

```sh
runink-barn-install token
```

That gives you a `username:` and a `password:`. The username is itself the capability —
it carries the tenants and tables you may read — and the password is its secret. Use the
pair with any PostgreSQL-protocol client. The database is `barn`, and tables are
addressed as `<tenant>.<table>`:

```sh
CA=~/.local/share/runink-barn/tls/ca.crt
PGPASSWORD='<password>' psql \
  "host=127.0.0.1 port=5433 user='<username>' dbname=barn sslmode=verify-full sslrootcert=$CA" \
  -c "SELECT key, payload->>'name' AS name FROM sample.customers ORDER BY key LIMIT 3;"
```

```
    key    |         name
-----------+----------------------
 cust-0000 | Sample Customer 0000
 cust-0001 | Sample Customer 0001
 cust-0002 | Sample Customer 0002
(3 rows)
```

Because the installer issued the CA, `sslmode=verify-full` works as soon as you point
`sslrootcert` at it — you are verifying the endpoint, not just encrypting to it.

### Rows are key plus payload

A BARN table is not a wide relational table. Each row is a key and a JSON payload, which
the gateway exposes as:

```
key, op, ts, ver, ord, payload (jsonb), payload_raw (bytea)
```

So you reach into your data with JSON operators — `payload->>'name'`,
`payload->'addr'->>'city'` — rather than with columns declared up front.
[Concepts](../concepts/) explains why.

## 5. Bring your own data

To load something real, see [Migrating to BARN](../migrating-to-barn/), which covers the
importer and has verified, runnable export recipes for
[PostgreSQL](../migrate-from-postgres/) (with and without pgvector),
[DuckDB](../migrate-from-duckdb/) and [ClickHouse](../migrate-from-clickhouse/).

## Managing it

```sh
runink-barn-install status     # what is running
runink-barn-install stop       # stop the services, keep the data
runink-barn-install up         # start them again
runink-barn-install verify     # re-run the post-install checks
runink-barn-install down       # remove everything this installer created
```

`down` removes only what the installer made, and leaves anything else alone.

Useful flags on `up`: `--listen ADDR` to bind somewhere other than loopback, `--home DIR`
to install elsewhere, `--supervisor plain` to run without systemd, and `--wait SECONDS`
to block until the services answer.

## What this is not

Worth being clear, so you do not design around something that is not there:

- **The SQL endpoint is read-only.** It serves `SELECT`, `EXPLAIN`, `SHOW` and session
  commands. A write comes back as `cannot execute this statement in a read-only gateway`.
  Writes go through the application that owns the table, or through the importer.
- **It listens on loopback.** Exposing it on a network means handling TLS trust and
  credential distribution yourself.
- **It is one node.** No replication, no failover.
- **There is no vector search.** Embeddings round-trip fine as arrays, but there is no
  distance function and no vector index. See [FAQ and limits](../faq-and-limits/).

## If it does not come up

The logs are JSON lines, one event per line:

```sh
tail ~/.local/share/runink-barn/log/gateway.log
tail ~/.local/share/runink-barn/log/objectd.log
```

Every installer message carries a `BARN-INST-NNN` code, and the failing step names the
log to read. If `status` shows the object server up and the gateway down, the gateway log
says why on its last line.

Ports already in use are the common cause; `--listen` moves the SQL endpoint. To start
over, run `runink-barn-install down` and install again.
