---
type: Guide
title: "Spend: import ad spend and review proposed moves"
description: "How to use the Spend page: import the spend your ad platform exported as a CSV, see it by channel and campaign against your caps, and approve or reject the pause and scale moves PULSE proposes. Nothing is spent from this page."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/spend/"
---

# Spend: import ad spend and review proposed moves

**Spend** is a page in PULSE's navigation rail. It shows the money your business spends on ads, read from files you import, and the moves PULSE proposes from them. **Nothing is spent from this page**: every move waits for a person, and PULSE can only record a decision, because no ad platform is connected (see below).

A **cap** is the most an account may spend on one channel in a day, a month or a campaign flight. An administrator sets caps (see **Spend control**). With no cap for a channel, nothing can be spent on it.

## What the page shows

- **Caps and pacing.** For each channel with a monthly cap: how much is spent against the cap and whether that is **On track**, **Under pace** or **Over pace**. A channel without a monthly cap says so and shows no pacing. A channel that has reached its cap is named.
- **Imported spend.** The spend you imported, by channel and by campaign. A figure the file did not report for every row of a campaign reads **not measured**, never 0.
- **Ad platform.** **Ad platform: not connected** until an ad platform is connected to the server. Spend then comes only from the files you import, and an approved move is recorded but cannot be pushed to an ad platform.
- **Kill switch.** **Stop all spend increases** engages the account's stop switch: no move that raises spend is proposed while it is engaged. An administrator uses **Release the kill switch** to lift it.
- **Proposed moves.** Each is a **Pause** of a campaign or a raise of its daily budget from one figure to another. Its state is **Waiting for a person**, **Approved by a person**, **Rejected**, **Pushed to the ad platform** or **Not applied**.

## Import spend from a CSV

Choose **Import spend**, then choose a file or paste the CSV.

- **Columns:** `date` (YYYY-MM-DD), `channel`, `campaign`, `spend`, `currency`; optionally `clicks`, `impressions`, `leads`, `revenue`. The first row is the header.
- **One currency per account.** A row in a different currency from the account's is rejected.
- **Limits:** a UTF-8 file of at most 2 MiB and 20,000 rows.
- **Rows that fail a check are never dropped silently.** The result says how many rows were imported and how many were rejected, and lists the rejected rows with their row number and reason ("Row 12: ..."). Only the first 100 rejections are listed; the page says when more were rejected than are shown.
- **A later import replaces earlier rows** of the same channel, campaign and day. If a day already had spend recorded from another source, both are counted and the page says so.

You need the editor role or higher to import.

## Propose and decide moves

**Propose moves** compares your campaigns from the imported rows and stores the pause and scale moves the data supports. If the data does not show a clear difference between campaigns, or the moves are already waiting, the page says **No new move**. A campaign whose return could not be measured is never moved. With the stop switch engaged, no increase is proposed.

An administrator can **Approve** or **Reject** a waiting move. Approving records your decision and nothing is pushed: with no ad platform connected the page says **Not connected: approving records your decision, and nothing is pushed to an ad platform.** Advice only: a campaign move is never pushed automatically.

## If the page says the server does not serve it

On a server that does not serve the spend service, the page says **This server does not serve the spend pages yet.** Nothing on it works until the server does.
