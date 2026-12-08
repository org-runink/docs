---
type: Guide
title: "Web reading settings"
description: "Administrator page on web reading: how PULSE reads public web pages (search results, lead pages, trending posts, competitor channels, audits), what it does when robots.txt disallows a page, and which sources are not read from the web."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/docs/admin-guide/web-reading/"
---

# Web reading settings

Every page PULSE reads from the public web (search results, lead and buyer
pages, trending posts, competitor channels, the site audit, the new-audit
preview, tender searches) goes through one reading profile, shared with the
rest of the Runink platform.

## How PULSE reads the web

| Behaviour | Value |
| --- | --- |
| robots.txt | **Obeyed.** A missing or unreadable robots.txt allows; an explicit Disallow skips the page. |
| Identity | One identity for every web read; PULSE never switches between identities. |
| Pacing | Reads are paced so that no site is burdened. |
| Private addresses | Loopback, private, link-local and cloud-metadata addresses are refused, on the address and on every redirect. |

## When robots.txt disallows a page

The page is not requested. The skip is counted and shown where the results
are shown, with the reason `skipped: robots.txt disallows <host>`. It is never
an empty answer and never a failure that is retried.

- **Check-up research** (leads, trending posts, competitor channels, guests): the stage line says how many pages were skipped and for which sites.
- **Lead search**: the progress log and the run's report say the same.
- **Site audit**: a disallowed page carries the reason instead of a result.
- **New-audit preview**: the wizard shows the reason instead of the page.

The site audit still reads a site's robots.txt, llms.txt and sitemap as audit
signals: reading robots.txt is how a disallow is learned.

Search engines' own result pages obey robots.txt too: an engine whose
robots.txt disallows its result pages is never asked, and the skip is
recorded like any other.

## Other sources

| Source | Behaviour |
| --- | --- |
| Public tender APIs (TED, OCDS, PNCP, CanadaBuys, SAM.gov, job boards) | Documented APIs, not pages. |
| Your connected accounts (Google Ads, Google Analytics, HubSpot and others) | Read through their APIs with your own grant, not from the web. |
