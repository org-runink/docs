---
type: Guide
title: "Public edge ingress"
description: "How the public HTTPS edge works: HAProxy in front, a small Rust auth service that signs short-lived tokens, a layer-4 relay, certificate renewal and dynamic DNS."
tags: [tidde, admin, administration, edge, haproxy, tls]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/admin-guide/public-edge-ingress/"
---

# Public edge ingress

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The public edge is the one place the internet reaches the apps: it terminates TLS, decides who may pass, and routes each host name to its app. It is built from five small parts (`docs/design/edge-haproxy-2026-11-30.md`).

> **Warning:** **Cut-over is in progress.** The Go `devgateway` still serves the public hosts and still builds until traffic has moved, host by host, to HAProxy. The Rust parts below are built and tested; the move is made by the platform owner, one host at a time, with the old edge kept running for rollback (`grpc/infrastructure/apps/_shared/edge/README.md`). Whether a given installation has moved is not something this page can tell you.

## The parts

| Part | Crate | Job |
| --- | --- | --- |
| **HAProxy** (3.4) | none: configured by the generator | TLS, routing by host name, gRPC and gRPC-web, gzip, token verification |
| **Config generator** | `rust/crates/tidde-edge-config` | writes the HAProxy configuration from a typed routes file |
| **Auth service** | `rust/crates/tidde-edge-auth` | login, callback, logout, refresh and instance entry; signs the session tokens and writes the files HAProxy reads. Listens on loopback only |
| **SNI relay** | `rust/crates/edgerelay` | a layer-4 relay that forwards TLS by host name without terminating it |
| **Certificate sync** | `rust/crates/certsync` | obtains the wildcard certificate by DNS-01 and stores it in a cluster Secret |
| **Dynamic DNS sync** | `rust/crates/ddnssync` | keeps the platform's public A records on the current public IPv4 address |

## How a request is decided

There is **no Lua and no per-request call to the auth service**. HAProxy verifies the token itself (`jwt_verify`), and the auth service only mints tokens.

1. Every inbound `Forwarded`, `X-Real-Ip`, `X-Forwarded-*`, `X-Received-At*`, `X-TLS-*`, `X-Auth-Request-*` and `X-Edge-*` header is deleted. The proxy then sets its own, so a backend can believe them only when they come from the proxy.
2. A host that is not in the routes file is refused with `421`. `/healthz` is the only path answered without authentication.
3. `/auth/login`, `/auth/callback`, `/auth/logout` and `/auth/refresh` go straight to the auth service on loopback.
4. For every other path on an OIDC host HAProxy reads the `__Host-runink_session` cookie and accepts only an **ES256** token, signed by one of the configured key files, not expired, with `aud` equal to this host. A browser with no valid token is redirected to `/auth/login?next=<path>`; anything else gets `401`. A token for another host, or of the wrong kind, gets `403`.
5. The identity headers (`X-Auth-Request-Email` for a person, `X-Auth-Request-Machine` for a machine) are set only from the verified token, never from the visitor.

### Tokens

A session token is an ES256 JWT with claims `iss`, `sub`, `kind`, `aud` (the host), `iat`, `exp`, `jti` and `email` or `inst`. It lives **at most 10 minutes**. The longer-lived refresh cookie (`__Secure-runink_refresh`, path `/auth/`) is read only by the auth service. Because a token is valid until its `exp`, ending a session takes up to 10 minutes to reach the proxy.

### Host kinds

The routes file gives each host an `auth` mode; a route with no `auth` is `oidc`:

| `auth` | Who may pass |
| --- | --- |
| `none` | anyone; for a public site |
| `oidc` | a person who signed in through the OIDC login, or a machine token |
| `machine` | a caller with an opaque bearer token `rkm_...`. HAProxy looks up the SHA-256 of the whole token in `machine-tokens.map`; each machine has a limit on concurrent requests (`429` with `Retry-After: 5` when exceeded) |
| `instance` | a person entering a customer's instance. The token's `inst` claim is looked up in `instances.map`; the proxy follows it only to an address inside the configured `instance_allow` network ranges and a port in `instance_ports`, else `503` |

### Key rotation

Up to four public key files are listed in the routes file (default `/etc/haproxy/jwt/current.pem` and `next.pem`); all are tried on every request. To rotate: add the new key as `next`, reload, switch the signing key, then promote it to `current`. A missing key file is a configuration error, and the running proxy is left unchanged.

## Generate the configuration

```sh
tidde-edge-config --fragment routes.toml > /etc/haproxy/conf.d/10-edge.cfg
tidde-edge-config --standalone routes.toml > haproxy.cfg
```

`--fragment` is the default and is what the River image loads after its base file; it opens no port on its own, and the operator opens 80 and 443 on purpose. `--standalone` prints a complete file. The exit code is `0` for success, `1` for an invalid routes file (nothing is printed, so a bad file never replaces a working proxy) and `2` for a usage error (`rust/crates/tidde-edge-config/src/main.rs`).

A route names the host, a frontend, optionally a backend and a native gRPC upstream, and the auth mode. A minimal public route:

```toml
[[route]]
host = "www.example.com"
frontend = "http://[2001:db8::10]:8080"
auth = "none"
```

Every value that lands in the configuration is checked against a strict character set, so a routes file cannot inject directives. HAProxy checks the result itself before it starts: `haproxy -c -f /etc/haproxy/haproxy.cfg -f /etc/haproxy/conf.d`.

## The auth service

`tidde-edge-auth` listens on a loopback address only (`EDGE_AUTH_LISTEN`; a non-loopback address is refused). It requires `EDGE_AUTH_STORE` (the durable refresh-token store) and `EDGE_AUTH_JWT_KEY_FILE` (the signing key, PKCS#8 PEM, mode 0600). It writes the public key files to `EDGE_AUTH_JWT_DIR` (default `/etc/haproxy/jwt`) and the map files to `EDGE_AUTH_MAPS_DIR` (`rust/crates/tidde-edge-auth/src/config.rs`).

## Certificates

`certsync` is a run-once job. It obtains a Let's Encrypt wildcard through the DNS-01 challenge and writes it to a `kubernetes.io/tls` Secret. A certificate that is valid for longer than `CERTSYNC_RENEW_BEFORE` (default 720 hours) is left untouched, so the job is cheap to run often. It needs `CERTSYNC_EMAIL` (a role address you control); other settings are `CERTSYNC_DOMAINS`, `CERTSYNC_ZONE`, `CERTSYNC_SECRET`, `CERTSYNC_SECRET_NAMESPACE`, `CERTSYNC_ACME_DIRECTORY`, `CERTSYNC_PROPAGATION` (default 300 seconds) and `CERTSYNC_DNS_PROVIDER` (`he` by default, or `namecheap`). Provider keys are read from the environment only, never from arguments, and are never logged (`rust/crates/certsync/src/lib.rs`).

HAProxy loads PEM files (certificate then key) from its certificate directory. After a renewal, copy the new PEM there and reload HAProxy. There is no on-demand certificate issuance: a host without a certificate fails the TLS handshake rather than falling back to a self-signed one.

## Dynamic DNS

`ddnssync` keeps the public A records on the box's current public IPv4 address. It asks several independent reflectors over IPv4 and **fails closed**: at least two must agree (`DDNS_MIN_AGREE`, never below 2) before an address is published. Settings: `DDNS_ZONE`, `DDNS_HOSTS`, `DDNS_REFLECTORS`, `HE_DDNS_A_KEYS` and `DDNS_DRY_RUN=true` to report without changing anything (`rust/crates/ddnssync/src/lib.rs`). Both jobs are in `grpc/infrastructure/apps/_shared/edge/` (`box-edge-tls.yaml`, `box-edge-ddns.yaml`) and do not depend on the old edge.

## The SNI relay

`edgerelay` reads only the server name from the TLS ClientHello, replays those exact bytes to the origin and then copies encrypted bytes in both directions. It never terminates TLS and holds no key. `RELAY_LISTEN` sets the listen address, `RELAY_ORIGIN` the origin (use an address such as `[2001:db8::1]:443`) and `RELAY_ALLOW_SNI` the host names it will forward; any other name is refused, and an empty list makes it refuse to start so it cannot run as an open relay (`rust/crates/edgerelay/src/lib.rs`).

## When something fails

| Failure | Result |
| --- | --- |
| auth service down | people with a token keep working until it expires (at most 10 minutes); new logins and refresh fail closed |
| no, expired, tampered or wrong-key token | `302` to login for a browser, `401` otherwise |
| token for another host | `403` |
| unknown host | `421` |
| a backend down | `503` for that host only |
| key or map file missing at start or reload | the new configuration is refused; the running proxy is unchanged |
| a map file emptied | machine hosts answer `401`, the instance host `503` |
| the proxy clock is wrong | evidence timestamps are wrong: keep time synchronisation running and monitored |

## What the design does not give

Revoking one session at once is not possible: a session ends at its token's `exp`. A machine token is revoked by removing its line from the map and reloading. The design lists as not yet proved: gRPC and h2 through the dynamic backend, a rotation with a real reload, the TLS handshake headers under a real client, and mutual TLS to the FACE ambassador.
