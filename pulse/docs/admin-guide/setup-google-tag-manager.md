---
type: Guide
title: "Google Tag Manager"
description: "Administrator page: how PULSE proposes and maintains the measurement layer of your site in your own Tag Manager container (GA4 tags, triggers, UTM variables, consent defaults), the scopes it asks for, and what is not built yet."
tags: [pulse, admin, channel-system-setup]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Channel & System Setup"
x-runink-order: 20
resource: "https://docs.runink.org/pulse/admin-guide/setup-google-tag-manager/"
---

# Google Tag Manager

For the administrator. PULSE can install and maintain the **measurement
layer** of your site in your own Tag Manager container, so that your traffic,
your leads and your campaigns can be measured. Every change is a proposal a
named person approves; nothing goes live without a second, separate
confirmation.

## What it does, and what it does not

Tag Manager manages containers, workspaces, tags, triggers, variables,
versions and publishing. With it, PULSE can set up:

- the Google tag with your GA4 measurement id (page views);
- GA4 event tags and their triggers: a lead form submitted, a tap on a phone
  number (click to call), a click to another site, a visit that arrives from
  the website link of your business profile;
- URL variables for the campaign parameters (`utm_source`, `utm_medium`,
  `utm_campaign`, `utm_term`, `utm_content`);
- consent defaults that start every consent type as denied;
- Google Ads conversion and remarketing tags, as placeholders that need your
  own conversion id and label.

It does **not** manage your Google Business Profile listing (that is the
Business Profile API, see **Google**)
and it does **not** create or run Google Ads campaigns (that is the Google Ads
API, see **Connections**). The tags above
only measure; they do not change a listing or a campaign.

PULSE never invents an id. A GA4 measurement id (`G-…`), a Google Ads
conversion id (`AW-…`) and a conversion label come from you; an entry that
needs one you did not give is shown as **blocked** with the missing id named.

## How a change happens

1. **Propose.** PULSE reads the workspace you choose and shows what it would
   create, change or leave. Nothing is written to Tag Manager.
2. **Approve** (an administrator, by name). Only the items shown are written,
   only into the **workspace**, and only after the autonomy gate agrees (the
   kill switch stays engaged until `PULSE_APPLY_ENABLED` is on; see
   **Switches and arming order**).
   PULSE never deletes a tag, trigger or variable. A tag of yours that has the
   same name as a planned one is left exactly as it is and shown as blocked.
   What PULSE creates carries a note starting `pulse-managed:`; only those
   are ever changed again.
3. **Create a version.** A version is a frozen copy of the workspace. It is
   not live.
4. **Publish.** This changes the tags that run on your live site. It needs the
   `publish` permission, a confirmation text that names the container and the
   version, the gate, and it is written to the audit list. There is no setting
   that publishes automatically.

Every proposal, approval, refusal and publish is in the audit list, with who
did it and how it ended.

## What PULSE has NOT seen work

PULSE could not call Google while this was built. The shapes of tags, triggers
and variables follow the documented Tag Manager API v2 and are tested against
hand-written examples of its answers. **Nothing has been verified against a
real container.** Before connecting a customer's live container, use a test
container and Tag Manager's preview mode to confirm that each tag fires.

## What to set up

For the administrator, once per PULSE instance:

1. In the Google Cloud project that owns the OAuth client
   (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, see **Google**),
   enable the **Tag Manager API**. Until it is enabled, Google answers that the
   API is not enabled and the card shows it.
2. Add the Tag Manager scopes below to the consent screen and add the
   redirect URI of the Tag Manager sign-in under your https
   `PULSE_PUBLIC_BASE_URL` (see
   **Public address and redirects**).
3. Submit the app for Google's **verification** with the new scopes. Until
   Google verifies the app, only test users of the project can grant them.
   Check in the console which of these scopes Google classes as sensitive for
   your project; plan for the review time.
4. Create a **test container** in a Google account you control, so the first
   run is not on a customer's live site.

## Scopes

PULSE asks for the least that does each job, and checks them before every
call: a missing one answers "scope missing" and names the permission.

| Scope | Permission | Used for |
|---|---|---|
| `https://www.googleapis.com/auth/tagmanager.readonly` | read | Listing accounts, containers and workspaces; reading tags, triggers, variables and the live version |
| `https://www.googleapis.com/auth/tagmanager.edit.containers` | edit | Creating and changing tags, triggers, variables and built-in variables in a workspace |
| `https://www.googleapis.com/auth/tagmanager.edit.containerversions` | version | Creating a container version from a workspace |
| `https://www.googleapis.com/auth/tagmanager.publish` | publish | Publishing a version to the live site |

PULSE does **not** ask for `tagmanager.manage.accounts` (creating or changing
accounts and containers), `tagmanager.manage.users` (who has access) or
`tagmanager.delete.containers`. A person who connects with only the first
scope can still see containers and proposals; approving, creating a version
and publishing each answer "unavailable" until their scope is granted.

## Where the connection is stored

The access and refresh tokens are sealed in the integrations table under the
platform `google_tag_manager`, with the granted scopes and the expiry in its
config. PULSE renews the access token shortly before it ends. A token never
appears in a page, a log or an error message.

> **Warning:** the sign-in that writes this connection is **not part of this
> release**: it needs a Rust callback route that is the next step. Until it
> exists no account can connect, and every call but the status and the lists of
> stored history answers "unavailable: not_connected".

## Checks

- The status shows `not_connected`, `connected`, `scopes_missing` or
  `token_invalid`, with what is missing.
- If publishing answers "confirmation required", copy the confirmation text
  exactly as the version shows it.
