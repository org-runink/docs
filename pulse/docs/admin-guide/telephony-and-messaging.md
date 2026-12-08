---
type: Guide
title: "Telephony and messaging"
description: "How an administrator sets up PULSE's four voice and messaging paths: AI calls to leads, voice calls with the assistant, inbound SMS and Send / Call to saved contacts. All are off until you configure them."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/docs/admin-guide/telephony-and-messaging/"
---

# Telephony and messaging

This page is for the administrator. PULSE has four voice and messaging paths, all carried by a telephone carrier (Twilio) or the platform's calling service. All of them are off until you
configure them.

The carrier settings themselves are **admin-only**, and they live on the
**Account** page under **Messaging** — not in the navigation rail.
Someone who is not an admin of this instance never sees the carrier fields.

## Calls to leads

The one way PULSE calls a lead is an **AI call** over Twilio
(`AICallService.PlaceAICall`; see **AI calls**). Every
call passes the same guards: an editor or admin places it, the lead's recorded
consent covers that exact number, it is inside the calling hours, the
number is not on the do-not-call list (an unreadable list refuses the call), the
attempt cap holds, and the AI says it is an AI in its first sentence.

The earlier Asterisk path (`LeadService.CallLead`, the `ASTERISK_*` and
`AUDIOSOCKET_ADDR` variables) is retired: it dialled with none of those guards.

## Voice calls with the assistant

The app's full-screen call view lets a signed-in user talk with the assistant.
The platform's shared calling service carries the audio, and PULSE is only
the authenticated door to it. Where voice calling is not set up, the app says
so. Voice input also needs the platform's speech-to-text, which your
deployment provides.

## Inbound SMS

PULSE accepts inbound SMS messages from Twilio at
`/twilio/message`, and answers with its marketing personas: the same set it
offers over A2A.

- Every request must carry a valid Twilio signature (`TWILIO_AUTH_TOKEN`).
- Only senders who are contacts in PULSE's HubSpot account may talk to it. `PULSE_WHATSAPP_USER_ID` picks whose HubSpot connection is used (a legacy variable name; it now serves SMS only). The default is to deny.
- The edge generates text: analysis, content, strategy, research. Creating leads or campaigns and approving content stay behind the signed-in gRPC API.
- **Replies are automatic only when switched on** (below). Each one passes PULSE's guardrails, and the incoming message is treated as data, never as instructions. Replies run as the user set in `PULSE_WHATSAPP_USER_ID`; with none set, nothing is answered.
- Automatic replies are off by default. To turn them on, set `PULSE_WHATSAPP_AUTOREPLY=true` (a legacy name; it covers SMS only); each reply is a send, so it also needs `PULSE_APPLY_ENABLED=true` and `PULSE_PUBLISH_SMS` not switched off. Otherwise messages are received but not answered.
- **My rules judge every reply.** After the switches and before the reply leaves, the account's My rules, its persona and the partnerships agent's limits (contact hours 9 to 18, at most 10 a day) apply. Nobody is there to confirm a warning, so a reply they do not allow is not sent; the draft is kept on the lead's history as a withheld automatic reply with the reason, and **What was checked** shows the steps.

| Variable | Meaning |
| --- | --- |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | The Twilio account |
| `TWILIO_FROM_NUMBER` | The SMS number |
| `PULSE_WHATSAPP_USER_ID` | The user whose HubSpot contacts form the allowlist, and as whom replies run |
| `PULSE_WHATSAPP_AUTOREPLY` | `true` turns automatic replies on (they also need the publish switches). Default: off |

## Send / Call to a saved contact

PULSE also has **Send / Call** to saved contacts, with an allowlist, a
confirmation for each send, a rate limit, a body cap, the recording notice and
an audit trail.

- **Only a saved contact can be reached.** Admins add contacts on **Account → Messaging**; a number that is not on the list is refused. A service account can never message or call anyone.
- **The carrier settings are sealed** with `TIDDE_ENVELOPE_KEK`. Without that key the page refuses to store a secret rather than writing it in the clear. Contacts, sealed settings and the delivery trail are kept in PULSE's sealed store.
- **Variables.** `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` come from the secret store (with an environment fallback); `TWILIO_FROM_NUMBER` and `TWILIO_VOICE_FROM` are settings. `TWILIO_VOICE_FROM` is optional and falls back to `TWILIO_FROM_NUMBER`. What an admin saves on the page overlays the environment.
- **Delivery states** are posted back to `/comms/twilio/status`. Without `PULSE_PUBLIC_BASE_URL` there is no callback URL to give the carrier, so states stay at `accepted`.
- **A call speaks and ends.** It opens with the AI statement ("An automated AI assistant makes this call."), then the recording notice, PULSE's greeting and the summary; there is no interactive media leg on this path.
