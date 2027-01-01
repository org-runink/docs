---
type: Guide
title: "Single sign-on: Google and Microsoft"
description: "Administrator page on setting up single sign-on for the TIDDE console: how to create the Google OAuth client and the Microsoft Entra app registration, which settings the TIDDE console reads, who is allowed in, and what to check when sign-in is refused."
tags: [tidde, admin, administration, sso, google, microsoft]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 11
resource: "https://docs.runink.org/tidde/admin-guide/single-sign-on-google-and-microsoft/"
---

# Single sign-on: Google and Microsoft

the TIDDE console verifies the identity token your identity provider issues. Runink runs no sign-in broker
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
   **Web application**. Under **Authorised JavaScript origins** add the origin of your the TIDDE console sign-in
   page (scheme and host, no path, for example `https://your-host`). No redirect URI is needed.
3. The console is a web page, so no Android or iOS client is needed.
4. Copy the **Client ID**. There is no secret to copy for sign-in.

### 2. Tell the TIDDE console about it

| Setting | What it is |
| --- | --- |
| `CONSOLE_GOOGLE_CLIENT_ID` (else `GOOGLE_CLIENT_ID`) | The Web application client ID from step 1. When unset there is no Google button. |
| `CONSOLE_ALLOWED_EMAILS` / `CONSOLE_ALLOWED_HD` | Who may sign in: a list of addresses, or one approved domain. An empty setting admits nobody. |

Access is by approval: the address must be on the console sign-in list, or belong to an admitted subscription. See **Access and roles** for the roles an approved person gets.

Google must have verified the email address. An unverified address is refused.

## Microsoft (planned, not yet shipped)

Microsoft sign-in accepts **work or school accounts** of the tenants you approve. Personal Microsoft
accounts are not accepted. The person's identity is their **tenant ID and object ID** together; their
email address is shown but never decides who they are, so renaming a mailbox or reusing an address
cannot move an account.

### 1. Register the app in Microsoft Entra

In the Microsoft Entra admin center open **Entra ID > App registrations > New registration** and create
**one registration per Runink application** (do not share one between the TIDDE console and another app).

| Field | Value |
| --- | --- |
| Name | Anything your users recognise, for example `the TIDDE console` |
| Supported account types | **Accounts in any organizational directory (Multitenant)**. Not "personal Microsoft accounts". |
| Redirect URI | Leave empty at creation; add it in step 2. |

### 2. Authentication

Open **Manage > Authentication** and configure exactly this:

| Setting | Value |
| --- | --- |
| Platform | **Single-page application** (not "Web"). Sign-in uses the authorization code flow with PKCE, which needs no client secret. |
| Redirect URI | `https://tidde.runink.org/` (the console sign-in page on the console's own origin). *Provisional until the Microsoft button ships; the exact value is confirmed then.* Match scheme, host, path and trailing slash exactly. |
| Mobile and desktop platform | Not used. Microsoft sign-in is web-console only in the first release. |
| Implicit grant and hybrid flow | **Leave both unticked.** |
| Allow public client flows | Leave at the default unless Runink's release notes say otherwise. |

### 3. Certificates and API permissions

- **Certificates & secrets:** create nothing. the TIDDE console does not use a client secret for sign-in.
- **API permissions:** the default `User.Read` (delegated) is enough; sign-in asks only for `openid` and `profile`. Add no other permission.
- **Token configuration:** change nothing. the TIDDE console does not use the email or group claims to decide access.

### 4. Copy two values

From the registration's **Overview** page copy the **Application (client) ID** and, for single-tenant
setups, the **Directory (tenant) ID**. Both are public identifiers, not secrets, and may be pasted into
tickets. Never paste a client secret anywhere; there should not be one.

### 5. Tell the TIDDE console about it (planned names)

| Setting | What it is |
| --- | --- |
| `CONSOLE_MICROSOFT_CLIENT_ID` (else `MICROSOFT_CLIENT_ID`) | The Application (client) ID. Public value. |
| `CONSOLE_MICROSOFT_TENANT_ID` (else `MICROSOFT_TENANT_ID`) | The Directory (tenant) ID. Both settings must be set for the Microsoft button to appear. The first release is single-tenant: one tenant ID, and `organizations` is refused. |
| Approved tenants | **Planned.** A list of approved tenant IDs arrives with multi-tenant support; its setting name is decided then. |

**Access** works as it does for Google: the address must already be on `CONSOLE_ALLOWED_EMAILS` or belong to an admitted subscription. At the first Microsoft sign-in of an admitted address the console records that person's tenant ID and object ID; later sign-ins must match. The same address arriving with a different object ID is refused. There is not yet an admin screen to clear a recorded binding.

### 6. Customers' tenants

A person from another organisation can sign in only if that organisation's tenant ID is on your
approved list **and** the person is approved as above. Depending on that organisation's Microsoft
settings, its own administrator may first have to allow the app ("Need admin approval" in Microsoft's
dialog). That is a decision in their tenant; you cannot grant it from yours.

## When sign-in is refused

| What the person sees | Usual cause | Who fixes it |
| --- | --- | --- |
| "Access is by approval only. Ask your Runink administrator to add you." | The person or their tenant is not approved, or the Microsoft account does not match the one recorded for them. | A TIDDE administrator, on **Admin > Members**. |
| No Microsoft button | One of the two Microsoft settings is unset. | Whoever installs the console. |
| Microsoft's own "Need admin approval" dialog | The person's organisation restricts which apps its users may consent to. | That organisation's Microsoft administrator. |

the TIDDE console deliberately gives the same refusal for "tenant not approved", "person not approved" and
"wrong account for this person", so the screen never reveals which tenants or people are on a list.

## What this page does not cover

- Username and password sign-in for the installer's break-glass administrator, described in the private install guide.
- Connecting a mailbox or another data source. Those are separate connections with their own credentials, never a sign-in.
