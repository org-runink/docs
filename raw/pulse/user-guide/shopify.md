---
type: Guide
title: "Shopify and abandoned-cart reminders"
description: "Connect your Shopify shop so PULSE can follow checkouts and orders, and, only if you switch it on, remind buyers who left a cart. Nothing is written to your shop and no discount code is created."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/user-guide/shopify/"
---

# Shopify and abandoned-cart reminders

The **Shopify** card under **Settings › Integrations** (in **Website and shop**) reads the checkouts,
orders and email-marketing consent of your shop, so buyers who left a cart can be reminded.
**Nothing is sent to anyone until you switch the reminders on**, and every message still goes through
the consent and approval checks.

## Connect

1. Enter the **Shop address**, as `name.myshopify.com`.
2. Choose **Connect Shopify**, approve the app in your shop, then come back and choose **Refresh**.

The card then says **Connected to** your shop and shows the last update from the shop.

PULSE only reads: orders, checkouts and customers. It writes nothing to your shop and creates no
discount codes. Customer email addresses are personal data: they are stored sealed and are erased and
exported with your account.

## Abandoned-cart reminders

**Remind buyers who leave a cart** is off until you switch it on. When it is on:

- a cart gets a limited number of messages, shown on the card;
- only buyers whose email-marketing consent Shopify records are messaged;
- no discount codes are created.

The card counts what it saw (checkouts and orders) and what it followed (carts, those handed to the
reminders, and those who bought after all). It also counts who was held back and why: no consent from
Shopify, unsubscribed, no email address, or reminded recently.

## When it cannot connect

The card says what is needed: the Shopify app set up by whoever runs your PULSE, a public https
address for PULSE, or the shop address. If the app was removed from your shop, connect again to
restore it.
