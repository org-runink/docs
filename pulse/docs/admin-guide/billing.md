---
type: Guide
title: "Billing"
description: "Settings → Subscription (/settings?tab=subscription) is the shared Runink billing page from org-runink/ui. It is its own tab, beside Account and never inside it: plan, seats, usage."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/docs/admin-guide/billing/"
---

# Billing

**Settings → Subscription** (`/settings?tab=subscription`) is the shared Runink
billing page from `org-runink/ui`. It is its own tab, beside **Account** and
never inside it: plan, seats, usage and purchases live here and nowhere else,
and the Account tab shows none of them. PULSE serves its API,
`runink.ui.billing.v1.BillingService`, over the `org-runink/billing` library,
with PULSE-specific hooks. The page shows **PULSE's own plan**, never another product's. For what an
administrator must know about plans and the trial, see
**Plans**; for prices, the
[PULSE product page](https://runink.org/products/pulse/).

## Where the subscription comes from

PULSE runs one deployment per tenant. The subscription is read from environment
variables that Runink's TIDDE platform sets on the deployment:

| Variable | Meaning | When missing |
| --- | --- | --- |
| `TENANT_ID` | The tenant | No subscription on record |
| `SUBSCRIPTION_TIER` | The plan tier, set by Runink. | `trial` |
| `SUBSCRIPTION_SEATS` | Number of seats | `1` |
| `SUBSCRIPTION_STATUS` | Subscription status | `active` |
| `SUBSCRIPTION_PERIOD_END` | End of the current billing period (RFC 3339) | No period shown |

The tier, seat, and status defaults apply only when `TENANT_ID` is set. Without
`TENANT_ID`, the tab shows that no subscription is on record. It does not
invent a plan. A subscription whose `SUBSCRIPTION_STATUS` is not active,
trialing, or past due grants nothing: it is shown as suspended, never degraded
to a free tier.

The page derives the current period from `SUBSCRIPTION_PERIOD_END`. With no period on record, it shows no period.

### Several purchasers on one instance

On an instance shared by several customers, `RUNINK_ACCOUNTS_FILE` (the
member-to-purchaser file the TIDDE platform provides) maps each signed-in person
to the purchaser who pays for their seat. A purchaser's own row sets their
plan and seats. People with no row fall back to
the instance's `SUBSCRIPTION_*` variables.

## What each part of the page does

| Feature | In PULSE |
| --- | --- |
| Overview of your subscription (`GetOverview`) | Works, from the variables above. |
| Estimate | Every line is either computed or says why it cannot be. |
| Checkout and the billing portal (`StartCheckout`, `OpenPortal`) | Subscriptions are bought through Runink, so both answer "not configured" and nothing on this page can charge. |
| Seats (`ListSeats`, `AssignSeat`, `RevokeSeat`) | Seats come from the subscription; the page shows no seats section. |

Billing actions are logged to the process log as `billing audit` lines.
