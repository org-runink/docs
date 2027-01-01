---
type: Guide
title: "Single sign-on: Google and Microsoft"
description: "Administrator page on setting up single sign-on for FACE: how to create the Google OAuth client and the Microsoft Entra app registration, which settings FACE reads, who is allowed in, and what to check when sign-in is refused."
tags: [face, admin, administration, sso, google, microsoft]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 11
resource: "https://docs.runink.org/face/admin-guide/single-sign-on-google-and-microsoft/"
---

# Single sign-on: Google and Microsoft

FACE verifies the identity token your identity provider issues. Runink runs no sign-in broker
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
   **Web application**. Under **Authorised JavaScript origins** add the origin of your FACE sign-in
   page (scheme and host, no path, for example `https://your-host`). No redirect URI is needed.
3. For the mobile app, create the matching client type (Android or iOS) in the same project, with the app's identifiers, and keep the Web client ID above as the one FACE verifies.
4. Copy the **Client ID**. There is no secret to copy for sign-in.

### 2. Tell FACE about it

| Setting | What it is |
| --- | --- |
| `OIDC_ISSUER` | The issuer FACE verifies tokens against. For Google, `https://accounts.google.com`. |
| `OIDC_CLIENT_ID` | The Web application client ID from step 1. When `OIDC_ISSUER` or this is unset, there is no single sign-on button. |
| `AUTH_ALLOWED_EMAILS` | The people allowed to sign in through single sign-on. Empty admits nobody. Re-checked on every request. |

See **Identity and access** for how a first-time allowed person gets the lowest role.

Google must have verified the email address. An unverified address is refused.

## Microsoft (planned, not yet shipped)

Microsoft sign-in accepts **work or school accounts** of the tenants you approve. Personal Microsoft
accounts are not accepted. The person's identity is their **tenant ID and object ID** together; their
email address is shown but never decides who they are, so renaming a mailbox or reusing an address
cannot move an account.

### 1. Register the app in Microsoft Entra

In the Microsoft Entra admin center open **Entra ID > App registrations > New registration** and create
**one registration per Runink application** (do not share one between FACE and another app).

| Field | Value |
| --- | --- |
| Name | Anything your users recognise, for example `FACE` |
| Supported account types | **Accounts in any organizational directory (Multitenant)**. Not "personal Microsoft accounts". |
| Redirect URI | Leave empty at creation; add it in step 2. |

### 2. Authentication

Open **Manage > Authentication** and configure exactly this:

| Setting | Value |
| --- | --- |
| Platform | **Single-page application** (not "Web"). Sign-in uses the authorization code flow with PKCE, which needs no client secret. |
| Redirect URI | The web sign-in page on your FACE instance host, **to be confirmed.** Register it only as platform *Single-page application* once the exact path is published with the Microsoft release. Match scheme, host, path and trailing slash exactly. |
| Mobile and desktop platform | Not in the first release (recommendation: web first; the mobile build keeps its current sign-in). |
| Implicit grant and hybrid flow | **Leave both unticked.** |
| Allow public client flows | Leave at the default unless Runink's release notes say otherwise. |

### 3. Certificates and API permissions

- **Certificates & secrets:** create nothing. FACE does not use a client secret for sign-in.
- **API permissions:** the default `User.Read` (delegated) is enough; sign-in asks only for `openid` and `profile`. Add no other permission.
- **Token configuration:** change nothing. FACE does not use the email or group claims to decide access.

### 4. Copy two values

From the registration's **Overview** page copy the **Application (client) ID** and, for single-tenant
setups, the **Directory (tenant) ID**. Both are public identifiers, not secrets, and may be pasted into
tickets. Never paste a client secret anywhere; there should not be one.

### 5. Tell FACE about it (planned names)

| Setting | What it is |
| --- | --- |
| `FACE_MICROSOFT_CLIENT_ID` | The Application (client) ID. Public value; the app hides the Microsoft button when it is empty. *Name planned, not final.* |
| `FACE_MICROSOFT_TENANTS` | Comma-separated approved tenant IDs. *Name planned, not final.* |

The existing `OIDC_ISSUER` and `OIDC_CLIENT_ID` stay Google. They are one issuer and cannot also carry Microsoft, so Microsoft has its own settings.

**Access:** an administrator first creates the user and binds their tenant ID and object ID; the Admin-page step for binding is planned and does not exist yet. An email address never grants access.

### 6. Customers' tenants

A person from another organisation can sign in only if that organisation's tenant ID is on your
approved list **and** the person is approved as above. Depending on that organisation's Microsoft
settings, its own administrator may first have to allow the app ("Need admin approval" in Microsoft's
dialog). That is a decision in their tenant; you cannot grant it from yours.

## When sign-in is refused

| What the person sees | Usual cause | Who fixes it |
| --- | --- | --- |
| "Your organisation is not approved to sign in here. Ask your administrator." *(proposed text)* | Tenant not approved. | A FACE administrator. |
| No Microsoft button | `FACE_MICROSOFT_CLIENT_ID` is empty. | Whoever deploys FACE. |
| Microsoft's own "Need admin approval" dialog | The person's organisation restricts which apps its users may consent to. | That organisation's Microsoft administrator. |

FACE deliberately gives the same refusal for "tenant not approved", "person not approved" and
"wrong account for this person", so the screen never reveals which tenants or people are on a list.

## What this page does not cover

- Username and password sign-in for the installer's break-glass administrator, described in the private install guide.
- Connecting a mailbox or another data source. Those are separate connections with their own credentials, never a sign-in.
