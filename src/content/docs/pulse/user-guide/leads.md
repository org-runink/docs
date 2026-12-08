---
type: Guide
title: "Leads"
description: "Leads is everyone outside your business in one page: people who could buy from you and public tenders on one board, plus Inbound, Inbox, Pipeline, Contacts and Partners."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/leads/"
---

# Leads

**Leads** (`/leads`) is everyone outside your business in one page: everyone
who could buy from you (the people PULSE found and the
**public tenders** that need what you sell) on one board, and, on the
**Partners** canvas beside them, the partners, creators and shows you work
with. A switch at the top moves between six canvases:

| Canvas | What it is |
| --- | --- |
| **Leads** | The board, described below. |
| **Inbound** | People who came to you, scored for fit and intent. See **Inbound**. |
| **Inbox** | What PULSE has read and what it did about it. See **Inbox**. |
| **Pipeline** | Your stages, each deal, what is due and who needs a touch this week. See **Pipeline**. |
| **Contacts** | Possible duplicates and the companies contacts are grouped under. See **Contacts**. |
| **Partners** | Partners, creators and shows, and the vendors that pitched you. See **Partners**. |

On the Leads canvas, from top to bottom: the HubSpot import (when HubSpot is
connected), **Who you're looking for**, **To do today**, the counts, the
replies to your emails, the filter row, and the board. **Add lead** and **Find**
are the two buttons at the corner.

## The board

One board, five lanes: **New**, **Talking**, **Proposal**, **Won**, **Lost**.
People and public tenders share them:

| Lane | A person | A public tender |
| --- | --- | --- |
| **New** | found, not contacted yet | found by PULSE |
| **Talking** | contacted | interested, or preparing a response |
| **Proposal** | qualified: the offer is being made | response submitted |
| **Won** / **Lost** | the deal's outcome | the buyer's answer |

**Move** on a card sets its lane. A move that means nothing for that kind of
card is refused, with the reason, and nothing changes: a tender is won or lost
only after you submitted a response (move it to **Proposal** first); a tender
you are not answering goes away with **Not for us**.

Each person is a card; tap it to open it. An open card shows the lead's
details, its next step, its **History** (the emails and AI calls to it) and its
action row:

- **Draft** (the outreach menu) writes a message for this lead: a **Cold email**, a **Cold-call script** or a **LinkedIn DM**. PULSE never sends a draft by itself.
- **Outreach sequence** opens the lead's sequence. See **Outreach sequences**.
- **Timeline** opens the lead's timeline (see **Contact timeline**).
- **Send** (on an email draft) sends it from your own mailbox. See **Email from your own mailbox**.
- **Call** (shown when the lead has a phone number) places an **AI call**, where your administrator has allowed them.
- **Move** changes the lane.
- **Add deal value** / **Edit deal value** records what the deal is worth.
- **Automate** opens the lead's own automation.

A tender's card is described under **Public tenders**.

## Filters

The filter row shows **All**, **People**, **Public tenders** or **Freelance &
contracts**. While tenders are shown, it also narrows them by country and by
type of work (what you sell that the tender matched), and opens **Tender
settings**.

## Where leads come from

| Source | How |
| --- | --- |
| Your check-ups | A check-up finds leads for your niche and puts them in **New**, with the contact their page publishes and where they were found. |
| **Find → People who could buy from you** | Finds businesses that publish a way to reach them and writes a first email, a call script and a LinkedIn message for each. It asks for a niche, a region, who buys from you, and competitors to leave out, filled in from your last check-up. 10 leads a run by default, up to 25. |
| **Find → Public tenders: look now** | Reads every tender source now. See **Public tenders**. |
| **Add lead** | By hand. A lead needs at least a name, an email or a company. On a phone with no signal, it is saved and marked **Queued** until you are back online. |
| Your website's contact form | Each enquiry becomes a lead in **New**. See **Website form**. |
| HubSpot | **Sync from HubSpot** imports your contacts. The bar says when it last synced and how many it read, or why it failed. |

PULSE shows HubSpot's own lifecycle stage on a lead as it is, and does not
score HubSpot leads itself. The board lane is PULSE's own.

## To do today

**To do today** lists what is due, soonest first, five at a time (the rest
under **more below**):

- for each lead that is due, one next step in plain words, such as "send a follow-up email" or "place an AI call to book a meeting", with **Do it** and **Skip** (moves it to tomorrow). A lead with no email or phone says so. A line can carry the reason, for example that PULSE's daily check says the lead **may go quiet**;
- the public tenders you are working on (not yet submitted) that close within 14 days;
- what Autopilot needs from you, for example an account it stopped posting to and why.

Leads who **replied** to an email you sent are listed in their own strip, with
the first words of the reply. Your weekly check-in is now the **Weekly review**
on **Your plan** (see **The 90-day plan**).

## Deal value and won revenue

Moving a lead to **Won** asks what the deal was worth: an amount and a
three-letter currency code (such as `EUR`). A lead cannot be marked won
without a value. You can also give any open lead a value.

The counts above the board show **Won this month** (per currency, never added
across currencies), then, for **New**, **Talking** and **Proposal**, the open
value of the people in that lane and how many tenders are in it, and **Tenders
closing within 14 days**. Leads with no value are counted as "not valued",
never as 0; before PULSE first looked for tenders their counts say **tenders
not counted yet**, never 0. Deal values stay in PULSE; HubSpot receives
contacts only.

## Email from your own mailbox

Connect your mailbox under **Settings → Integrations → Email** (Gmail,
Microsoft 365 or SMTP). Then **Send** on an email draft sends the newest draft
to the lead from your address, records it in the lead's history, and moves a
lead in **New** to **Talking**. Send asks you to confirm first. It is not
offered, and the sheet says why, when:

- you are a viewer (sending needs an editor or admin);
- your administrator switched email sending off;
- no mailbox is connected, or it needs attention;
- you reached the daily limit.

With Gmail or Microsoft 365, PULSE notices who replied and lists them in the
replies strip. With SMTP it cannot read replies, and the page says so.

## Inbound

**Inbound** lists the people who came to you: from your **website form**, your
**website chat**, **HubSpot**, **Google Analytics conversions** (counted for the
whole site, since Google does not name people) and **replies to your emails**.
Each lead is scored for **fit** (does it match who buys from you) and **intent**
(what they did), out of 100, and **every point has its reason**. When there is
no buyer profile yet, or no data for a score, the lead says **Fit not
measured** or **Intent not measured**, never a zero.

You move a lead through **New**, **Qualified (MQL)**, **Sales-accepted (SQL)**,
**Won** or **Lost**, or **Disqualify** it with a reason (a competitor or an
unusable address is disqualified for you). The **qualification bars** (the
scores a lead needs to be Qualified) are reasoned for your business; until they
are, leads stay new. Only your decisions are stored. Under the list are the
**Response time** card and the first-response settings (see **First response to
enquiries**), **Landing forms and submissions**, and **How lead scores are
learned**.

**Landing forms and submissions** shows each form's consent wording and what
every submission recorded: the source it came from and the consent given. A
direct, untagged visit says its source is not known; no source is guessed.

**How lead scores are learned** shows a score learned from the leads that did
and did not convert, tested on leads it had not seen, with the traits that
moved each score. When the test is not reliable, leads are shown as **not
rated**; with too little data it says there is no score model yet.

**Status:** Landing forms and the lead score model read from services that some
servers do not provide yet. On such a server they say **This is not available
on this server yet**.

## Pipeline

**Pipeline** shows **Stages** (the defaults until you save your own, and a
reminder after a number of days without a follow-up), **Deals**, what is **Due
now**, **Next steps**, **Trials** and **Who needs a touch this week**. Nothing
on it sends, calls or posts: every outward action waits for your approval.

- A deal shows how long it has been in its stage and its last follow-up (**No follow-up recorded** when there is none). **Move to stage** changes its stage; moving a deal to lost requires a reason (**No budget**, **No response**, **Chose someone else**, **Not a fit**, **Bad timing**, **No longer needed**, or **Other** with a note). **Stage history** lists the changes. A deal with no value says **Not valued**.
- **Add next step** gives a deal a task with a due date; each next step can be marked **Done**, rescheduled or dismissed.
- **Trials** shows how many trials started, paid, did not pay and are still open, with the conversion call for each (**Plan the call**, **Record the call**, **Extend**, **Close the trial** as paid, declined or no response). The **paid share** says **not measured yet** until at least 5 trials have closed.
- **Who needs a touch this week** is the weekly list: each person with the reason and its points, and a suggested action (record how the trial ended, plan the conversion call, reply to them, do the next step, follow up, review the deal). It says whether it is the list the weekly pass stored or was built just now. People on a do-not-contact list, or with no consent on record, are shown under **Held back**: they are not touch targets. If consent was not checked for the people listed, the list says so and nothing goes out until it is. Whatever a touch leads to waits for your approval.

**Status:** the Pipeline is built in the app, but it reads from services that
some servers do not provide yet. On such a server it says **Not available on
this server yet, or the server cannot be reached right now** and offers no
action.

## Contacts

**Contacts** holds **Possible duplicates** and **Companies**. **Look for
duplicates** proposes records that may be one person: **Strong** (same email or
phone) or **Likely** (same name at the same organisation); values many
contacts share are ignored as evidence. **Link as one person** links two
records without changing either, so **Undo the link** is exact; **Not the same
person** rejects the proposal. Nothing is merged unless you approve it, and
**Who did what** shows each proposal, approval, rejection and undo, by PULSE
rules or by a person. **Companies** groups contacts by the domain of their
business email, else by company name; **Change company** moves a contact and
**Back to automatic** undoes that.

The same status note applies: on a server that does not serve it, Contacts
says **Not available on this server yet**.

## Contact timeline

**Timeline** (on a lead's card and on a contact) shows every email, reply,
call, meeting, stage change and note in one ordered view, as facts: no message
text, only the notes people wrote. You can filter by kind, **Add a note** (and
delete your own), and **Show older**. If a source could not be read, the
timeline names it ("Their events are missing from this view; they are not
absent from the account"), and a duration nobody measured says **Duration not
measured**. It reads from a service that some servers do not provide yet.

## Public tenders

Public tenders and requests for proposals that need what you sell (a council
website, an app, videos for a campaign) are cards on the Leads board. PULSE
reads official open tender data every day and matches it on what your
check-up found you sell. **You decide, and you submit**: PULSE reads and
drafts, and never submits anything.

### Where PULSE looks

| Source | Needs |
| --- | --- |
| EU tenders (TED) | Nothing |
| UK Find a Tender · UK Contracts Finder | Nothing |
| Brazil public purchases (PNCP) | Nothing |
| CanadaBuys | Nothing |
| Requests for proposals on the web | Nothing |
| US federal (SAM.gov) | Your own SAM.gov public API key, pasted on the **SAM.gov** card in **Settings → Integrations** |

With **Public tenders** shown, the filter row says when PULSE last looked, and
**Where PULSE looked** says, for each source, what the last look got: notices
read, **nothing new**, **could not be read** (with the reason), or **not
connected** (with what to do). These are four different answers, never an
empty list.

PULSE looks once a day. **Find → Public tenders: look now** looks straight
away. If your administrator switched the daily look off, the page says so and
looking now still works.

### A tender's card

Each tender's card shows a **Public tender** chip (**Request for proposals**
for a private buyer), the title, the buyer and country, the closing date with
how many days are left (**No deadline stated** when the notice gives none),
the source, and what it matched. While you work on it, it also says
**Interested** or **Preparing**. Open, it shows the value (**Value not
stated** when the notice gives none), the words and codes it matched on,
**Open the notice**, and its actions:

- **Prepare response** writes a response draft (**Draft again** to redo it).
- **Move** moves the card between lanes; in **Talking** it also marks it as interested or as preparing a response.
- **Not for us** sets it aside, with your reason.
- **Automate** opens its own automation.

### The response draft

**Draft response (not sent)** lays out: **Why you**, **What the notice asks**,
what is **Answered**, what is **Not covered: add it yourself**, **Documents to
prepare**, **Before you send**, the deadline and how to submit. **Copy draft**
copies it as plain text. Check it, complete it, send it yourself, then move the
card to **Proposal**. A draft PULSE's checks or reviewer refused says **Not
drafted** and why.

### Tender settings

**Tender settings** sets the countries PULSE looks in (two-letter codes; empty
means all), notices too close to their deadline to bother with, reminders
before a deadline, the value range and its currency, public and private
buyers, whether new matches show in the bell, and whether PULSE drafts a
response for the best new matches by itself (this uses model time).

## Partners

The **Partners** canvas lists the partners your latest check-up found, with how
to reach them and where they were found, then the partners, creators and shows
you follow. **Add a partner** adds one by hand. Each partner has **Partnership
message**, which drafts messages for you to copy and send yourself (PULSE does
not send these), and its own automation. **Stop following** removes a partner;
a later check-up that finds them again does not add them back.

The canvas also lists **Vendors who answered our offer**: vendors who pitched
you and the stage each one has reached (**Pitched**, **Answered**,
**Interested**, **Call proposed**, **Partner or client agreed**, **Declined**).
PULSE only proposes; moving a record to **Partner or client agreed** is your
decision. See **Answer vendor pitches**.

## Freelance & contracts

**Freelance & contracts** is a category of the Leads board, beside People
and Public tenders: everything that can bring money is in one place. Under
**All** its items sit in New with the rest, each card badged with its
category; in each lane the cards that state money come first. **Save as
lead** on an item makes it your own lead in New, valued from its published
total (a tender's estimated value) when it states one, else "not valued"; it
then moves New → Talking (Contacted) → Proposal (Qualified) → Won or Lost
like any lead and counts in the pipeline strip. An item you have not saved is
read when you open Leads and never stored.

The category lists contracts that match your expertise: the
skills buyers post contracts for, such as "data engineering", "AI
governance" or "Kubernetes". PULSE takes them from the check-up you opened in
this session:

- what your site says you sell, and the skills its own words name;
- what you named in Tune;
- when those give little or the check-up could not read what you sell, the skills your site's own product, service and pricing pages name.

The check-up's niche is never a term on its own; it only adds weight to a
term that shares a word with it. Each term shows where it came from and its
weight. **Edit in Tune** opens Tune, where **Your expertise** replaces the
inferred terms with yours (leave it empty to let PULSE infer them).

Under the category, a header shows those terms (**Edit in Tune**) and a
filter chooses the segment:

- **Public**: calls for tenders from public buyers, read from [TED](https://ted.europa.eu/en/legal-notice) (EU, IT, data and R&D codes together with your terms), [Contracts Finder](https://www.contractsfinder.service.gov.uk/apidocumentation/home) (UK) and [PNCP](https://pncp.gov.br/api/consulta/swagger-ui/index.html) (Brazil).
- **Private**: companies hiring contractors. PULSE reads the public job boards of the companies the check-up found (its leads, partners and competitors) on [Greenhouse](https://developers.greenhouse.io/job-board.html), [Lever](https://github.com/lever/postings-api) and [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api), then the job boards [Jobicy](https://jobicy.com/jobs-rss-feed) and [Himalayas](https://himalayas.app/api), which rank below. Each item says **Direct** or **Via agency**: via agency when the company's name says it is a staffing or recruiting firm, or the posting says it is written for a client.
- **All**: both, with the same role from two sources listed once. The filter also offers **Direct** and **Via agency** on their own.

Each item shows its buyer or company, its segment, its contract type and
duration, the value or rate as published (or "not published"), its closing
date, its relevance score and the terms it matched, and a link to its source.
The score adds each matched term's weight, twice when the term is in the
title, plus 0.5 for a tender filed under an IT, data or R&D code. Items that
match no term or score under 1 are not listed; the header says how many, and
how many permanent roles and duplicates were left out. Nothing is stored: the
list is read when you open Leads.

If PULSE knows no expertise yet, the header says why and asks you to name it
in Tune or run the check-up again. If a segment has nothing, it lists the
terms searched, each source checked with what it returned, and the next step.
The sources PULSE checked and does not read (for example SAM.gov, which needs
a key, and Hacker News, whose terms forbid automated reading) are listed with
the reason.

## Calls

**Call** on a lead opens the AI call. It is refused, with every reason listed,
unless your administrator has turned AI calls on and the lead gave consent;
see **AI calls to leads**. A lead can also be put on
the do-not-call list from its AI call sheet.

> **Warning:** Cold calling and cold email are regulated where you and your leads are:
> consent, calling hours, do-not-call lists, and unsubscribe rules. Check the
> rules that apply to you before you contact real people.
