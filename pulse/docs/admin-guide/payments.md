---
type: Guide
title: "Payments: Stripe and Google Play"
description: "Administrator page: connect Stripe (card payments on the web) and Google Play (subscriptions in the Android app) under Settings › Account › Billing › Payments, check the connection, and switch from test to live."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/admin-guide/payments/"
---

# Payments: Stripe and Google Play

**Settings › Account › Billing › Payments** is where an administrator connects the services that take
payment for PULSE. Only administrators see it; for anyone else the app makes no call at all.

- **Stripe** takes card payments for the Cloud plan on the web.
- **Google Play** takes subscriptions in the Android app through Play Billing.
- **Subscribe** starts the Cloud plan for this PULSE. It is offered only when the matching provider is set up; otherwise plans and prices are for reference only.

Secrets only go in. No screen and no call ever shows a saved secret again: leave a field blank to keep
the saved one.

## Stripe

1. Create a Stripe account and finish its verification.
2. In Stripe, create a product for the Cloud plan with a monthly and a yearly price, and enter the price ids.
3. Enter the publishable key and the secret key. Start in **Test** mode.
4. In Stripe, add a webhook with the **Webhook address** the card shows and the events it lists, then paste its signing secret.
5. Choose **Check connection**. It only reads your account; nothing is charged.
6. When a test purchase works, switch to **Live** with your live keys. To switch mode, enter the secret key of that mode too.

You can also let customers manage their plan in Stripe's portal.

## Google Play

1. Create the app in Play Console and publish a first build to a test track.
2. Create a subscription for the Cloud plan with a monthly and a yearly base plan, and enter their ids.
3. In Google Cloud, create a service account, give it access in Play Console, and paste its JSON key. It is stored sealed.
4. Create a Pub/Sub topic and a push subscription to the **Notification address** the card shows, and enter their names.
5. In Play Console, point real-time developer notifications at that topic.
6. Choose **Check connection**, then try a test purchase with a license tester account. Test purchases are not charged.

The server checks every Play purchase with Google; the app is never trusted to say it paid.

## Checks and changes

**Check connection** says what it found: whether the key was accepted, whether the mode matches,
whether each price or subscription exists and is active. **Recent changes** lists who changed what and
when, never a secret.

If the webhook or notification address shows **Not available yet**, ask whoever runs your PULSE to set
its public address. **Disconnect** removes the saved keys; payments through that provider stop until
you add them again.
