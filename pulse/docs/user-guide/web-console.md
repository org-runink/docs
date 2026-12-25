---
type: Guide
title: "The web console"
description: "PULSE in your browser at pulse.runink.org: how to sign in with Google or with a username and password, how long the session lasts, how to sign out, and what works the same as the app and what does not yet."
tags: [pulse, user, user-guide, web]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 16
resource: "https://docs.runink.org/pulse/user-guide/web-console/"
---

# The web console

The **web console** is PULSE in your browser. It is the same app as the Android
app, built once and served at **https://pulse.runink.org/**, so the
screens, the roles and your account are the same. Use it on a computer when
you do not want to open the phone.

## Sign in

Open the address above. The sign-in screen offers:

- **Sign in with Google**, with the Google account your organisation registered. Only approved addresses get in, exactly as in the app (see **Signing in**).
- A **Username** and **Password** form, when your account has password sign-in switched on. The screen shows the form only when the server offers it. If it does not, use Google.

A wrong username or password gets one general refusal that does not say which
of the two was wrong. If you try again and again in a short time from the same
address, the console slows you down and asks you to wait.

Your role (viewer, editor or admin) is the same as in the app, and the server
checks it on every action in the browser too.

## Your session

When you sign in, the console starts a session on the server. Your browser keeps
only a random identifier in a **secure session cookie**: the cookie is sent over
https only, it cannot be read by the page's own scripts, and it is not sent from
other sites. **No sign-in token is kept in the browser.** The token PULSE uses to
act for you stays on the server.

A session ends when either limit is reached, whichever comes first. These are
the defaults of the console server; an administrator can change them:

| Limit | Default |
| --- | --- |
| Idle: no call for this long | 30 minutes |
| Maximum: this long after you signed in, whatever you do | 8 hours |

After either, the console asks you to sign in again. Closing the tab does not
sign you out; the session simply runs until one of the two limits.

## Sign out

Choose **Sign out** at the foot of the navigation rail, as in the app. It ends
the session on the console server, asks PULSE to end the sign-in too, and
removes the cookie. Sign out on a computer that other people use.

## What is the same as the app, and what is not

| | In the web console |
| --- | --- |
| Screens, roles, approval, drafts, Studio, Leads, Settings | The same as the app |
| Pictures and files PULSE made for you | You can view and download them. One file can be up to **512 MiB** |
| Dictating to the assistant with the microphone | Works: the recording is uploaded for transcription, up to **32 MiB** per recording. The browser asks your permission for the microphone first |
| Other requests | Each request body is limited (8 MiB by default) |
| Live voice calls with the assistant | Work in the browser too. The browser asks your permission for the microphone first. The call uses a short-lived ticket tied to the console address, so it cannot be reused from another site |
| Signing in | Google or username and password (above). The app keeps you signed in for up to 30 days; the console uses the shorter session above |

Everything that is switched off for your PULSE is switched off in the browser
too: the console shows the same app, not a different set of features.

## For administrators

The console is a separate small server in front of the PULSE backend. It serves
the app, holds each session and passes your calls to the backend with your
token added on the server. The session limits and size limits above are
settings of that server (idle and maximum session length, the largest media
file, the largest voice upload and the largest request body). Sign-in
configuration is public: the console's `/auth/config` tells the browser
the sign-in clients and whether password sign-in is on. The old address
`pulse.runink.org/console/` is no longer served: use `https://pulse.runink.org/`.
