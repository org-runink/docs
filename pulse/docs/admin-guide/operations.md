---
type: Guide
title: "Operations"
description: "Administrator page on running PULSE: the health check, self-healing, the log lines worth watching, the production gate, TLS, rate limiting, the licence gate, and where the data is and how to back it up."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/admin-guide/operations/"
---

# Operations

This page is for the administrator of a PULSE instance. It covers how to tell the server is alive, what the self-healing agent does, which log lines matter, and the startup checks that refuse an insecure configuration.

## Health

`GET /health` always answers HTTP 200 with:

```json
{"status":"ok","model_ready":false,"port":8080}
```

The status code is deliberately unconditional. PULSE serves every non-AI
feature without a model, so a readiness probe here should catch a wedged or
unbound server, not an AI outage. Read `model_ready` for the model. It is true
only when the engine is running **and** has confirmed it can serve a request.

## Self-healing

PULSE watches its own health and reacts to what it finds.
`SelfHealService/GetStatus` shows it working: whether it is healthy, the
last event, recent events, and how many remediations were tried and failed.
The service only observes.

Remediation is **automatic by default** and limited to non-destructive actions, otherwise it notifies you.
Nothing deletes data or touches a security control. See the
**self-healing operations agent** card.

To turn automatic remediation off, set `SELF_HEAL_AUTONOMOUS=false`. Plans are
still reasoned and recorded, but none is applied.

## Logs

Logs are OpenTelemetry-shaped JSON on stdout, with `service.name`
`pulse-backend` and the version from `APP_VERSION`. Lines worth watching:

| Log line | Meaning |
| --- | --- |
| `refusing to start: ...` | A fatal startup condition. The rest of the line names it. |
| `AUTHENTICATION DISABLED — every request will be rejected as Unauthenticated` | The session key is one that authz refuses. Fix `PULSE_JWT_SECRET`. |
| `gRPC reflection ENABLED` | Reflection is on. It should not be on a deployed instance. |
| `security config validated`, or a warning listing problems | The result of the production gate |

## The production gate

At startup PULSE checks for insecure configuration:

- The session key is missing or refused.
- `CORS_ALLOWED_ORIGINS` is unset or contains a wildcard. The backend serves no web bundle and the image no longer sets `PULSE_WEB_DIR`, so there is no same-origin exemption unless someone sets it by hand (do not).

With `PULSE_ENV=production`, either problem stops the server with `refusing to
start in production`. Otherwise it is a warning.

A missing or refused session key is the exception: it stops startup on every
deployment, whatever `PULSE_ENV` says, because a server that cannot verify its
own sessions has nothing safe to do. What production adds is that the CORS
problem stops it too.

> **Warning:** Runink sets `PULSE_ENV=production` on production deployments, so a
> deployment refuses to start on an insecure configuration.
> Before applying it to a running instance, confirm the running server logs
> `security config validated`; otherwise the restarted server will not start. `PULSE_ENV`
> has no other effect: it does not touch billing or plans, and reflection has its
> own opt-in, `PULSE_GRPC_REFLECTION`.

## Audit pipeline health

Each stage of a one-line audit (**Audit a domain**)
reports its health to the operator console. A stage that wedges shows as stale
there rather than idle.

Every run ends with one log line, `audit <run id> (<domain>): <completed |
partial | failed> <reasons>`. A run has a time limit.

## TLS

Pick one:

| Setup | How |
| --- | --- |
| TLS at the edge (usual) | Nothing to set. The edge terminates TLS and speaks plain HTTP to PULSE. |
| Direct exposure | `PULSE_TLS_CERT` and `PULSE_TLS_KEY`. TLS 1.2 minimum, forward-secret AEAD suites only. |
| Service-plane mutual TLS | `MESH_MTLS=true`, with the mesh CA. Every client needs a mesh certificate. TLS 1.3 only. If the CA is unavailable, the server refuses to start rather than downgrade. |

## Rate limiting

`PULSE_RATE_RPS` and `PULSE_RATE_BURST` cap calls per peer IP. Over-limit calls
get `ResourceExhausted` before any other work. Off by default.

## Licence gate

With a licence configured (`LICENSE` or `LICENSE_FILE`, verified with
`LICENSE_PUBLIC_KEY`), every non-public call is refused with `license expired
or invalid` when its signature is bad or it has expired. With no licence
configured, nothing is gated.

## Where the data is, and backups

Everything PULSE keeps is in its appfs root, bucket `pulse` on the platform's
object store. Every object there is sealed under PULSE's own key, derived from
`TIDDE_ENVELOPE_KEK`. Back up that bucket with the object store, and keep the
KEK: without it the backup cannot be read.

Once encrypted rows in the new envelope format exist, **do not roll back** to a
build from before that format: it cannot read them.

### The speech block

`GET /health` also carries a `speech` block, so one request shows whether voice and audio can
work: `configured` (voice output is set up), `caller_key_set` and `caller_key_ok` (a caller key
file is named; it is there and not empty: yes or no, never its value), `reachable` (ttsd answered
its voice catalogue within the last 30 seconds), `unreachable_code` (why not: `voice_unauthorized`
means ttsd refused this app's key, `voice_key_unreadable` means the mounted key file is missing or
empty, `voice_unreachable` means no answer) and `last_error_code` (the code of the latest real
synthesis error, empty when the latest one worked). It never carries a URL, a key or ttsd text.
