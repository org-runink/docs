---
type: Guide
title: "Securing a BARN node"
description: "What a single-node BARN protects by default, what it does not, and what changes the moment you bind off loopback."
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Security"
x-runink-order: 40
resource: "https://docs.runink.org/barn/admin-guide/security/"
---
# Securing a BARN node

*What a single-node BARN protects by default, and the decisions that are yours to make.*

## What you get without configuring anything

- **All three ports bind to `127.0.0.1`.** Nothing is reachable from another
  machine until you ask for it.
- **The SQL gateway is TLS-only**, with a CA generated for this install. Clients
  connect with `sslmode=verify-full` against `tls/ca.crt`.
- **The gateway is read-only.** A write is refused by the gateway, not by a
  permission that someone can grant later.
- **Credentials are capabilities, not users.** A credential carries the tenants
  and tables it may read and an expiry; there is no account to escalate.
- **Data is sealed at rest.** The key lives in `secrets/`, which the installer
  creates as `drwx------`, as it does for `tls/` and `data/`.

## Issue one credential per client

`runink-barn-install token` mints a credential and prints a username and a
password. The username *is* the capability.

```sh
runink-barn-install token --user reporting
```

**Each call mints a new credential** — it does not print an existing one. Treat
every call as issuing access, and issue one per client rather than sharing a
single pair, so that withdrawing access from one consumer does not disturb the
others.

Give each credential the shortest expiry that suits the job. Expiry is the
mechanism that withdraws access on a schedule, so a short one is worth more than
a long one you intend to clean up later.

If a credential leaks and you need it to stop working sooner than its expiry,
replace the gateway signing material and reissue. That takes effect at once and
applies to every credential outstanding, so plan to reissue to every client in
the same maintenance window.

## Protect the key material

The CA and the gateway certificate are generated per install and never leave the
machine. Their private keys sit in `drwx------` directories, and **that file
permission is the protection**. Anyone who can read those directories can
impersonate the gateway.

Three habits follow:

- Treat `tls/` and `secrets/` with the care you would give any private key.
- Do not copy them between hosts. A second node with the same key is a second
  machine that can impersonate the first.
- Keep them with the backup, not beside it. `data/` restored without `secrets/`
  is unreadable; see [Backup and restore](../backup-and-restore/).

Rotate on a schedule you choose, and whenever someone who had access to the host
no longer should. The reissue path above is the same one you use for rotation.

## Decide what sits in front of it

`--listen ADDR:PORT` and `--advertise HOST` make the gateway reachable from
elsewhere. Make these decisions before you use them:

- **Keep the network boundary as the first control.** Reach the node over a
  private network, a VPN or an SSH tunnel, and leave the port itself on
  loopback wherever you can. Loopback does a great deal of the work in the
  default install, and routing the port moves that work onto you.
- **Front it with your own rate limiting and connection controls**, as you would
  any database you expose. BARN expects to sit behind the controls your estate
  already has rather than to replace them.
- **Extend the certificate to the name clients will use.** It covers
  `localhost`, `127.0.0.1` and `::1`; reaching it by another name means clients
  cannot use `verify-full` until the certificate covers that name.
- **Plan certificate renewal as part of the rotation habit above**, so a change
  of name or host is a scheduled task rather than an outage.

## Match the install to the requirement

A single-node install is one machine holding one copy of the data, reached
through a read-only gateway. Where your requirements go beyond that shape, meet
them deliberately:

- **A record of what was read or changed.** Collect it where you already collect
  such records, in front of the gateway or in the client, where it can carry the
  identity your organisation recognises.
- **Durability beyond one disk.** Take backups off the machine, on a schedule.
  Versioned tables let you read a table as it was at a retained version, which
  covers an overwritten row, but it is one disk; see
  [Backup and restore](../backup-and-restore/).
- **Identity from your existing provider.** Map your identities to capability
  credentials in the service that fronts BARN, and issue one credential per
  consumer as above.
