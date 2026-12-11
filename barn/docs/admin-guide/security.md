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

*What a single-node BARN protects by default, what it does not, and what changes the moment you bind off loopback.*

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

## Credentials

`runink-barn-install token` mints a credential and prints a username and a
password. The username *is* the capability. **Each call mints a new one** — it
does not print an existing credential, so treat every call as issuing access,
and issue one per client rather than sharing a single pair.

There is no revocation list in a single-node install. A credential stops working
when it expires. If one leaks and you cannot wait for the expiry, the lever you
have is replacing the gateway signing material and reissuing, which invalidates
every outstanding credential at once.

## Certificates

The CA and the gateway certificate are generated per install, never leave the
machine, and **do not expire** — they are issued with a validity window that
runs past any plausible life of the node. That is deliberate for a local CA: it
removes a renewal task that would otherwise take a node down with no security
benefit, because the certificate is only ever trusted by clients you point at
`tls/ca.crt` yourself.

It also means the certificate's lifetime is not protecting you. The protection
is that the private key sits in a `drwx------` directory on one machine. Anyone
who can read that directory can impersonate the gateway, so back it up with the
same care you would give a private key, and do not copy it between hosts.

## Binding off loopback

`--listen ADDR:PORT` and `--advertise HOST` make the gateway reachable from
elsewhere. Before you do that, understand what changes:

- The gateway certificate covers `localhost`, `127.0.0.1` and `::1`. Reaching it
  by any other name means clients cannot verify it with `verify-full` until the
  certificate covers that name.
- Loopback was doing a lot of the work. Once the port is routable, the only
  things between a stranger and your data are TLS and a capability credential.
- Nothing in BARN rate-limits authentication attempts. Put it behind something
  that does, or keep it on a network where that is not a concern.

## What a single-node BARN does not have

Worth stating plainly so nobody designs around a feature that is not there:
no user accounts or roles, no audit log of queries, no revocation list, no
rate limiting, no replication or failover, and no sign-in flow — the PostgreSQL
wire protocol has nowhere to put a browser redirect, so there is no identity
provider to connect.

If you need those, a single-node install is the wrong shape for the job.
