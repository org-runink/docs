---
type: Troubleshooting
title: "Troubleshooting DataEx and the harness"
description: "Error messages from sign-in, connections, the connection manifest command, runners and judgements, each quoted from the source that emits it, with cause and fix."
tags: [tidde, user, dataex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DataEx"
x-runink-order: 35
resource: "https://docs.runink.org/tidde/docs/user-guide/dataex/troubleshooting/"
---

# Troubleshooting DataEx and the harness

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Every message below is quoted from the code that emits it. Placeholders in angle brackets stand for values the console fills in.

## Sign-in and permissions

**`{"error":"unauthorized"}` (401)**
: There is no valid console session. Sign in again. If nobody can sign in, check the console boot log for the next entry (`grpc/operators/tidde/internal/console/auth.go`).

**`🛑 CONSOLE SIGN-IN DISABLED — a sign-in method is configured but the session store … cannot be mounted …`**
: The console cannot reach its session store, so every sign-in is refused. Tell your installer; the mount is retried on the next sign-in. The message points at the envelope key and the object-store wiring.

**`<you> is not permitted to change connections on this console (TIDDE_CONNECTION_ADMINS)`**
: The allowlist named at the end is set and does not name you. The same shape appears for the other privileged writes, ending in the name of their list (for example the agent-admin list for acting on harness findings, or the intelligence-admin list for estate actions). Ask an admin to add you. `GET /api/access` shows which lists are set and whether you are on each (`grpc/operators/tidde/internal/console/auth.go`, `access.go`).

**`this console has no sign-in configured, so a connection change would be unattributable — …`**
: Writes are refused outright on an open console, because there would be no actor to name in the audit trail. Configure a sign-in method. Runners have the equivalent message about a runner change.

**`no verified console identity on this request`**
: The session carries no verified email. Sign out and sign in again.

## Connections

**`the connection registry is not configured on this console`**, or `GET /api/connections` answering 503
: The registry did not open at boot. The console log says `connection registry unavailable`. The usual cause is that the console cannot resolve the key-encryption key the registry seals with (`grpc/operators/tidde/internal/console/connections.go`).

**`no connection with id <id>`** (404)
: A stale id, for example from a cached list. Reload the page.

**`expected /api/connections/{id}`** (404)
: The path is nested (`a/b`). Ids are plain identifiers, because each id names a credential file.

## tidde connection register

**`no console named: pass --console-url or set TIDDE_CONSOLE_URL.`**
: There is no default console, by design: every installation has its own.

**`console URL "<url>" must be https: this request carries your console session AND the credential bundle this manifest declares`**
: Use https. Only loopback hosts may be plain http.

**`no console session: set TIDDE_CONSOLE_SESSION to an existing … cookie value, or set a console user and a console password …`**
: Export `TIDDE_CONSOLE_SESSION`, or `TIDDE_CONSOLE_USER` and `TIDDE_CONSOLE_PASSWORD`. Neither is read from `tidde.yaml`.

**`the console at <url> has no password sign-in configured (CONSOLE_ADMIN_PASSWORD is unset there); use TIDDE_CONSOLE_SESSION with a session cookie instead`**
: The console only offers Google sign-in. Copy a session cookie instead.

**`the console at <url> could not issue a session (its session store … is unavailable), so nobody can hold one there — no client-side setting can work around it`**
: A server-side fault. Fix the console's session store.

**`connection "<id>" has type "<t>", which this console's connection catalog does not describe …`**
: The type is not in the target console's catalog (`GET /api/connection-types`). The message lists the described types.

**`connection "<id>": settings["<k>"] is not a setting the <type> connector reads, …`**
: Use the setting names the catalog reports.

**`fromEnv is required — it is the NAME of the environment variable the credential is read from`**
: A credential entry needs `fromEnv` (or `fromSecret`, which only the console's own in-cluster reconcile can resolve), and a `value` field is a parse error (`grpc/internal/connmanifest/manifest.go`).

**`BLOCKED`** in the report
: A declared credential or a `${VAR}` is unset or empty. Nothing was written and the run exits non-zero. Export the variables the report names.

**`DRIFTED`**, non-zero exit
: The console's record differs from the manifest. It was probably edited in the console. Nothing is written until you decide which side is right, then re-run with `--adopt-drift` if the manifest wins (`grpc/internal/cli/connection.go`).

## Runners

**`address "<a>" … — enter host:port, where host is an IPv4 address, a [bracketed] IPv6 address or a DNS name`**
: Remove any scheme (`://`), userinfo (`@`) or zone id (`%`). Bracket IPv6 addresses, and use a port from 1 to 65535 (`runners_address.go`).

**`a runner named "<n>" is already registered`**
: Runner names are unique. Pick another.

**`runner <id> "<n>" is already enrolled; a token enrols a PENDING runner only — revoke it and enrol a new one to replace it`**
: Revoke it and add a new runner.

**`runner <id> "<n>" is revoked and can never enrol again — enrol a new runner`**
: Revocation is permanent. Enrol a new runner.

**`the built-in "console" runner cannot be revoked — it is this console process`**
: Runink managed has no lifecycle.

**An estate action ends `runner_offline` with "… connected; dispatch arrives …"**
: The runner is connected, but TIDDE has no dispatch path to a runner yet. Estate actions run on the Runink managed runner: choose Runink managed (`console`) for the action (`estate_engine.go`).

**`runner_unknown`, `runner_revoked`, or `failed` "runner registry unavailable"**
: The runner the connection names is not registered, was revoked, or the registry could not be read. In every case nothing was dialled, here or anywhere else, and nothing falls back to another runner. Each message names the remedy.

## Judgements

**`judgement submission is not configured (TIDDE_JUDGEMENT_INGEST_TOKEN unset), so this endpoint accepts nothing`** (503)
: No submitting platform has been onboarded yet. Until an admin issues the token, the judge reports unable-to-judge.

**`bad ingest token`** (403)
: The submitter's bearer does not match the ingest credential.

**`the submission ingest token has no authority here: a platform that submits findings does not judge them. …`** (403)
: A submitter's token was presented at `POST /api/judgements`. Only TIDDE's judge agent, authenticated as the GitHub App for the console's org, may post verdicts (`judgements.go`).

**`token does not carry the App's rights for org "<org>"`**
: The agent's bearer is not an installation token or user token of TIDDE's GitHub App for this org.

**`this console does not know its GitHub org: the TIDDE GitHub App names no installation it can read and TIDDE_GITHUB_ORG is unset, …`**
: Mount the App key or set the GitHub organisation setting. Every App-token door (for example `/api/judgements`, `/api/data-governance-estate`, `/api/session-runs`) refuses until one of them is present.
