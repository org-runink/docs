---
type: Guide
title: "Email from your own mailbox"
description: "How PULSE sends email from your own mailbox (Gmail, Microsoft 365 or SMTP): connect it, what Send does, the name your emails are signed with and how replies are read. There is no shared sender."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/email-from-your-mailbox/"
---

# Email from your own mailbox

PULSE sends email **from your own mailbox**: Gmail, Microsoft 365, or any
mailbox you reach by SMTP. It has no shared sender. By default it reads only
the answers to emails it sent; it reads the rest of your inbox only if you
switch on **Read my inbox for vendor pitches** (off by default, Gmail only; see
**Inbox**).

**Status:** built. Sending is off until your administrator arms the email
switch, and Gmail or Microsoft 365 can be connected only once your
administrator has set up the organisation's sign-in app for it.

## Connect your mailbox

Open **Settings › Integrations** and find the **Email** card:

- **Connect Gmail** or **Connect Microsoft 365** opens the provider's consent page in your browser. Finish there, then tap **Refresh**. If the card says the provider "is not set up on this instance", your administrator must configure it first.
- **Set up SMTP** asks for your server (host), port, username, password and from address, and needs no administrator setup. PULSE logs in before it saves, and the server must offer STARTTLS (port 587) or TLS (port 465).

**Test** checks the mailbox without sending anything. The card names the
address PULSE sends from, and **Disconnect** removes it.

## Send

On a lead's email draft, **Send** asks you to confirm ("Send this email?"),
then sends it from your mailbox. Send is offered only when you are an editor or
admin, your administrator has armed sending, a mailbox is connected and works,
and you are under the daily limit (50 emails in the last 24 hours unless your
administrator set another). Otherwise the sheet says which one is missing.

## The name your emails are signed with

Outreach emails, meeting proposals, review requests and call plans carry the
sender name and postal address you saved in the **Outreach** card
(**Settings › Integrations**). PULSE adds the unsubscribe link itself. If a
name, a postal address or the server's public address is missing, the email is
not sent and the sequence says what is missing. If you saved no name, PULSE
may sign with a name taken from your domain and says so ("set your own name in
Outreach settings").

## Replies

PULSE checks for answers to the emails it sent and marks the lead replied,
with the first words of the answer. A Gmail or Microsoft 365 mailbox connected
without the reading permission asks you to **Reconnect** and allow reading
replies. Replies to emails sent through SMTP are not tracked: check your inbox.

Administrators: see **Email**.
