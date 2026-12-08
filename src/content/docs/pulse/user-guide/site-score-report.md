---
type: Guide
title: "The site-score report"
description: "The site score on Brand Analysis comes from fixed, rule-based checks on your live site, not from the model. Its full report, Site Relevance Audit, is at /site-audit/report: every a."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/site-score-report/"
---

# The site-score report

The **site score** on Brand Analysis comes from fixed, rule-based checks on
your live site, not from the model. Its full report, **Site Relevance Audit**,
is at `/site-audit/report`: every area, every check, and the fixes that would
raise the score. The check-up page links to it.

## The score

Your site is scored in areas such as AI visibility, search visibility,
technical foundation, authority and trust, acquisition, engagement and
retention, which roll up into one overall score out of 100.

Each area also reports how much of it could actually be scored. Checks that
need a data source you have not connected are left out and listed under
**Unconfigured data sources (excluded, not zeroed)**, never counted as zero.

The report shows the **Category breakdown**, the **Biggest wins**, and the
**concrete fix-artifacts**: a `robots.txt`, a canonical tag, a JSON-LD block, a
rewritten title. Green ones are safe to apply automatically; the others need a
person to review the copy or configuration.

## Propose a fix as a pull request

With your **website repository**
connected, each fix has **Propose as pull request**. PULSE writes that one fix
on a new branch of your repository and opens a pull request for you to review
and merge. **PULSE never merges and never changes your base branch.** The
**plan gate** reviews the change first; if it does not
agree, the fix says **Withheld by the plan gate** and nothing is opened. One
fix gets one pull request, and the report shows its state as last read from
GitHub: **Pull request open**, **Merged**, **Closed without merging**, or **No
pull request needed**.

## Apply the fixes to a server checkout

**Apply to a repo** is for administrators whose site checkout lives on the
PULSE server itself. Enter the repository's path on the server, then:

| Button | Effect |
| --- | --- |
| **Plan** | Dry run: lists the file changes. Nothing is written. |
| **Apply** | Writes the files into that checkout. |
| **Commit** | Writes the changes and commits them on a branch. |

Copy and infrastructure changes are never applied; they come back for a person
to review.

> **Warning:** Proposing a pull request, and every button except **Plan**, works only for an
> **administrator**, and only when your administrator has switched on both
> publishing and site fixes for this PULSE. The path must be inside the
> directory the administrator allowed. See
> **Switches and arming order** and
> **Site pipeline**.
