---
type: Guide
title: "Runners"
description: "What a runner is, the managed runner and self-hosted runners, how an organisation admin adds one with a one-time ticket or deploys one from Settings > Integrations > Runners, how a connection is bound to a runner, and how fetches and credentials reach it."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/runners/"
---

# Runners

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

A **runner** is the process that reads your sources: it dials your warehouses, APIs,
readers and cameras. The FACE control plane stores connections and serves the app, and it
does not read sources itself on a self-hosted runner's behalf. You manage runners in
**Settings > Integrations > Runners**. Adding, editing, revoking and deploying runners is
for an organisation admin only; a Writer or Reader can look at the page.

Every connection is bound to one runner. A fetch must name a runner, and a fetch with none
is refused with `no runner is selected`.

## Kinds of runner

| Kind | Where it runs | How it connects to FACE |
| --- | --- | --- |
| **Runink managed** | Part of the server. The default for every connection. It can never be revoked. | The control plane dials it over mutually authenticated TLS. There is no plaintext fallback. |
| **Self-hosted runner** | A machine in your network, on a cloud VM, or in Snowflake or Databricks. | Either FACE dials the runner at the address you entered (on-premise, Google Cloud VM), or the runner connects out to FACE's runner channel (Snowflake, Databricks). Either way FACE and the runner use mutual TLS on FACE's own runner certificate authority. |
| **Enrolled runner (outbound stream)** | Any process started with a service-account token. | The runner dials out to FACE and holds one long-lived stream. See the last section. |

The page lists the managed runner as **Runink managed**, then your runners. A runner's
state is shown as unknown until FACE has observed it: a runner written down in a form has
not been checked, and the managed runner reads as running only when a live heartbeat is in
the replicated registry.

## Why data can stay in your network

A self-hosted runner runs the whole fetch on your machine. It reaches your sources from
inside your network, and only the fetch result travels back. Your sources need no inbound
firewall rule and no public address.

## Bind a connection to a runner

In the **New connection** wizard, the **Runner** step reads "Where this source is read
from". Every test and read of the connection runs on the runner you pick. If that runner
cannot run it, the action is refused. It is never run somewhere else instead. With only the
managed runner the step is skipped.

A connection is refused, with the reason, when its runner is not set up yet, is not
connected, was revoked, or names a runner that is not registered. Move it to another runner
to fix it. The Runners tab shows which connections are bound to an unknown runner.

A connection bound to a self-hosted runner cannot be tested from the page yet. FACE says it
does not dispatch connection tests to user runners and that nothing was dialled.

## Add a self-hosted runner

1. Open **Settings > Integrations > Runners** and choose **Add runner**. You need the organisation admin role.
2. Choose **Where does it run?**
   - **I'll start it myself**: you get a one-time ticket and start the runner on your host.
   - A deploy target (below): the server creates the runner there and hands it the ticket inside the target. The ticket is never shown.
3. Give it a name: lower-case letters, digits and inner hyphens, for example `plant-a-edge`. Connections pick a runner by this name.
4. Give it an address: host and port, with IPv6 in brackets, no `https://` and no user name. The runner must be reachable from the server at that address. A runner that connects out to FACE (Snowflake, Databricks) has no address.
5. Save. The page shows the ticket once, with a command to run on the runner host. Put the ticket in a file readable only by you, as the command shows; it is never passed on the command line.

A ticket is single use and expires after 15 minutes. If it is lost, or the server restarts
before the runner is reachable, choose **New ticket** on the runner's card: the unused
ticket stops working. The runner uses the ticket once to get its certificate, then waits for
the server to connect.

FACE can add a runner only when it holds a runner certificate authority. If it does not, the
page says so and names the setting (`FACE_RUNNER_CA_DIR`); without it FACE cannot issue a
ticket or enrol a runner. A runner whose certificate has expired is set up again with a new
ticket.

To change a runner's address, edit it: the runner keeps its certificate and needs no new
ticket. **Revoke** is final: the server stops connecting to the runner, its certificate and
any unused ticket stop working, and the connections bound to it cannot be read until you
move them. Nothing runs anywhere else instead.

## Deploy a runner from the page

When the server offers deploy targets, **Where does it run?** lets the server create the
runner for you. The targets are:

| Target | What you give it | How it connects |
| --- | --- | --- |
| On-premise host over SSH | SSH host and port, an unprivileged account (never root), the id of an SSH key the server already holds, rootless container (Podman) or user service (systemd --user) | FACE dials the runner |
| Google Cloud | Project, zone, Compute Engine VM or Cloud Run, machine type, network, a runner service account, a deployer identity, an image pinned by digest | FACE dials the runner |
| Snowflake | A Snowflake connection, which carries the account, warehouse, database, schema and compute pool | The runner connects out to FACE |
| Databricks | A Databricks connection, a job cluster, node type, and a runner binary in a volume with its SHA-256 | The runner connects out to FACE |

The flow:

1. Fill in the form and choose **Review plan**. The plan lists the steps, the permissions needed, the artifact, how the ticket is delivered, the teardown, and how the runner will connect. For an on-premise host it shows the SSH host key the host presents: compare it on the host and confirm it. Every later connection refuses a different key.
2. Confirm. The deploy runs only if the plan's digest matches what you reviewed. A changed artifact, host key or target refuses it.
3. A status panel on the runner's card follows the deployment. **Check now** asks the target for its state (or says why it could not).
4. **Redeploy** re-issues the ticket and provisions again. **Decommission** needs the runner's name typed back, revokes first, then removes it.

Nothing secret is typed on this page: targets name a credential by reference (a connection
or an app secret id). A failed deploy revokes its ticket and rolls back what it created.
The server never pushes an image: on-premise streams the runner archive or binary it holds
over SSH, Google Cloud pulls your digest-pinned image from your registry, and Databricks
runs a SHA-256-checked binary from your volume.

Snowflake and Databricks targets are offered only when FACE has a runner-channel address and
listener configured (`FACE_RUNNER_CHANNEL_ADDR` and `FACE_RUNNER_CHANNEL_LISTEN`). Without
them the page lists those targets as unavailable and says why. Deploying is closed to
anyone who is not an organisation admin, and a service account cannot deploy.

## Fetches and credentials on a runner

When a fetch runs on a self-hosted runner, FACE dials it with mutual TLS (or uses the
channel the runner holds open), seals the connections' credentials to the runner for that
one dispatch, and relays the result.

- No session token is sent to a self-hosted runner, so a runner holds nothing it could replay against FACE.
- There is no fallback. A fetch bound to a runner that is pending, revoked or unreachable fails with that runner's reason, for example `self-hosted runner <id> unavailable — the fetch does not run elsewhere`.
- For the managed runner the control plane reads a connection's credential bundle once per dispatch (an audited read) and seals it to the runner's in-memory key. The runner opens it only for a verified peer, uses it for that fetch and never writes it to disk. A restarted runner has a new key, so earlier sealed credentials cannot be opened.

A deployment can require runner isolation (`REQUIRE_RUNNER_ISOLATION=true`), so that a SQL
fetch fails instead of falling back to the control plane when the runner cannot be reached:
`<engine>: runner isolation enforced but runner unreachable — refusing control-plane execution for <connection>`.

## Health and switching a runner off

- `ListRunners` always lists the managed runner. Its `state` is `RUNNING` only when a live heartbeat is in the replicated registry; otherwise `UNKNOWN`, with a description saying liveness was not observed.
- `GetRunnerHealth` reports the answering process's CPU, memory and goroutine count. Anything it does not measure is named in `unmeasured` and is never reported as zero.
- An admin can switch a runner active or inactive for Fetch (`SetRunnerActive`). An inactive runner is not offered by Fetch and a fetch that names it is refused. Nothing about the runner itself changes. The managed runner can be switched off too; Fetch then has no runner until another is active.

## Warehouse runner settings

Snowflake and Databricks connections can carry runner-deploy settings such as a compute
pool, image, network rule, cluster policy, node type or artifact checksum (see **SQL
warehouses and databases**). FACE format-checks them when the connection is saved: a value that looks
like a credential is refused, `runner_artifact` must not contain a `..` segment, and
`runner_artifact` and `runner_artifact_sha256` must be given together.

## Enrolling a runner over an outbound stream

A runner process can also enrol itself with a service-account token. This uses
`RunnerEnrollmentService.Enroll`, one bidirectional stream:

1. **Get a credential.** An organisation admin mints a service-account key for their own tenant. Only a service-account credential can enrol. A person's session, even an admin's, is refused with `runner enrolment requires a service-account credential; a user session token cannot enrol a runner`.
2. **Configure the runner.** Set these environment variables:

| Variable | Meaning |
| --- | --- |
| `RUNNER_ENROLL_ADDR` | The FACE gRPC address as the runner can reach it. Setting it turns enrolment on. |
| `RUNNER_ENROLL_TOKEN` | The service-account token. Required whenever the address is set; the runner refuses to start without it. |
| `RUNNER_ID` | A stable id kept across restarts. Up to 64 characters from `A-Z a-z 0-9 - _ .`. Generated when empty. |
| `RUNNER_NAME`, `RUNNER_VERSION` | Display only. |
| `RUNNER_ENROLL_TLS` | TLS with system roots is always used. `false` is refused: the runner logs `Runner enrolment refused: RUNNER_ENROLL_TLS=false is not supported` and does not enrol. Terminate TLS in front of the control plane instead. |

3. **Hello.** The first message must be `RunnerHello` (`runner_id`, `name`, `version`, `capabilities`, `load_score`). Any other first message is refused.
4. **Accepted.** FACE answers `EnrollmentAccepted` with the tenant-namespaced `runner_id`, the `tenant_id` taken from the verified token (never from the hello) and `heartbeat_interval_seconds` of 15.
5. **Work.** FACE sends `RunnerWorkAssignment` messages, each with a `dispatch_id` and a `RunFetchRequest`. The runner answers with a `RunnerWorkResult` carrying the same `dispatch_id` and either a response or an `error`.
6. **Heartbeat.** `RunnerHeartbeat` messages update `load_score`.
7. **Disconnect.** Closing the stream de-registers the runner. A runner that enrols again with the same id replaces its previous stream. A runner whose stream ends reconnects after 5 seconds.

FACE waits up to 10 minutes for a result. If none arrives it reports `runner "…" accepted the
work and has not answered within 10m0s — the run may still be in progress there`, and does
not retry the work on the control plane. Enrolled runners are listed only to their own
tenant, and a runner's `name`, `version` and `capabilities` are its own statements that
FACE does not verify.
