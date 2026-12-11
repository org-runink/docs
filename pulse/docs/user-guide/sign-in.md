---
type: Guide
title: "Signing in"
description: "How signing in to PULSE works: Sign in with Google for approved accounts only, what your role (viewer, editor or admin) lets you do, how long you stay signed in and where the session lives."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/sign-in/"
---

# Signing in

You sign in to PULSE with **Sign in with Google**. Only approved accounts get
in: your Google address must be on your organisation's list of allowed
addresses, which Runink keeps. There is no open sign-up and no self-invite.

The sign-in screen also shows a **Username** and **Password** form, for the
account your administrator seeded for the deployment. An administrator can set
the server to Google only, and then the screen asks only for your Google
account ("Sign in with your Google account to continue"). Everyone else uses
Google.

## Sign in with Google

PULSE never signs you in by itself when the app opens, so **Sign out** keeps
you out. The first time you sign in, PULSE makes you an account with the
**viewer** role, unless your role was set in advance (see below).

When Google sign-in does not let you in, the sign-in screen says why in your
language, for example:

| What you see | What to do |
| --- | --- |
| Your address is not on this PULSE's list of people allowed to sign in | Ask your PULSE admin to have it added. |
| Nobody can sign in with Google on this PULSE yet | The allowed list is empty; ask your PULSE admin. |
| Your Google account's email address is not verified | Verify it with Google, then try again. |
| Google sign-in is not set up on this PULSE | Your administrator has not finished setting PULSE up; tell them (the screen suggests the username and password form, or asking your admin). |
| This copy of the app is not registered with Google yet (Android) | Your administrator registers the app with Google; tell them. |

Closing Google's sheet without choosing an account shows nothing.

## What your role lets you do

| Role | What it can do |
| --- | --- |
| **Viewer** | Read everything in your account. Cannot start a check-up, send, call or publish. |
| **Editor** | Everything a viewer can, plus run check-ups, make and approve content, send email and place AI calls (where your administrator allows them). |
| **Admin** | Everything, plus **Admin** (members and roles) and the messaging settings, reached from **Settings → Account**. |

Roles come from your organisation's subscription, which Runink's TIDDE platform
keeps: it sets each listed account to editor or viewer, and a trial that has
ended or a cancelled subscription makes the account read-only. Administrators
are added by Runink, never by the subscription. The server checks your role on
every action, so a button you can see is not a promise that the action is
allowed. Administrators: see **Users and access**.

In a browser, at pulse.runink.org/console, the sign-in works the same way, with a shorter session: see **The web console**.

## How long you stay signed in

The app renews your sign-in by itself for up to 30 days. It keeps it in the
device's secure store, never in a plain file.

**Sign out** is at the foot of the navigation rail. It ends that sign-in
everywhere it is used at once. To delete your account instead, see
**Delete your account**.

## Where the session lives

For administrators and developers. The app holds an access token (24 hours)
and a single-use refresh token (7 days), sent as `authorization: Bearer …`, in
the platform keystore. There is no plaintext fallback: if the keystore refuses
the write, the session lasts only until the app closes. The session behind the
tokens lasts at most 30 days. See also
**Users and access** and the
**HTTP endpoints**.
