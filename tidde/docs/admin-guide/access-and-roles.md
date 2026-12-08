---
type: Guide
title: "Access and roles"
description: "TIDDE admits approved accounts only. Creating an account on the sign-in page does not give access. This page describes who decides access, the roles, the Admin page, the console's write lists, and how an instance's member list reaches each Runink application."
tags: [tidde, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/docs/admin-guide/access-and-roles/"
---

# Access and roles

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

TIDDE admits **approved accounts only**. Creating an account on the sign-in page does not give access. This page
describes who decides access, the roles, the Admin page, the console's write lists, and how an instance's
member list reaches each Runink application.

## Who may sign in

- Sign-in is **Google**, and Google must have verified the address (`rust/crates/tidde-console/src/s00b_auth_tenancy/google.rs`). The address must then be on the console's sign-in list, `CONSOLE_ALLOWED_EMAILS`. If that list is not set, the console falls back to one hosted e-mail domain, `CONSOLE_ALLOWED_HD`. **With neither set, nobody may sign in** (`authcfg.rs`, `email_allowed`).
- Each installation can also enable a **password administrator** sign-in (`CONSOLE_ADMIN_PASSWORD`); the sign-in page then shows a user name and password form beside the Google button. It is the break-glass path for the installer and is described in the private install guide.
- **Members are added by an instance admin**, on the Admin page (below). Subscribers who buy a seat are admitted for their own instance only, as `writer`.

## Roles

A member of an instance has one role (`grpc/operators/tidde/api/v1alpha1/clientinstance_types.go`):

| Role | May |
| --- | --- |
| `admin` | everything a writer may, plus manage the instance's members on the Admin page |
| `writer` | use the instance and change what the console lets a writer change |
| `reader` | read only; this is also the default when a grant names no role |
| `supplier` | a counterparty of the tenant, tied to one party id. A supplier is not a member of the tenant and is passed only to the app that knows suppliers |

A grant can carry an **expiry date**; after it the operator stops passing the address on and the grant lapses by itself. A grant with no expiry never lapses. A role word the console does not recognise is shown as "Role not recognised" and never counts as any role, above all not admin.

During a trial every account has the same trial; see [Trial and subscription](/tidde/admin-guide/trial-and-subscription).

## The Admin page

**Admin** (`?tab=admin`) sits at the top of the rail footer, above the account row (avatar, e-mail, Settings gear, sign-out). The rail draws it only when the server says you administer the **instance in focus** (drilled into from the Overview's instances); every access request re-checks the role. Without an instance in focus the page asks you to choose one first.

| Section | What it does |
| --- | --- |
| **Members** | who may use the instance, and with which role; invite, change a role, remove |
| **Seats** | the seats the instance counts through billing. An invite or a removal takes or hands back a seat. When the installation has no payment provider the section says billing is not connected |
| **Carrier: phone messages and calls** | the contacts an audit may be sent to, and the carrier this instance sends through. Only a contact on this list can be reached |
| **Platform settings** | the GitHub organisation and the repositories the agents work in, which agent features are switched on, and the cloud providers. Platform console only. Saving is refused unless the console lists you as an admin of that setting |

A member change is made against the version of the instance you read, so a raced change is refused rather than silently undone. A change shows as **pending** until the application has picked up the new list. Nobody changes their own role or removes themselves, and the last admin cannot be removed or demoted (`ui/access` contract: "never your own; never the last admin").

## The console's write lists

Signing in lets you read. A **privileged write** also needs the console's write list for that kind of change to name you; every attempt, allowed or refused, is recorded in the audit chain. The **Harness** page (DataEx) shows which lists are set, their size, and whether **you** are on each (`GET /api/access`, which never returns another person's address).

Each list is an optional setting of the console. **Not set means every identity the console admits** (it is not a wildcard: sign-in itself is closed by the sign-in list), except where the table says otherwise. With no sign-in method configured at all, privileged writes are refused outright, because nobody could be named in the audit trail.

| List (setting) | Governs | When it is not set |
| --- | --- | --- |
| Agent admins (`CONSOLE_AGENT_ADMINS`) | arming agents, acting on Harness findings, the GitHub configuration | every signed-in operator |
| Connection admins (`TIDDE_CONNECTION_ADMINS`) | the connection registry, cloud providers and connectors | every signed-in operator |
| Instance admins (`CONSOLE_INSTANCE_ADMINS`) | the Ask TIDDE tools that change something, such as creating a client instance | every signed-in operator |
| Intelligence admins (`TIDDE_INTELLIGENCE_ADMINS`) | dialling tenant sources, Resolve actions, reading the restricted knowledge graphs | every signed-in operator |
| Runner admins (`TIDDE_RUNNER_ADMINS`) | enrolling and revoking data-access runners, issuing or revoking their enrolment tokens, adding or removing servers (Cluster › Servers) | every signed-in operator |
| Skill admins (`TIDDE_SKILL_ADMINS`) | registering, changing, enabling and disabling skills (DataEx › Agents › Skills); every change is attributed and audited | every signed-in operator |
| Session admins (`CONSOLE_SESSION_ADMINS`) | ending another person's sessions, reading the audit trail and the sign-in log | the platform admin (`TIDDE_PLATFORM_ADMIN`) if set, else **nobody**; everyone may still end their own sessions. The list lives in the console's metastore; the setting only seeds it on first start |
| FORGE owner (`FORGE_OWNER_EMAIL`) | the Build studio's writes to GitHub (create repositories, file work, push `forge.yaml`) | **nobody**: the writes are refused |

`CONSOLE_ALLOWED_EMAILS` and `CONSOLE_ALLOWED_HD` are the first two entries `/api/access` reports (`rust/crates/tidde-console/src/s08_access_personas_briefs/access.rs`). The installer sets the lists; the private install guide names where.

## How an instance's members reach the apps

TIDDE is the writer of an instance's member list, the `spec.users` of its `ClientInstance`. The operator projects it into the application's pod (for example `AUTH_ALLOWED_EMAILS`), so a changed list rolls the Deployment. An application instance may edit the members of its **own** instance and nothing else: a guard policy refuses any other change by the instance's own service account. Each application maps the role to its own role names.

## Relationship-based access

Relationship-based access narrows, and never widens, the live grant on the console's instance doors only: the Admin page's members service, Send / Call, the knowledge read routes and ingest, the instances overview, Open this instance, the tenant agent doors, and the knowledge graph's per-app graphs. It is not enforced anywhere else; every other privileged write is the lists above (`access.rs`, `REBAC_NOT_WIRED_REASON`). The boundaries it applies: an instance being deleted grants nothing, a suspended subscription caps every relation at reader, a reader never satisfies a write, a writer never satisfies an admin action.
