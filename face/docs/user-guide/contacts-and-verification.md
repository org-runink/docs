---
type: Guide
title: "Contacts and verification"
description: "Settings › Integrations › Contacts lists who FACE's agents may message or call: one row per contact and channel, with whether that channel can reach them. Contacts can be imported."
tags: [face, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/user-guide/contacts-and-verification/"
---

# Contacts and verification

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

## Contacts

**Settings › Integrations › Contacts** lists who FACE's agents may message or call: one
row per contact and channel, with whether that channel can reach them. Contacts can be
imported from a connected system (CRM, ERP, TMS and others); imported contacts are
read-only and are updated, not duplicated, when you import again. A banner names each
channel contacts may use but nobody has set up. See [Settings](/face/user-guide/settings).

## Send an answer to contacts

On **Ask**, the send button opens the same contact list. Tick one or more
contacts, pick the channel each may receive (SMS), read the exact message
FACE will send, then select **Send now**. Nothing goes out before that.

## Verifying counterparties

Before you deal with a carrier, supplier or customer, FACE can check it. The checks are
cards on **Why**, run over your own records and public sources when the page opens. Open
a card to choose another subject or run it again.

- **Counterparty background check**: a business checked by its name or identifiers against public registries and sanctions lists, with its history in your records.
- **Customer analysis**: each account's orders, revenue, cost to serve, margin, OTIF, claims and days to pay, from your own records.
- **Freight market**: your lanes' rates against their own baseline and the same window last year, beside public diesel and freight index figures.

A card that has not been run says **Not run yet**. Admins can set the thresholds the
market and diligence checks use on the **Admin** page. A threshold nobody set is shown
as not set; nothing is flagged against it.
