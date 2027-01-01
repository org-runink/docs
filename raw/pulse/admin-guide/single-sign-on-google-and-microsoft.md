---
type: Guide
title: "Single sign-on: Google and Microsoft"
description: "Administrator page on setting up single sign-on for PULSE: how to create the Google OAuth client and the Microsoft Entra app registration, which settings PULSE reads, who is allowed in, and what to check when sign-in is refused."
tags: [pulse, admin, administration, sso, google, microsoft]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 11
resource: "https://docs.runink.org/pulse/admin-guide/single-sign-on-google-and-microsoft/"
---

# Single sign-on: Google and Microsoft

PULSE verifies the identity token your identity provider issues. Runink runs no sign-in broker
in between and holds no password of yours. This page covers both providers: **Google**, which is
available today, and **Microsoft** (Microsoft Entra ID), which is **planned and not yet shipped**.
The Microsoft steps are published now so the app registration can be prepared before the release.

In both cases being signed in to the provider is **not** enough. An administrator must approve the
person first, and the sign-in fails closed when nothing is configured.

## Google (available)

### 1. Create the OAuth client in Google Cloud

1. In the Google Cloud console, pick or create a project, then open **APIs & Services > OAuth consent screen**.
   Set the app name, the support email and your authorised domain. Choose **Internal** if only people in
   your Google Workspace will sign in, otherwise **External**.
2. Open **APIs & Services > Credentials > Create credentials > OAuth client ID** and choose
   **Web application**. Under **Authorised JavaScript origins** add the origin of your PULSE sign-in
   page (scheme and host, no path, for example `https://your-host`). No redirect URI is needed.
3. For the Android app, create a second client of type **Android** in the same project with the app's package name and the SHA-1 certificate fingerprint, including the fingerprint of the Play App Signing key from the Play Console. The app uses the Web client ID above as its server client ID, so the token PULSE verifies is addressed to that one client.
4. Copy the **Client ID**. There is no secret to copy for sign-in.

### 2. Tell PULSE about it

| Setting | What it is |
| --- | --- |
| `GOOGLE_CLIENT_ID` | The Web application client ID from step 1. When unset there is no Google button. |
| `AUTH_ALLOWED_EMAILS` | The people allowed in. Empty admits nobody. Re-checked on every request, not only at sign-in. |
| `AUTH_GOOGLE_ONLY` | `true` hides the password form. |
| `CORS_ALLOWED_ORIGINS` | Must include the origin you registered as an authorised JavaScript origin. |

See **Users and access** for the sign-in table, roles and how a removed address loses access at once.

Google must have verified the email address. An unverified address is refused.

## Microsoft (planned, not yet shipped)

Microsoft sign-in accepts **work or school accounts** of the tenants you approve. Personal Microsoft
accounts are not accepted. The person's identity is their **tenant ID and object ID** together; their
email address is shown but never decides who they are, so renaming a mailbox or reusing an address
cannot move an account.

### 1. Register the app in Microsoft Entra

In the Microsoft Entra admin center open **Entra ID > App registrations > New registration** and create
**one registration per Runink application** (do not share one between PULSE and another app).

| Field | Value |
| --- | --- |
| Name | Anything your users recognise, for example `PULSE` |
| Supported account types | **Accounts in any organizational directory (Multitenant)**. Not "personal Microsoft accounts". |
| Redirect URI | Leave empty at creation; add it in step 2. |

### 2. Authentication

Open **Manage > Authentication** and configure exactly this:

| Setting | Value |
| --- | --- |
| Platform | **Single-page application** (not "Web"). Sign-in uses the authorization code flow with PKCE, which needs no client secret. |
| Redirect URI | `https://pulse.runink.org/` (the web console is served at the root of its host since 25 Dec 2026; the old `/console/` address is no longer served). Register it with the trailing slash. Match scheme, host, path and trailing slash exactly. |
| Mobile and desktop platform | Not in the first release. The PULSE mobile app keeps its current Google sign-in; no redirect scheme is published yet. |
| Implicit grant and hybrid flow | **Leave both unticked.** |
| Allow public client flows | Leave at the default unless Runink's release notes say otherwise. |

### 3. Certificates and API permissions

- **Certificates & secrets:** create nothing. PULSE does not use a client secret for sign-in.
- **API permissions:** the default `User.Read` (delegated) is enough; sign-in asks only for `openid` and `profile`. Add no other permission.
- **Token configuration:** change nothing. PULSE does not use the email or group claims to decide access.

### 4. Copy two values

From the registration's **Overview** page copy the **Application (client) ID** and, for single-tenant
setups, the **Directory (tenant) ID**. Both are public identifiers, not secrets, and may be pasted into
tickets. Never paste a client secret anywhere; there should not be one.

### 5. Tell PULSE about it

The server on PULSE main already reads these three names. The Microsoft sign-in route itself is not
switched on in this release: until it is, the sign-in screen shows no Microsoft button whatever is set.

| Setting | What it is |
| --- | --- |
| `MICROSOFT_CLIENT_ID` | The Application (client) ID. Public value. |
| `MICROSOFT_TENANT_ID` | `organizations` (any work or school tenant; the approved list below decides) or your home Directory (tenant) ID. `common` and `consumers` are refused, because they admit personal accounts. |
| `MICROSOFT_ALLOWED_TENANTS` | Comma-separated tenant IDs that may sign in: yours plus each customer you approve. Empty turns Microsoft sign-in off. |

**Access:** a valid Microsoft token alone gets nobody in. An administrator first adds the person with their tenant ID and object ID. PULSE signs a Microsoft identity in only to the account made for exactly that pair. Nothing is created on a first sign-in, and no account is ever linked by email address.

### 6. Customers' tenants

A person from another organisation can sign in only if that organisation's tenant ID is on your
approved list **and** the person is approved as above. Depending on that organisation's Microsoft
settings, its own administrator may first have to allow the app ("Need admin approval" in Microsoft's
dialog). That is a decision in their tenant; you cannot grant it from yours.

## When sign-in is refused

| What the person sees | Usual cause | Who fixes it |
| --- | --- | --- |
| "This Microsoft account cannot sign in here. Ask your Runink administrator to add you." | Tenant not approved, person not added, or not the account recorded for them. | A PULSE administrator, on **Team members**. |
| No Microsoft button | `MICROSOFT_CLIENT_ID` is unset or the approved tenants list is empty. | Whoever deploys PULSE. |
| Microsoft's own "Need admin approval" dialog | The person's organisation restricts which apps its users may consent to. | That organisation's Microsoft administrator. |

PULSE deliberately gives the same refusal for "tenant not approved", "person not approved" and
"wrong account for this person", so the screen never reveals which tenants or people are on a list.

## What this page does not cover

- Username and password sign-in for the installer's break-glass administrator, described in the private install guide.
- Connecting a mailbox or another data source. Those are separate connections with their own credentials, never a sign-in.
