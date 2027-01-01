---
type: Guide
title: "Operating BARN"
description: "The six commands a BARN node answers to, what each one touches, and where to look when a service does not come up."
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Running BARN"
x-runink-order: 10
resource: "https://docs.runink.org/barn/admin-guide/operating/"
---

# Operating BARN

*The six commands a BARN node answers to, what each one touches, and where to look when a service does not come up.*

A single-node BARN is two services: an object server holding the files, and a
read-only SQL gateway in front of them. Both are managed by one command.

## The six commands

| Command | What it does |
| --- | --- |
| `up` | install, start, seed the sample table, verify |
| `status` | report each service, and whether the SQL port accepts connections |
| `stop` | stop both services; **data and credentials stay** |
| `down --yes` | remove everything this installer created, and nothing else |
| `verify` | read over TLS, confirm a write is refused, confirm a bad credential is refused |
| `token` | mint a credential for a client |
| `version` | print the installed version |

`stop` then `up` is a clean restart. Verified on a live node: after a stop and a
fresh `up`, `sample.customers` still answered with its twenty rows.

## What `status` tells you

```
BARN-INST-030  running  service=objectd  supervisor="systemd --user"
BARN-INST-030  running  service=gateway  supervisor="systemd --user"
BARN-INST-032  127.0.0.1:5433  SQL port accepts connections
```

Stopped, the same command reports `BARN-INST-031 stopped` for each service and
`SQL port not reachable`. The port check is separate from the service check on
purpose: a running unit that is not listening is the failure worth catching.

## Ports

| Port | Service | Bound to |
| --- | --- | --- |
| 5433 | SQL gateway (PostgreSQL wire, TLS) | `127.0.0.1` |
| 5434 | health | `127.0.0.1` |
| 9000 | object server | `127.0.0.1` |

All three are loopback by default. `curl http://127.0.0.1:5434/healthz` returns
`ok`. Use `--listen ADDR:PORT` to bind elsewhere, and read
[Security](../security/) first: binding off loopback changes who can reach the
gateway.

## Supervisors

`--supervisor auto` is the default and picks systemd user units when they are
available. On a machine without systemd, pass `--supervisor plain`. Both are
supported; the install verifies itself the same way under either.

Under systemd the units are `runink-barn-objectd.service` and
`runink-barn-gateway.service` in the user manager, so `systemctl --user status
runink-barn-gateway` works as you would expect.

## Logs

```
~/.local/share/runink-barn/log/gateway.log
~/.local/share/runink-barn/log/objectd.log
```

When a service does not come up, read the log for that service before anything
else. A gateway that exits immediately and leaves nothing but a usage line in
`gateway.log` is being started with the wrong arguments, not failing to bind.

## Useful flags

`--home DIR` installs elsewhere, `--wait SECONDS` blocks until the services
answer, `--dry-run` prints what would happen and changes nothing, `--yes`
skips the prompt. `--system` installs system-wide rather than for one user.
