---
type: Guide
title: "Connect your accounts"
description: "User page on Settings › Integrations: the grid of cards, one per account or channel, in two sections (Publish to; Measure and CRM), what you click on each and what you get."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/user-guide/integrations/"
---

# Connect your accounts

**Settings → Integrations** (`/settings?tab=integrations`) is one grid of
cards, one per account or channel, in two sections. The other tabs of
**Settings** are **Account**, **Autonomy**, **Clients**, **Subscription**,
**Chat history** and **Website chat**.

- **Publish to**: Instagram, YouTube, LinkedIn, Website, Podcast, Audiobook, then the cards for sending: **Email** (your mailbox), **Outreach**, **Email deliverability**, **Messages and templates**, **Journeys**, **AI calls**, **Consent and quiet hours**, and **Website repository**.
- **Measure & CRM**: Google Analytics, Google Ads, HubSpot, SAM.gov, the **Website form**, **Link tagging**, Google Search Console and Google Business Profile.

Below the grid is **Autopilot** (see
**Autopilot and agencies**).

This page is the owner's side: what you click and what you get. Some
connections first need your administrator to register PULSE with the platform
(an app in Meta's, Google's or LinkedIn's developer console). When that is
missing, the card says so and names what the administrator must set. The
administrator's side is in **Connections** and
**Switches and arming order**.

PULSE keeps every token and password encrypted, and never shows a pasted one
again.

## What a "Publish to" card tells you

- **Active**: your switch. An Active channel gets PULSE's daily drafts, is planned in the campaign roadmap and the content strategy, and may publish. Turning it off stops all three. Save after changing it.
- A one-line status: **Ready to publish**, or **Can't publish:** and the reason in plain words, for example **Connect an account first.**, **Publishing is switched off for this whole deployment. Posts are kept and marked held back.**, or **Only this deployment's named publishers can post here.**
- **Recent dispatches**: what was posted, held back or failed, with the date.

## Instagram, YouTube and LinkedIn

**Connect** opens the platform's own sign-in in a new browser tab. Sign in,
allow what PULSE asks for, then come back. (If nothing opens, allow pop-ups
for PULSE.)

Once connected, the card shows:

- **Signed in**, and when the sign-in ends. **PULSE renews this sign-in before it ends** where the platform allows it; otherwise it says **Reconnect before** that date. A failed renewal is shown with its date and reason.
- What each feature has: **Publishing**, **Results**, **Comments** and **Direct messages**, each **allowed**, **needs** a named permission, **not checked**, or not offered by that platform to apps.
- **Reconnect** asks the platform again, for example to allow a permission you declined. **Disconnect** removes PULSE's access at the platform where it can and deletes the stored sign-in; your settings for the account are kept.

If your administrator has not set up sign-in for a platform, the card says
**… sign-in isn't set up on this server** and offers to paste a token
instead. A pasted token works, but PULSE can neither check its permissions
nor renew it, and the card says so.

On the live PULSE, the Instagram and LinkedIn apps are not registered with Meta and LinkedIn yet, so **Connect with Instagram** and **Connect with LinkedIn** cannot be completed yet. Publishing to any channel is also off until the owner switches it on (see **Sent, or held back** in **Drafts, approval and publishing**).

| Platform | What you connect | What PULSE does with it |
| --- | --- | --- |
| **Instagram** | A professional (business or creator) Instagram account, through Facebook Login | Publishes posts, carousels, Reels and Stories; reads results, comments, mentions and direct messages for Autopilot |
| **YouTube** | Your Google account and its YouTube channel | Uploads YouTube Shorts; reads views, likes, comments and watch time |
| **LinkedIn** | Your LinkedIn account | Posts to LinkedIn and reads your account for analytics. **Connect company pages** (where your administrator has enabled it) lets you choose a company page you administer |

## Google Search Console

**Connect Search Console** signs in with Google, read-only: PULSE never changes
anything in Search Console. Then **Choose the site PULSE reads**; the one that
matches the site you audited is marked. PULSE reads it once a day: the clicks,
appearances, click rate and position of each search, for the last 28 days and
the 28 before (Google's figures run about two days behind).

The card says when it last read and up to which day, or why the last read
failed. **Read now**, **Change site** and **Disconnect** are on it. If your
Google account has no verified site, add your site at
search.google.com/search-console first, then reconnect.

What it fills: **Can people find you?** on Brand Analysis, the **Search
clicks** and **Search impressions** lines, and the demand behind content ideas
and campaign plans ("people searched X; your site ranks 11").

## Google Analytics and Google Ads

These are connected with a key you create in Google Cloud and paste on the
card:

- **Google Analytics**: the JSON key of a service account with access to your GA4 property, and the numeric Property ID (GA4 Admin → Property Settings).
- **Google Ads**: the JSON key of a service account with domain-wide delegation, your Ads Customer ID, a Developer Token, optionally a Login Customer ID (manager account), and the user email to act as.

**Test Connection** checks them. They fill the visits, page views, ad views,
ad clicks and spend on Brand Analysis and in reports. If this is not something
you do yourself, ask whoever manages your Google Cloud; the details are in
**Connections**.

## Google Business Profile

**Connect with Google** on the **Google Business Profile** card reads your
reviews and figures, and drafts replies and posts for your approval. It needs
Google's Business Profile API access for your PULSE. See **Google Business
Profile and reviews**.

## Your website

There are two cards, for two jobs:

- **Website** publishes your approved **blog articles** to your site through GitHub. Paste a GitHub token that can push to your site's repository. Which repository it publishes to is set by your administrator.
- **Website repository** is where PULSE proposes **fixes to your site** as pull requests. See below.

### Website repository

Fill in the **Owner** (your GitHub user or organization), the **Repository
name**, the **Base branch**, and a **Fine-grained access token**: create it on
GitHub under Settings → Developer settings → Fine-grained tokens, for this one
repository only, with **Contents** and **Pull requests** set to Read and write.
Then **Connect and check**. The card says **Connected**, or what is wrong:
**Missing permission**, **Token rejected**, **Base branch not found** or
**GitHub unreachable**. **Check again** re-checks it.

From then on, a fix the site score found can be proposed with **Propose as
pull request** on the **site-score report**. PULSE writes
the change on a new branch and opens a pull request for you to review and
merge. **PULSE never merges and never changes your base branch.** Each fix
shows its pull request's state as last read from GitHub: **Pull request
open**, **Merged** or **Closed without merging**, or **No pull request needed**,
or **Withheld by the plan gate** when PULSE's reviewer did not agree with the
change.

Proposing needs an administrator account, and your administrator must have
switched on publishing and site fixes on this PULSE. Until then the button is
refused with the reason.

## Podcast and audiobook

Nothing to connect: PULSE publishes these itself, in its own podcast feed that
Spotify and Apple read. Turn them **Active** to use them. They are also limited
to your PULSE's named publishers.

## Email and sending

Connect your own mailbox, so that **Send** on a lead's email sends from your
address: **Connect Gmail**, **Connect Microsoft 365**, or an SMTP server. With
Gmail or Microsoft 365, PULSE also sees who replied. See
**Email from your own mailbox**.

The **Outreach** card holds the sender name, postal address, booking link or
available times, the emails a day, your working hours and the suppression list
that every outreach email uses. The **AI calls** card holds the account's
switch for AI calls (off by default), the calls a day, how long transcripts are
kept and the calling hours.

## Cards that need a newer server

Four cards are built in the app but read from services that some servers do
not provide yet: **Email deliverability** (whether your sending domain is set
up to be trusted, the daily cap and the warm-up), **Messages and templates**
(email and SMS messages and their templates, which wait for your
approval), **Journeys** (multi-step journeys whose send steps prepare a
message that waits for your approval) and **Consent and quiet hours** (the
hours when chosen channels are not contacted, which channels need a recorded
consent, and a default time zone). On a server that does not serve them, a
card says **Not available on this server yet, or the server cannot be reached
right now** and offers nothing to change. Nothing in them sends, calls or
posts by itself: consent, caps and the kill switch are checked again when a
message is about to leave. An AI call always starts by saying it is an AI
assistant, and for whom; no setting turns that off.

## Link tagging

**Link tagging** (on by default) adds UTM tags to links PULSE publishes or
sends to your own site, so a lead and the deal it brings can be traced to the
post, email or campaign. Links to other sites are never changed.

## Salesforce, Pipedrive, SAP Sales Cloud and Shopify

The **Customers and CRM** group has cards for Salesforce, Pipedrive and SAP Sales Cloud; see
**Salesforce, Pipedrive and SAP Sales Cloud**. The **Website and shop** group has the Shopify card;
see **Shopify and abandoned-cart reminders**. The **Website repository** card also opens the
**Website editor**.

## HubSpot

Paste the access token of a HubSpot Private App (in HubSpot: Settings →
Integrations → Private Apps) with the CRM contacts permissions. Then **Sync
from HubSpot** on Leads imports your contacts, new leads PULSE finds are added
to HubSpot, and your website form's enquiries go there too.

## SAM.gov

For US federal tenders on **Leads**:
paste your SAM.gov public API key (on sam.gov: your profile, Account Details,
API key). PULSE only reads tenders with it.

## Website form

Turns your site's contact form into leads. See
**Website form**.
