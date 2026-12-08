---
type: Guide
title: "Sign in"
description: "From the sign-in screen to your instance on the Overview page."
tags: [tidde, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/docs/user-guide/sign-in/"
---

# Sign in

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

This page takes you from the sign-in screen to your instance on the Overview page.

## Before you sign in: access is by approval

TIDDE is not open to the public. Sign-in is for approved accounts only. Your address must be on the console's approved list, or belong to its approved domain: the installation sets either the list of approved emails or one approved (hosted) domain, and a verified address outside both is refused. With neither set, sign-in refuses everyone: the check fails closed (`grpc/operators/tidde/internal/console/auth.go`, `emailAllowed`).

The sign-in screen says so: "Access is by approval only. Ask your Runink administrator to add you." Members of an instance are added by an admin of that instance on **Admin › Members**.

## Step 1: sign in

Open your installation's console URL.

- **Sign in with Google.** TIDDE verifies the Google ID token and requires a verified email address that the console admits.
- **Username and password.** If the installation has configured a break-glass administrator password, the screen also shows username and password fields. It exists for the installer, described in the private install guide, and is not for day-to-day use.

If the console has no sign-in configured at all, the screen says "Auth is not configured — console is open" (local development only; the deployed console never runs open, `CONSOLE_REQUIRE_SIGN_IN`).

Sessions are kept on the server, in an opaque session cookie. **Log out** in the rail's account block ends your session on the server, and **Sign out everywhere** (Settings › User) ends all of your sessions. A session expires on its own after 12 hours; the sign-in page then says "Your session ended. Sign in again to return to where you were." and returns you to where you were.

## Step 2: choose an instance

After sign-in you land on **Overview**. Its **bird's-eye** shows every instance and application control plane you may see. Drill into one to put it in focus. **Admin** appears in the rail footer only when the server reports that you administer the instance in focus; every access call checks the role again on the server.

## Step 3: learn the rail

| Section | Rows | Question it answers |
| --- | --- | --- |
| **Overview** | Overview | Is anything wrong, and where do I go next? |
| **AGENTS** | Command, Fleet, Judge, Autonomy, Swarm, Loops, Improvements, What TIDDE knows, What TIDDE checked, Partner agents, Ecosystem | What is TIDDE working on, which agents act and under what limits, and what did they learn? |
| **DEVEX** | Clusters, Agent runs | What runs, did it ship, and what did each run do? |
| **DATAEX** | Harness | Which findings need action, and who may do what? |
| **Intelligence** | Intelligence overview | What does TIDDE know about the data estate? |
| **FORGE** | New chat | What is being built? |
| **Footer** | Admin; Settings gear beside the account | Who may use the instance, and your profile, integrations and billing. |

Below a window width of 720 px the rail moves into a drawer (`flutter/lib/features/main/views/main_scaffold.dart`). Every page can be linked with `?tab=<name>`, for example `/?tab=plans`. An unknown name opens Overview; a retired name opens the page that now owns its subject. See the [console map](/tidde/user-guide/console-map).

A subscriber (someone who uses an instance but does not run the platform) sees a shorter console: their own home, Admin when they administer an instance, and Settings.

## Next steps

- **Read the Overview page**
- **Give TIDDE a goal on AGENTS › Command**
- **Open an application's console**
