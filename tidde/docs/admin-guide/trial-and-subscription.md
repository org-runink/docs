---
type: Guide
title: "Trial and subscription"
description: "What an admin must know about the 14-day trial, the licence and the Billing page. Prices are not in this guide."
tags: [tidde, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/docs/admin-guide/trial-and-subscription/"
---

# Trial and subscription

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

This page covers what an admin needs to know about the trial, the licence and the Billing page. **Prices and
plans are not in this guide**: they are on the
[Runink TIDDE product page](https://runink.org/products/tidde/). TIDDE is sold separately from FACE,
PULSE and LUNA, and TIDDE Studio is part of TIDDE.

## The licence

TIDDE's own console pages open only on an installation that holds a **TIDDE licence** (`grpc/operators/tidde/internal/console/product_gate.go`). The console reads the licence from the `LICENSE` or `LICENSE_FILE` setting at each decision, so a replaced licence takes effect without a restart. Without a valid TIDDE licence, each TIDDE page says why and names the fix. A licence for another Runink product does not open TIDDE's pages. This applies to every signed-in person, admins included.

An installation admin installs the licence with:

```sh
sudo tidde wizard --licence-file <file>
```

`<file>` is a mode-0600 file holding the signed licence (`tidde wizard --help`). On a Google Cloud Marketplace VM, name `licence_secret_id` at deploy and run `sudo tidde marketplace licence install`.

## The trial

- A trial is a TIDDE licence of tier `trial`, and it lasts **14 days**. Every trial is the same: the licence tool refuses any other trial length (`grpc/operators/tidde/cmd/license/main.go`).
- Access is by approval: there is no open sign-up, and the console has no sign-up route. Who may sign in is set on [Access and roles](/tidde/admin-guide/access-and-roles).
- To continue after the trial, contact Runink for a licence.

### When the trial ends

The workspace becomes **read-only**, and no data is lost:

- Every page and all of your data stay readable.
- Every change is refused with a dated message: "This installation's TIDDE trial ended on `<date>`, so TIDDE is read-only: every page and all of your data are still here, but nothing can be changed until a TIDDE licence is installed."
- The console draws the same notice as a banner over its pages.
- Each refused change is recorded in the audit chain as `tenancy.trial_read_only`.

Only a validly signed TIDDE trial licence gets this treatment. An expired paid licence, or a licence with a bad signature, is refused outright instead (`product_gate.go`).

The end of the trial is computed on the server from the licence, never from the browser's clock.

## The Billing section of Settings

**Settings › Billing** shows your plan, the seat line and, where the installation has a payment provider configured, the provider's invoices and hosted portal. Without a provider it says billing is not configured and checkout is disabled (`flutter/lib/features/billing/billing_view.dart`). TIDDE's compute units are shown as **not measured**: TIDDE keeps no per-tenant usage ledger, so nothing is shown as zero. An estimate is never shown as a charge.

Selling is switched off in some builds: in a Google Play or Apple App Store build, and in any iOS app, the page shows the plan and seats and says the organisation's administrator changes them. The web console is unchanged.

An installation can be billed outside the console (`TIDDE_BILLING_CHANNEL`: a cloud marketplace, a licence, or a partner). The console then refuses to start a checkout and says where to go instead (`grpc/operators/tidde/internal/console/billing_identity.go`).
