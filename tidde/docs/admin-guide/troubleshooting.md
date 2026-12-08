---
type: Troubleshooting
title: "Troubleshooting: sign-in, refused changes and the Overview"
description: "Problems with signing in, with refused changes, and with reading the Overview. Messages are quoted as the console shows them, so you can search for them. For other areas see the tr."
tags: [tidde, admin, troubleshooting]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Troubleshooting"
x-runink-order: 60
resource: "https://docs.runink.org/tidde/docs/user-guide/troubleshooting/"
---

# Troubleshooting: sign-in, refused changes and the Overview

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Problems with signing in, with refused changes, and with reading the Overview. Messages are quoted as
the console shows them, so you can search for them. For other areas see the troubleshooting page of
**DEVEX**, **DataEx**,
**Intelligence** and **TIDDE Studio**.
Problems that need the installation's own configuration are for your installer, with the private
install guide.

## Signing in

| Message | What it means | What to do |
| --- | --- | --- |
| "`<email>` is not authorized for this console." | Google signed you in, but your address is not on the sign-in list and has no admitted subscription. An empty list refuses everyone. | Ask your instance admin to add you, or Runink to add an admin. There is no sign-up form: creating an account does not give access. |
| "Google sign-in is not set up on this console yet. Ask your administrator to finish it, or sign in another way." | the installation has no Google client configured | tell your installer |
| "Google has not verified the email address of that account, so it cannot be used to sign in." | the Google account's email is unverified | sign in with a verified Google address |
| "Google could not be reached just now, so your sign-in could not be checked. Please try again in a minute." | the console could not fetch Google's signing keys | try again in a minute; if it persists, tell your installer |
| "Google sign-in did not complete. Please try again, and use the account your administrator added." | the Google token did not verify | try again with the account your administrator added |
| "Sign-in is briefly unavailable: your subscription could not be checked. Please try again in a minute." | the subscription store could not be read | try again in a minute |
| "Sign-in is unavailable: this console cannot open its session store … Your credentials were not the problem — tell an operator." | the console cannot reach the store that keeps sessions | tell your installer; it is not your credentials |
| "Invalid username or password." | the break-glass sign-in was used with a wrong credential; the attempt is recorded | use Google sign-in |
| "password sign-in is not configured" | the break-glass sign-in is off on this installation | use Google sign-in |
| "csrf check failed" | the sign-in form lost its cookie on the way | reload the sign-in page and try again; check nothing strips cookies |
| "sign-out could not revoke your session on the server; it expires on its own — tell an operator" | the session store could not be written | the session still ends on its own after 12 hours |
| every request answers `unauthorized` | your session expired or was ended | sign in again; the console returns you there on its own |

Sources: `grpc/operators/tidde/internal/console/auth.go`.

## Refused changes

| Message | What it means | What to do |
| --- | --- | --- |
| "`<email>` is not permitted to … on this console (`<LIST>`)" | you are signed in, but the write list for that change does not name you; the list's setting name is in brackets | ask an admin to add you. **DataEx › Harness** (Access) shows which lists are set and whether you are on each |
| "this console has no sign-in configured, so … would be unattributable" | the installation has no sign-in method, so no change can be attributed | tell your installer |
| "this console has no sign-in configured, so nobody can be shown the audit trail — …" | same cause, when reading the audit chain. With sign-in configured, reading it also needs the session-admin list, and an unset list means nobody | ask an admin to add you to the session-admin list |
| "This installation's TIDDE trial ended on `<date>`, so TIDDE is read-only: …" | the TIDDE trial licence has expired; pages read, nothing can change | install a TIDDE licence; see [Trial and subscription](/tidde/admin-guide/trial-and-subscription) |
| "This part of the console is TIDDE's own, and this installation does not hold a TIDDE licence." (followed by the reason) | no valid TIDDE licence is installed | see [Trial and subscription](/tidde/admin-guide/trial-and-subscription) |
| "Your subscription could not be read, so nothing was changed — please retry." | a subscriber's write was refused because the subscription could not be read (the console fails closed) | retry; if it persists, tell your installer |

Sources: `grpc/operators/tidde/internal/console/auth.go` (`adminRefusal`), `auditread.go`, `product_gate.go`, `tenancy.go`.

## The edge in front of the console

The edge answers in plain text with an `auth:` prefix. Two versions are in the code, and their wording differs slightly.

| Message | What it means | What to do |
| --- | --- | --- |
| `auth: <email> is not permitted` or `auth: this account is not permitted` | your account is not on the edge's allowlist | ask your admin |
| `auth: sign-in is unavailable (no session store) — tell an operator` or `auth: sign-in is unavailable` | the edge cannot keep sessions | tell your installer |
| `auth: state expired` | the sign-in round trip took too long | start again |
| `auth: token exchange failed` | the identity provider did not complete the sign-in | try again; if it persists, tell your installer |
| `auth: invalid token` | the identity provider's token did not verify | try again; if it persists, tell your installer |

Sources: `grpc/cmd/devgateway/auth.go`, `rust/crates/tidde-edge-auth/src/flow.rs`.

## Reading the Overview

| What you see | What it means |
| --- | --- |
| A red notice under the header | the Overview could not load part of its data; the notice gives the reason |
| The pill (and the **Workloads** tile) says `4/5 healthy` | one tracked workload has fewer ready replicas than desired. Open DEVEX › Clusters (Namespaces). Workloads that are idle by design are named in the caption and are not counted as not ready. |
| The **Workloads** tile and pill are not green, with a namespace named as unreadable | the console could not list a namespace it tracks. An unreadable namespace is never drawn as healthy. |
| **Client instances** is neutral (not green) | there are no instances: nothing to judge is not a pass |
| "Agent history unavailable — install the TIDDE GitHub App to surface runs." (and a "Needs setup" line, for admins) | no GitHub App credential, so the console cannot read CI runs. It is not zero runs: no card is drawn. |
| "Install the TIDDE GitHub App to show agent-run status + logs here. It needs actions:read; the console mints a short-lived installation token itself." | the same cause, on the run pages |

Sources: `flutter/lib/features/dashboard/views/dashboard_view.dart`, `activity_card.dart`.

## Navigation

| Symptom | Cause |
| --- | --- |
| A `?tab=` link opens Overview | the name is not a live or retired tab name (`retiredTabNames` in `flutter/lib/core/widgets/nav.dart` redirects retired names); see the [console map](/tidde/user-guide/console-map) |
| The **Admin** row is missing | the rail shows it only when the server says you are an admin of the instance in focus. Drill into an instance from the Overview's bird's-eye first. |
