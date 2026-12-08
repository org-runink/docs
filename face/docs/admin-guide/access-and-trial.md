---
type: Guide
title: "Access and the trial"
description: "Who can sign in to FACE (approved accounts only: email and password with an optional second factor, or Google sign-in where your deployment has it), the roles, and what the 14-day trial limits."
tags: [face, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/face/docs/admin-guide/access-and-trial/"
---

# Access and the trial

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

## Who can sign in

FACE has no self-service sign-up. Only accounts that were approved for your
deployment can sign in. Two ways in exist:

- **Email and password.** If the account has a second factor (an authenticator-app code), FACE asks for it after the password. A deployment can require the second factor for every account or only for some roles; a covered account that has not enrolled one is walked through enrolling at its next sign-in. A bot check (reCAPTCHA) runs before the password is looked at when the deployment has it configured.
- **Google sign-in.** The button appears only when the deployment has single sign-on configured. A verified Google address must also be on the deployment's list of allowed addresses. An address that is not on the list is refused with **This account is not authorized for this instance**. If the list is empty, nobody can sign in through Google.

A deployment can also be locked to Google sign-in, in which case password sign-in is refused for everyone except the one break-glass administrator account set up with the deployment.

## Roles

FACE has no members list, invitation form or role editor. Accounts and roles are set on the deployment by the platform (ask your Runink contact). The server checks the role on every call. An account has one role:

| Role | What it can do |
| --- | --- |
| **Reader** | Reads. Cannot change data sources, and cannot test one (testing dials the source). |
| **Writer** | Works with the data: asks, briefs, fetches, tests and changes connections, proposes actions. |
| **Organisation admin** | Everything a Writer does, plus the **Admin** page, runners, listeners and approving standing rules. |
| **Service account** | For automation. Cannot change data sources. |
| **Supplier** | A supplier contact approved for one party. It reaches only the supplier portal methods and sign-out: it sees the orders addressed to that party, and every change it makes arrives as a proposal that someone at your organisation approves. There is no guest link. |

Administrators are set on the deployment only. No page in FACE promotes anyone to admin.

## The trial

A trial runs **14 days from the date the licence was issued, then the instance is read-only**. The clock is the signed licence's, not the browser's.

While the trial runs, it is limited:

- **At most three data sources** can be connected at once, counted over every stored connection.
- Only these sources can be added: **Databricks, Snowflake, Google Cloud Storage** (through an Object Store or Files connection set to the `gcs` provider), **PostgreSQL** and **MySQL**.
- A connection that already exists outside that set is left as it is and keeps working, but cannot be re-created after it is deleted. A connection cannot be edited into a different type.

When you reach a limit, the page says so and nothing is stored.

After the 14 days everything that is already there stays readable: lists, the action queue, the ledger, exports, lineage and history. What stops is everything that changes state or spends compute: creating, editing and deleting, connecting or testing a source, running a fetch or an agent loop, approving or executing an action, sending a message, installing a listener and enrolling a runner. Nothing is deleted or hidden.

## After the trial

Activating a licence lifts the limits and the read-only state. A licence is issued by Runink; to get one, contact your Runink contact. **Settings › Subscription** shows the plan recorded for your organisation. In the Google Play build of the Android app the tab shows no purchase option; the organisation manages its plan elsewhere.

FACE is sold separately from the other Runink products.
