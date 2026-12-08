---
type: Guide
title: "Channels, deliverability, consent and quiet hours"
description: "Settings › Integrations cards for email deliverability, SMS and WhatsApp templates and messages, journeys, and consent and quiet hours. Built in the app; the server side is not yet served by the deployed server."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/docs/admin-guide/channels-deliverability-and-consent/"
---

# Channels, deliverability, consent and quiet hours

Four cards in **Settings › Integrations** (under **Publish to**) control how
PULSE's marketing messages leave: **Email deliverability**, **Messages and
templates**, **Journeys**, and **Consent and quiet hours**. Nothing on them
sends by itself. A message is prepared, waits for a person when the autonomy
level says so (see **Autonomy levels and the kill switch**), and leaves only
after consent for that channel, the kill switch and the caps all agree.

> **Status: built in the app, not yet served by the deployed server.** The
> email deliverability and the SMS/WhatsApp channel services
> (`pulse.crm.v1.ChannelsService`) and the journeys service are on `main`, and
> so are the four cards. The server that runs today does not serve package
> `pulse.crm.v1`, so a card shows **Not available on this server yet, or the
> server cannot be reached right now.** The carrier and mail adapters that
> would actually deliver these messages are not wired in yet, and the server
> side of **Consent and quiet hours** is still in review. Describe none of this
> to your team as working today. The existing outreach email (from each
> person's own mailbox, see **Email**) and **Telephony and messaging** are
> unaffected.

## Email deliverability

For the domain your connected mailbox sends from (connect a mailbox first),
the card shows whether it is set up to be trusted, the cap in force and the
warm-up:

- **SPF, DKIM and DMARC** are read from DNS. A reading that fails for any
  reason other than "no such name" is shown as **not measured**, never as a
  pass. **Check the domain now** reads it again.
- **Domain settings**: the **daily cap** (emails a day), **Warm up the domain
  slowly**, the **DKIM selectors**, the sending provider's **SPF include** and
  an **organisation domain** for a subdomain (the DMARC fallback). Saving a
  domain's settings is an administrator's act.
- **No cap set means nothing is sent.** A cap of `0` pauses the domain. The
  card says **No daily cap is set: nothing is sent from this domain.**
- **Reputation** comes from bounces, complaints and blocks over the last seven
  days. Below 200 sends in those seven days it reads **not measured**.
- **Suppression is automatic.** A hard bounce or a complaint suppresses the
  address at once; three soft bounces within seven days suppress it too.
- **Warm-up** ramps the allowed volume up in stages; the card shows the stage.

## Messages and templates

Email, SMS and WhatsApp messages are prepared for you and wait here when your
approval is needed.

- **Templates**: a template (name, language, subject for email, message text)
  is a draft until it is **sent for approval**, then **approved**, **rejected**
  or **paused**. Editing an approved template sends it back to draft: it needs
  approval again. Approving or rejecting a template is an administrator's act.
  A template also shows whether the channel itself has approved it yet.
- **Waiting for your approval**: each message waiting is shown with its text.
  **Approve** or **Reject** (administrators). An approved message is sent only
  if consent, the caps and the kill switch still allow it. A rejected one never
  leaves.
- **Delivery receipts** show each message as queued, sent, delivered, read,
  bounced, not delivered, failed or cancelled.
- **WhatsApp** messages follow the channel's 24-hour window, and email
  marketing carries an unsubscribe link. **STOP** and its equivalents in
  English, French, Spanish and Portuguese are read as an opt-out.

## Journeys

The **Journeys** card lists the ready journeys the server offers and the ones
running for each contact. A journey is a multi-step flow. Its send steps only
prepare a message that waits for your approval; consent and caps are checked
again at delivery, and a call says it is an AI first. A journey never sends from
this card. A journey that cannot get an answer from the consent check waits; it
is never treated as cleared. If the server lists no journey, the card says so.

## Consent and quiet hours

**Consent and quiet hours** sets, per account:

- **Quiet hours start and end** (HH:MM) and the **channels that keep quiet
  hours**. Sends do not fall in quiet hours; they wait.
- **Channels that need a recorded consent**.
- A **default time zone** for a contact with none. With none set, a contact
  without a time zone is refused on a quiet channel, never guessed.

Only a person saves these. Consent records (consent, opt-out, suppression, do
not contact) are per contact and per channel, and only a person records one or
lifts a restriction.

Two rules no setting turns off:

- **A call always starts by saying it is an AI assistant, and for whom.** A call
  that does not say so is refused.
- **A consent check that cannot be answered is a refusal**, not an allow: an
  unreadable list, an unknown time zone, a registry that does not answer. No
  national do-not-call registry is connected, so the card reads **not checked
  (none is connected)**; do not read it as clear.

For the do-not-call numbers and calling hours that govern AI calls today, see
**Telephony and messaging**.
