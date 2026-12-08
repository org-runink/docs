---
type: Guide
title: "Sign in"
description: "Sign in with your email and password, or with Google when your deployment offers it, then FACE opens on the Overview. Only accounts Runink has approved can sign in: there is no pub."
tags: [face, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/user-guide/sign-in/"
---

# Sign in

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Sign in with your email and password, or with Google when your deployment offers it,
then FACE opens on the **Overview**. Only accounts Runink has
approved can sign in: there is no public sign-up. See
**Access and the trial**.

The app opens on the sign-in page. Any page you open while signed out also brings you
here, and so does a session that ends or that the server rejects.

## Sign-in methods

When the page loads, the app asks the backend which sign-in methods it offers.
The backend answers on its `/auth/config` endpoint.

| Method | When it appears |
| --- | --- |
| **Email** and **Password** | Always. |
| Google single sign-on | Only when the backend reports Google sign-in as configured. An **or** divider separates it from the password form. |

If the app cannot reach the sign-in service, the Google button is replaced by
**Single sign-on is unavailable — the sign-in service could not be reached. You can
still sign in with your email and password.** If the backend reports that it has no
single sign-on, the page shows no Google button and no message.

1. **Enter your email and password** Type your address in **Email** and your password in **Password**. The eye button (**Show password** / **Hide password**) reveals what you typed. Press Enter in the email field to move to the password field.
2. **Select Sign In** Or press Enter in the password field. While the server checks your credentials, the button shows a spinner. Screen readers announce it as **Signing in**.
3. **Complete the second factor, if asked** If your account has an authenticator enrolled, the app opens the MFA page (see below).
4. **Land on the Overview** After a successful sign-in you land on the **Overview**. A bare address, or `/`, opens it too.

With Google, select the Google button and complete Google's own dialog. A browser that
is already signed in to Google may complete the sign-in without asking.

## Two-factor verification

The **MFA Verification** page asks you to **Enter the 6-digit code from your
authenticator.** Type the code into the six boxes. The code is submitted as soon as the
last digit is in. Screen readers announce **Verifying code** while it is checked.

**Cancel / Return to Login** abandons the attempt. You can only reach this page while a
second-factor challenge is waiting. Otherwise the app sends you back to sign-in.

## If your account is refused

An account that is valid but not approved for this FACE deployment is refused at
sign-in. Access is granted by Runink: ask your Runink contact or your organisation's
FACE administrator. Your role (**Admin**, **Editor** or **Viewer**) comes with that
approval, and decides whether you see the **Admin** entry
under Settings › Account.

## Signing out

Sign out with **Log out** at the foot of the rail, or under **Settings › Account**. Signing out
closes any dialogs that were open and returns you to this page.

## RPCs behind these pages

- `IdentityService.Login`: password, Google and the second-factor step.
- `IdentityService.Logout`.

See the **API reference**.
