---
type: Guide
title: "Delete your account"
description: "How to delete your own PULSE account from the app at any time: take a copy of your data first, the steps in the app, what is not deleted, and how to ask without the app."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/user-guide/delete-your-account/"
---

# Delete your account

You can delete your PULSE account yourself, from the app, at any time.

> **Status, 2026-12-11.** Deleting your account and exporting your data do not yet cover everything PULSE keeps. Where the newer PULSE server (the separate server that serves the CRM and marketing package) is in service, it stores its records in the same storage as the app, but account deletion and the data export do not reach them, and that server has no delete or export of its own yet. Today, deleting an account in the app leaves these records in place, and the export leaves them out:
>
> - the sales pipeline;
> - consent records and contact history;
> - spend;
> - autonomy settings and their logs;
> - timelines;
> - journeys;
> - presence monitoring;
> - experiments;
> - reasoning records.
>
> The newer server does have per-contact erase calls for the pipeline (`EraseContact`), consent (`EraseContactConsent`) and journeys (`EraseContactJourneys`). They are administrator-only and remove one contact's rows at a time; they do not delete an account and they are not the data export. What deletion and export do cover today is what the existing backend keeps and lists as described on this page. To ask for removal or a copy of the rest, email **contact@runink.org** from your account's address, name your organisation, and say which records you mean. We read that mailbox and answer within 30 days. Until deletion and export reach these records, treat the promises on this page as limited to what is listed here as covered.

## Take a copy of your data first

An administrator can ask for a copy of the account's data under **Privacy and
your account**, with **Export my data**. PULSE prepares one ZIP of readable
files, with a README that says what each file holds and what is left out, and
keeps it for 24 hours; you can ask for one copy a day, download it and delete it
sooner. Passwords, tokens and full phone numbers are never in it, and your
photos, videos and voice samples are listed rather than included.

## In the app

1. Open **Account** (your profile).
2. Scroll to **Privacy and your account**.
3. Choose **Delete my account**, type your account's email, and choose **Delete permanently**.

You are signed out on every device, and PULSE deletes your account and what
it keeps under it on that deployment: your sign-in, check-ups, drafts,
campaigns, leads, digital twins with their recordings and presenter videos,
call transcripts, connected accounts and settings. It cannot be undone.
Earlier encrypted versions of those records stay in PULSE's storage history
for about a day, until it is compacted and cleaned; nobody can read them
without PULSE's key.

Two cases are refused, with the reason shown, and nothing is deleted:

- you are the deployment's only admin: make another member an admin first;
- the account is the deployment's break-glass admin, which the operator manages.

## What is not deleted

- Posts and messages already published stay on the networks they were sent to (LinkedIn, Instagram, YouTube, email, SMS). Remove them there.
- If your organisation still lists your email as a member, signing in with Google again creates a new, empty account. Ask your PULSE admin to remove you from the members list.

## Without the app

If you no longer have the app, email **contact@runink.org** (subject "Delete my
PULSE account") from the address
of your PULSE account and ask for your account to be deleted. Name the
organisation whose PULSE you use. PULSE's privacy policy is at
[docs.runink.org/pulse/admin-guide/privacy-policy](/pulse/admin-guide/privacy-policy).
