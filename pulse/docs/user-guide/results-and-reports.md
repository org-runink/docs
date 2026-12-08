---
type: Guide
title: "Results and reports"
description: "User page on Results and reports: where to find your results, what fills them (your own records, a platform report or a connected account), and how to make a report. A result shows only when something measured it."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/results-and-reports/"
---

# Results and reports

PULSE shows a result only when something measured it: your own records (what
PULSE did), a platform that reported it (Instagram, LinkedIn, YouTube), or an
account you connected (Google Analytics, Google Ads, Search Console). Anything
else reads **Not measured**, never 0 and never an estimate. See
**Measured and not measured**.

## Where to find your results

| What | Where |
| --- | --- |
| The key numbers, with their change | **Brand Analysis**, for 7, 30 or 90 days |
| What PULSE did, and this week's results of your posts | **Brand Analysis → What PULSE did** |
| Lines over time | **Brand Analysis → How you are doing over time** |
| Your measured figures and their impact | The **Results** card on Brand Analysis |
| Google searches: clicks, positions, pages losing clicks | **Can people find you?** (needs Search Console) |
| A campaign's results against its targets | The campaign's own page, under **Results** |
| What happened to one post | Its **step trail** |
| Deal values and won revenue | The strip on **Leads** |
| Progress on your 90-day plan | **The 90-day plan**: each action's state, the KPIs and the **Weekly review** |

**Email me this**, in **What PULSE did**, sends you the week's summary from
your own connected mailbox.

## What fills them

| Source | What it gives | Set up |
| --- | --- | --- |
| PULSE's own records | Posts sent, drafts approved, outreach drafted, tasks done, leads moved on. A 0 here is a real 0. | Nothing |
| Instagram, LinkedIn, YouTube | Each post's results the platform reports (reach, views, reactions, comments, saves, shares, where that kind of post reports them) | Connect the account; see **Integrations** |
| Google Analytics | Visits and page views | Connect GA4 |
| Google Ads | Ad views, clicks and spend | Connect Google Ads |
| Google Search Console | Search clicks, appearances, positions | Connect Search Console |
| Your weekly review | What went well, what did not, notes, satisfaction out of 10 | Fill it in on the **90-day plan** |

## Reports

Make a report in **Studio → Long reads and audio → Report**:

- **Timeframe**, for example `Last 30 Days` or `Q1 2025`. Left empty, it is the last 30 days. A period that reaches past today ends today.
- **Highlight metrics** (optional), separated by commas.
- **File to download**: **PDF Document** or **CSV / Spreadsheet Data**.

PULSE first reads your measured records for the period (metrics, the results
of your posts, won revenue) and writes the figures itself. The model is given
only those figures, to write the reading around them, and any sentence naming
a figure that is not in your records is removed. Each source is one of three
things: measured (its figures in a table), **not measured**, or unreadable
with the reason. A metric you asked to highlight that nothing measured is
listed as not measured. If nothing at all was measured, the model is not
asked to write.

The PDF has a title page with your account and the period, the reading, the
measured figures as tables, and what was not measured. It is laid out in your
language (English, Spanish, French or Portuguese) with that language's number
format, with every accented letter, curly quote, dash and the euro sign drawn
as written. The names of the figures, their notes and the reasons a source
was not measured are in that language too, from PULSE's own word list (the
model does not translate them). Some words are shown as written and labelled
so: the reading (written by the model), a metric you typed to highlight, and
an error recorded while reading a source. A figure PULSE has no word for yet
is shown by its name in the data, never left blank. The CSV keeps the English
names, so a spreadsheet reads the same in every language. The finished
file is also kept in **My Library**.

The diagnostic's PDF export is laid out the same way; its sections are written
by the model during the audit and shown as written.

Guides, study guides, mind maps, timelines and comparison tables made in
Studio are PDFs too.
