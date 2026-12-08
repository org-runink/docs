---
type: Guide
title: "The Brand Analysis pages"
description: "The pages that open from each Brand Analysis card (plan, leads, market, how people see you, post ideas, results, experiments and ad spend, Google reviews): what each reads, which check-up it names and how a figure that could not be read is shown."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/brand-analysis-pages/"
---

# The Brand Analysis pages

Each card on **Brand Analysis** opens its own
page (`/brand-analysis?section=…`). Every page names the check-up it reads and
its date, with a way to pick another check-up, and lists **everything** that
check-up kept, not just the preview on the card. Before your first check-up, a
page says so and offers to start one.

A page never fills a gap with a guess. It tells apart four cases: found,
**nothing found** (the source answered and had nothing), **Not measured in
this check-up**, and **could not be read** right now.

## Your plan

**Your plan: fixes for your site and posts** (`?section=plan`).

- **Fixes for your site**: what the site score found, highest impact first.
- **Your 30-day plan**: the follow-up cycle the check-up made from its plan: the week you are in, **Tasks, week by week**, a **Calendar by channel**, and **Where you started and where you are**, which is measured only from your weekly check-ins (you add them on **Leads**).

The open tasks are what **Needs you now** counts as "things to do".

The full list of checks and fixes is the **site-score report**. To have PULSE propose a site fix as a pull request on your own website
repository, see **Website repository**.

## Your leads

- **People who could buy from you** (`?section=leads`): every lead the check-up found, with the contact its page publishes and where it was found. Each has a fit tier (high, medium, low); it is not a probability. The leads are on **Leads** in **New**.
- **How likely your leads are to buy** (`?section=conversion`) and **Customers you might lose** (`?section=churn`): what that research area of the check-up read, its status and a note, and where to act on it. Customers you might lose is read from what your site offers existing customers (sign-in, docs, support, newsletter …); churn itself needs customer data.

## Your market

- **Who you compete with** (`?section=competitors`): the competitors the check-up named, with their channels.
- **Where you win and where you lose** (`?section=edge`): how you compare with each competitor. A site that could not be read is **not measured**, never a loss.
- **Partners to contact** (`?section=partners`): businesses, associations, newsletters and shows the check-up found, with the email, phone or LinkedIn their own page publishes, and the shows and channels you could appear on. The same partners are on **Leads → Partners**.
- **New groups of customers to try** (`?section=niches`): a few niches next to yours, each citing its source. The **plan gate** withholds the ones it disagrees with.

## How people see you

- **Can people find you?** (`?section=searchAi`): **Your site score** and its parts; **Can AI tools read your site**; **What AI answers say when buyers ask** (whether an AI answer cites you and which competitors it cites); **Where you show up in search results**; and, once you connect Google Search Console, **Google searches (Search Console)**: clicks and appearances in the last 28 days against the 28 before, your **Top searches**, searches **Close to the first page** and **Pages losing clicks**. Without Search Console it says **Not measured** and links to Integrations. The page also has three cards that read your search data and say **Not measured** with the reason when there is none: **Search ranking movement** (how your pages moved for the searches that reached them: up, down, unchanged, new, dropped out), **Search content gaps** (searches that bring people to you where the content falls short: no page matches, in demand but ranking low, or shown often but rarely clicked) and **Visibility in answers** (whether your brand is cited or mentioned when questions about your field are asked; only questions that do not name you count towards the share, and an answer PULSE could not read is counted as not read, never as absent). **Check answer visibility** asks you for what the business does, the region, topics, other names for the brand and competitors, then runs the check. These three cards are built in the app; a server that does not serve them shows "This is not available on this server yet".
- **What people are talking about** (`?section=market`): what the market research measured and every trending post it saved, with its picture only when one loads. A heat score is labelled as the model's estimate. **Competitor and market watch** lists pages PULSE reads, politely and only where allowed, to tell you what changed (kinds: Competitor, Market, Your own). You add a page with its address and a name and can **Check now**. **What changed** counts pages changed, unchanged and seen for the first time, shows text added or removed, flags a pricing-related change without showing amounts, and offers campaign ideas as proposals only. A page it could not read is listed as not read, never as unchanged. This card is built in the app; a server that does not serve it shows "This is not available on this server yet".
- **How your business comes across** (`?section=brand`): **Who buys from you** and **What you sell**, each marked with where it came from: your own answers, your site, your leads, or the analysis.
- **Ready for Google Discover** (`?section=discover`): which of Google's Discover requirements your live page meets (HTTPS, mobile layout, large image previews, a share image of at least 1200 px, article markup, a publication date). Discover traffic itself is only in Search Console.

## Ideas for what to post

**Ideas for what to post** (`?section=ideas`): first the topics your customers
look for that your site does not cover (content gaps), then the **content
ideas**: for one kind of customer, one problem and one angle, post ideas and the findings behind them. Ideas that did not pass PULSE's
checks are listed as held back, with the reason. How they are made:
**Content ideas**.

From the content gaps, PULSE may **propose a campaign**; it waits on
**Campaigns**.

## Results

- **Results** (`?section=results`): your measured figures for the period and their impact. See **Results and reports**. The page also holds **Where your leads came from**, **Source to revenue** and **Attribution models side by side** (see **Attribution**), **Experiments**, **What has worked in your posts** and **Ad budget and spend** (below).
- **Your last check-up** (`?section=checkup`): when it ran, how it went, and every stage with what it did or why it did not, plus your other check-ups. **See how this was done** (`/site-audit/log`) has the full log.

## Old addresses

Addresses of pages that were merged into Brand Analysis still open here or on
Leads; they are listed on **Old names and addresses**.

## Experiments, what has worked, and ad spend

These three cards are on the **Results** page. They are built in the app; a server
that does not serve them shows "This is not available on this server yet".

- **Experiments** are tests of subject lines, post copy, formats, landing pages and send times. A test is written down before it runs (a hypothesis and a success measure: replies, clicks or conversions), nothing is decided early, and nothing is applied until a person approves it. A test shows its status (Draft, Running, Concluded, Stopped) and, per version, how many were sent and tracked. A verdict is one of: a winner, keep the current version, no difference worth acting on, **not enough data yet**, not valid, or **not measured** when no send could be tracked. Winners wait under "winners waiting for your decision"; approving makes the version the default for the next piece, and nothing is sent, posted or spent. A **History** lists every entry, and says so if it was changed after it was written.
- **What has worked in your posts** ranks observations from your own measured posts, each marked **Strong** or **Suggestive** with the median difference and how many pieces have it and lack it, plus a test that would confirm it. They are observations, not proof. It says how many published pieces have a measured result, and when none has: "Not measured yet".
- **Ad budget and spend**: nothing is spent without a cap for the account and the channel and a spend autonomy level that allows it (Suggest: PULSE only proposes; Approve: each change waits for a person; Auto: approved changes are applied within the caps). Caps are per day, month or flight (campaign dates); only an administrator sets or removes one. With no cap set, nothing can be spent. The card shows pacing against each cap (under, on track or over), pause and scale proposals with their status (waiting for a decision, approved, applied, rejected, failed), and **Stop all spending**, a stop switch with a reason, which holds every proposal until it is released. See **Autonomy, kill switch and weekly owner report**.

## Google reviews

**Google reviews** (`?section=reviews`) shows the reviews of your connected
Google Business Profile (see **Google Business Profile**), then **What your
reviews say** (average rating over the rated reviews only, tone, trend and
themes that count reviews and never name reviewers; a figure with nothing behind
it says **Not measured**) and **Review requests**. A review request is proposed
after a customer's good outcome (a won deal, a completed job, a delivered order
or a resolved case), never depends on a rating, offers nothing for a review, and
waits for your approval.
