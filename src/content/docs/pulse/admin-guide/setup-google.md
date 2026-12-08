---
type: Guide
title: "Google"
description: "For the administrator. One Google OAuth web client serves Google sign-in, Connect with YouTube, Connect Search Console, Connect Google Business Profile and Connect Gmail. Its id an."
tags: [pulse, admin, channel-system-setup]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Channel & System Setup"
x-runink-order: 20
resource: "https://docs.runink.org/pulse/docs/admin-guide/setup/google/"
---

# Google

For the administrator. One Google OAuth **web** client serves Google sign-in,
**Connect with YouTube**, **Connect Search Console**, **Connect Google Business Profile** and **Connect Gmail**.
Its id and secret are `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, set by
Runink on your deployment from its secret store. Google Analytics and Google Ads do not use this client:
each person pastes a service-account key (see
**Connections**).

## In the Google Cloud console

1. In the project that owns the OAuth client, enable the APIs for what you want people to connect: | API | For | |---|---| | YouTube Data API v3 | Publishing, statistics, comments and replies | | YouTube Analytics API | Average view duration and percentage | | Google Search Console API | Search Console | | Gmail API | Sending from Gmail and seeing replies | | My Business Account Management API | Google Business Profile: the accounts | | My Business Business Information API | Google Business Profile: the locations | | Google My Business API (v4) | Google Business Profile: reviews, replies and posts | | Business Profile Performance API | Google Business Profile: views, calls, website visits, directions |
2. Create (or open) the OAuth client of type **Web application** and add the redirect URIs, each under your https `PULSE_PUBLIC_BASE_URL`: `/oauth/social/callback` (YouTube), `/oauth/search-console/callback` (Search Console), `/oauth/google-business/callback` (Google Business Profile) and `/oauth/mail/callback` (Gmail). See **Public address and redirects**. For Google sign-in in the browser, Google also requires the app's origin under **Authorized JavaScript origins**.
3. On the OAuth consent screen, add the scopes below.
4. Submit the app for **verification**. The YouTube scopes and `webmasters.readonly` are sensitive scopes and `gmail.readonly` is a restricted one: until Google verifies the app, only test users of the project can grant them (and restricted scopes are capped at 100 users).

## YouTube

**Connect with YouTube** asks for:

- `https://www.googleapis.com/auth/youtube.upload` (publishing);
- `https://www.googleapis.com/auth/youtube.force-ssl` (views, likes, comment counts, comments and replies);
- `https://www.googleapis.com/auth/yt-analytics.readonly` (average view duration and percentage).

PULSE stores the access and refresh tokens sealed and renews the access token
shortly before it expires. A scope the person did not grant is listed on the
card. YouTube has no mentions and no direct messages through its API; the app
says "not available on YouTube". Uploads are `private` unless
`YOUTUBE_PRIVACY_STATUS` says `unlisted` or `public`. Publishing also needs
`PULSE_APPLY_ENABLED` and `PULSE_PUBLISH_YOUTUBE`.

### What the YouTube Data API allows for comments (checked 2026-11-27)

Each line was read on the page named; nothing here is from memory.

| Fact | State | Source |
| --- | --- | --- |
| `commentThreads.insert` posts a top-level comment given `snippet.channelId`, `snippet.videoId` and `snippet.topLevelComment.snippet.textOriginal`; scope `youtube.force-ssl`; 50 quota units a call | VERIFIED | the YouTube Data API reference, page `commentThreads.insert`, [https://developers.google.com/youtube/v3/docs](https://developers.google.com/youtube/v3/docs) (2026-11-27) |
| The page does not say the video must be one of the caller's own: it names no such rule, and says each thread "must be linked to a video". Whether a given video accepts a comment is answered by the call (comments turned off, an ineligible account) | VERIFIED that the page is silent; NOT VERIFIED beyond that | same page |
| `comments.insert` (a reply) needs `snippet.parentId`; 50 units; it cannot reply to a private comment | VERIFIED | [https://developers.google.com/youtube/v3/docs/comments/insert](https://developers.google.com/youtube/v3/docs/comments/insert) (2026-11-27) |
| `commentThreads.list` and `comments.list` cost 1 unit; `videos.list` costs 1; `comments.setModerationStatus` and `comments.delete` cost 50 | VERIFIED | [https://developers.google.com/youtube/v3/determine_quota_cost](https://developers.google.com/youtube/v3/determine_quota_cost) (2026-11-27) |
| The default quota is 10,000 units a day for all endpoints other than search and video uploads; it belongs to the Cloud project, not to an account | VERIFIED (the page also lists separate allowances for `search.list` and `videos.insert`; its search cost line reads inconsistently, so this PULSE feature never calls `search.list`) | same page |
| `commentThreads.list`: `maxResults` 1 to 100 (default 20), `pageToken` / `nextPageToken`, `order` time or relevance, `videoId` or `allThreadsRelatedToChannelId` | VERIFIED | [https://developers.google.com/youtube/v3/docs/commentThreads/list](https://developers.google.com/youtube/v3/docs/commentThreads/list) (2026-11-27) |
| A comment thread "represents comments on a video": the pages mention no community posts, no channel mentions and no direct messages | VERIFIED that the pages are silent. PULSE therefore keeps "mentions and direct messages: not available on YouTube" | [https://developers.google.com/youtube/v3/docs/commentThreads](https://developers.google.com/youtube/v3/docs/commentThreads) (2026-11-27) |
| `comments.setModerationStatus` with `rejected` hides a comment and its replies and cannot be changed back to `published`; only the owner of the channel or video may call it; scope `youtube.force-ssl`; 50 units | VERIFIED | the YouTube Data API reference, page `comments.setModerationStatus`, [https://developers.google.com/youtube/v3/docs](https://developers.google.com/youtube/v3/docs) (2026-11-27) |

**Suggested comments on other people's videos.** Under Settings › Account an
administrator of an account can switch on **Suggest comments on other people's
videos** (off by default). Runink PULSE then picks videos that Brand Analysis › What people are talking about already
found for the account (no new search), reads the public title and channel of
one (1 unit), drafts one short comment and puts it in Campaigns › Approvals.
It is **never posted by itself**: a person approves it, and only then does it
pass, in order, the account's switch, the comment rules once more (no link, no
promotion, no invented claim), the daily limit and the channel cooldown, the
quota budget, the kill switches below, My rules and the conscience check
(the publishing door, with the rules of the marketing agent). It is posted as
the account's own connected YouTube channel and nothing else.

Quota: PULSE keeps a daily budget (`PULSE_YT_QUOTA_DAILY_BUDGET`, default 8,000
of the default 10,000 units) in each running process and stops before it: a
read that would go over is not made and the app says so; a comment (50 units)
is held in the approval queue until the next day. Google's own quota answer is
also read and stops the pass. The count restarts at midnight Pacific time,
when Google's quota resets, and is not shared between replicas or kept over a
restart, which is why the budget leaves room.

Without the client, the YouTube card accepts a pasted Google access token and
its refresh token instead.

## Search Console

**Connect Search Console** asks only for
`https://www.googleapis.com/auth/webmasters.readonly` (with PKCE and offline
access), then lists the properties the Google account can read. PULSE picks
the one that matches the audited site, otherwise the person chooses. Once a
day it reads clicks, impressions, click rate and average position per search
and per page for the last 28 days and the 28 before (Google's figures lag
about two days). It spends at most 25 Search Console calls per account a day,
manual reads included; a quota answer from Google is recorded and the read is
retried the next day. Not connected, every place that would show these
figures says "not measured".

## Google Business Profile

> **Warning:** **Not yet available.** The Google Business Profile connection, review replies
> and posts are built and are waiting on Google's approval of API access. What follows describes how it is meant to work once
> access is granted.

The Business Profile APIs are gated by Google: before they answer, request
access for the Cloud project with Google's **Business Profile API access
request** form (business.google.com, API access), with the project number.
Until Google grants it, every call answers with a quota of 0 and the card
shows the read failed with Google's reason. Then enable the four APIs above
and add the `https://www.googleapis.com/auth/business.manage` scope to the
consent screen (a sensitive scope: verification as in step 4).

**Connect Google Business Profile** asks only for `business.manage` (with
PKCE and offline access) and lists the locations of every account the Google
user manages; a single location is managed at once, several wait for the
person to choose. Every 6 hours (and on **Read now**) PULSE reads the
managed locations' reviews (the newest 200 each) and the last 28 finished
days of views on Search and Maps, calls, website visits and direction
requests, at most 60 calls per account a day. A figure Google does not
report is left out, never shown as 0; not connected says "not connected".

Each new review without a reply gets a reply DRAFTED by PULSE's own model
(checked by PULSE's safety rules and the plan gate). Only a person's **Approve** posts it, through
`PULSE_APPLY_ENABLED`, `PULSE_PUBLISH_GBP` and `PULSE_PUBLISH_GBP_REPLIES`;
a negative review (1 or 2 stars, or 3 with a complaint) is flagged and also
needs the person to tick that they read it. Posts (update, offer, event) are
made in Brand Analysis › Google reviews › **New post**, wait in Campaigns ›
Approvals on the Google Business Profile channel, and publish on approval
through `PULSE_APPLY_ENABLED` and `PULSE_PUBLISH_GBP`.

When a deal is marked won, PULSE proposes one review-request email in that
lead's outreach: from the person's own mailbox, after their approval, with
the outreach footer, suppression list, daily cap and working hours. Google
forbids offering anything for a review or asking only happy customers; every
won customer gets the same request, and an approval whose text offers an
incentive is refused.

## Gmail

**Connect Gmail** asks for `gmail.send`, `openid email`, and `gmail.readonly`
so PULSE can see who answered. See **Email**.

## Google sign-in

With `GOOGLE_CLIENT_ID` set, the login screen offers Google sign-in. Who may
sign in is `AUTH_ALLOWED_EMAILS` (empty means nobody); `AUTH_GOOGLE_ONLY=true`
hides the password form. See
**Users and access**.

The Android app asks Google for a token for the web client, and Google only answers an app it knows: in the same
Google Cloud project, create an OAuth client of type **Android** for the
package `org.runink.pulse` with the SHA-1 of each key the app is signed with.
Until then the Android app says it is not registered with Google.
