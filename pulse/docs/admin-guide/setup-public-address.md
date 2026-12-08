---
type: Guide
title: "Public address and redirects"
description: "Administrator page on the instance's public address: set PULSE_PUBLIC_BASE_URL, register the redirect addresses with each platform, and route the PULSE host so platform callbacks reach it."
tags: [pulse, admin, channel-system-setup]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Channel & System Setup"
x-runink-order: 20
resource: "https://docs.runink.org/pulse/docs/admin-guide/setup/public-address/"
---

# Public address and redirects

For the administrator. Several connections send a person's browser to a
platform and back, and some platforms fetch files from PULSE. Both need the
instance's public address.

## Set PULSE_PUBLIC_BASE_URL

Runink sets it on your deployment, to the origin people use to open PULSE, for example
`https://pulse.example.com`, with no trailing path.

It must be **https**. Over plain http PULSE does not offer **Connect with
Instagram**, **YouTube**, **LinkedIn** or **Search Console** at all, because a
sign-in code must never travel in clear text; the cards say what is missing.

The same address is used for:

- the redirect URIs below;
- the signed, expiring `/media/` links Instagram fetches photos, carousels and videos from (without it the Instagram channel is not ready);
- absolute links in the podcast feed (`/podcast/feed.xml` answers `503` without it);
- the Twilio callbacks (`/comms/twilio/inbound`, the AI-call routes);
- a trusted browser origin for the session cookie.

## Register the redirect URIs

| Redirect URI | Register it in | Used by |
| --- | --- | --- |
| `<PULSE_PUBLIC_BASE_URL>/oauth/social/callback` | the Meta app, the Google OAuth web client, the LinkedIn app | Connect with Instagram, YouTube, LinkedIn |
| `<PULSE_PUBLIC_BASE_URL>/oauth/search-console/callback` | the Google OAuth web client | Connect Search Console |
| `<PULSE_PUBLIC_BASE_URL>/oauth/mail/callback` | the Google OAuth web client, the Microsoft Entra app (Web platform) | Connect Gmail, Connect Microsoft 365 |

Each must match exactly, including `https` and the absence of a trailing
slash. A connect link works once and for ten minutes.

## Route them through the TIDDE edge

The callbacks are plain HTTP routes on the backend's one port, like `/media/`
and `/health`. The TIDDE edge that serves the PULSE host must pass
`/oauth/social/callback`, `/oauth/search-console/callback`,
`/oauth/mail/callback`, `/media/`, `/podcast/feed.xml` and the Twilio paths
through to the backend unchanged. If a callback does not reach the backend,
the platform's sign-in seems to succeed and the card stays not connected. See
**HTTP endpoints** for the full list.
