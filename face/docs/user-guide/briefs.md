---
type: Guide
title: "Briefs"
description: "Briefs asks your questions for you: on a schedule, when your data changes, or when a relevant public event happens. Each persona can hold briefs, and FACE tells the people you choose what needs a decision."
tags: [face, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/user-guide/briefs/"
---

# Briefs

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Briefs** asks your questions for you, on a schedule, and tells the right people what
needs a decision. Each persona can hold briefs, and you can schedule any question of
your own. Open it with **Briefs**, under **Fetch** in the rail (`/active_schedules`).

A brief is an ordinary run of FACE, asked at a set time, when your data changes, or when
a relevant public event happens. Its answer, options and decisions land on **Ask**,
**Options**, **Why** and **Actionable Twins** like any other run.

## Briefs by persona

The top of the page, **Briefs by persona**, lists one row per persona of this instance:
the product's five (**Field operations manager**, **CFO**, **CRO**, **CMO** and **CEO**)
and any your instance added. Each row shows the question its brief asks and the persona's
plays, and holds every brief that persona has, each as its own card (or **No brief yet.**).
Your own persona, set under **Settings › Account**, is listed first and marked **Yours**.

- **Add brief** opens **Add a brief for {persona}**. Choose the persona's own question (**Its own question, every Monday at 07:00 by email.**) or **Write your own**, which opens the brief editor with that persona and question filled in. A persona can hold several briefs; one that is already added shows **Added · next run {next}** (or **PAUSED**) and cannot be chosen twice.
- **Edit** opens the persona editor, the same one as **Settings › Personas**: **Name**, **The question their brief asks**, **Reads first** (**Owed** or **At risk**) and **Line order**. **Save for everyone**, **Delete for everyone** and **Put back the product's words** apply to the whole instance. **Add persona** adds a new one.
- **Ask FACE as {name}** opens the assistant for that persona, with its question first.

If the instance's personas cannot be read, the page says so and lists the product's five
in the product's own words.

## Suggested for you

**Suggested for you** lists briefs FACE proposes from your own recent questions. Only you
see them. Each shows the words it came from (**From your question on {date}**). **Save as
brief** turns one into a brief on the cadence and persona you pick (Daily, Weekly or
Monthly; its first run is at 07:00), recorded as suggested by FACE. **Dismiss** removes it
for you. With no recent activity the section says **Ask FACE a few questions and we'll
suggest briefs from them.**

## Your briefs

Every brief that is not listed under a persona has a card below. A persona's briefs use
the same card:

- **ACTIVE** or **PAUSED**, **EVENT** for a brief that runs when something happens, and who it is for (**For: {name}**);
- what it reads, for example **Reads: all connections**;
- **FREQUENCY**, **NEXT RUN** and **LAST RUN**. A brief that has not run yet says **Never run**, not a success or a failure;
- how it notifies (**Notify: {channels} · {condition}**, or **Notify: off**), and under **LAST NOTICE** what its last notice did: **Sent**, **Not needed**, **Not sent** (with the reason), **Partly sent** or **Waiting for the run to finish**.

The switch (**Turn brief on or off**) pauses or resumes a brief. **Edit brief** opens it
in the editor. **Delete brief** asks **Delete brief?** first. The filter button
(**Filter Tasks**) shows **All**, **Active only** or **Paused only**; a filter nothing
matches says **No briefs match this filter.** The page header counts **{n} OF {total}
TASKS RUNNING**. **CREATE NEW SCHEDULE** opens a blank editor.

With no brief at all, the page says **No briefs yet** and offers **Create brief**. A list
that could not be read shows the error, not an empty page.

## Create or edit a brief

The editor is titled **New brief** or **Edit brief**: **A question FACE asks on its own,
for one person, and who hears the answer.**

1. **Who it's for.** Pick the persona, or **Generalist view**. Their question fills in below.
2. **What to ask.** Type the question in plain words, or pick one under **Start from a common question**. The question is also the brief's name.
3. **Where to look.** Tick the connections each run reads. With all ticked, it reads every connection, including ones added later. A brief that reads nothing cannot be saved.
4. **Who hears about it.** Pick **Call** or **Email** (no channel is preselected on a new brief), and when to **Tell them**: **After every run**, **When it drafts a Twins decision**, **When a decision needs approval**, or **When $ at stake reaches a threshold** with a **Minimum $ at stake**. Only decisions that state a dollar figure count toward the threshold. When a run finishes, FACE tells the numbers in **Settings › Integrations › Channels** what needs a decision: the new decisions, the top ones with the money at stake and the deadline when stated, and a link to Actionable Twins.
5. **When.** **At a set time** runs **Every day**, **Every week** or **Every month**, at the time of day you save it. **When data changes** and **When a relevant public event happens** run on events (see below). Times are on this device's clock.
6. **Save brief.** **Next run** shows when it will run first. **Cost** reads **Not estimated**: FACE does not forecast what a brief that has never run will use. **Brief saved.** confirms it; **Could not save the brief. Nothing was changed.** means nothing was stored.

### Email

Email goes out from your own mailbox to its own address; FACE has no shared sender. The
**EMAIL FOR BRIEFS** panel on **Settings › Integrations › Channels** shows the mailbox connected for the instance
(**Connected: {address} ({provider})**) and how many emails were sent in the last 24
hours. Connect one there with **Connect Gmail**, **Connect Microsoft 365** (where sign-in is set
up on the instance) or an SMTP mailbox (**SMTP host**, **Port**, **Username**,
**Password**, **From address**, then **Test and connect**: FACE logs in to test it, sends
nothing, and keeps the mailbox only if that works). Tokens and passwords are sealed on the
instance and never shown. With no mailbox connected, the editor says **Email is off: no mailbox is connected.**

### When data changes

A brief set to **When data changes** runs when a connection's **data listener** sees the
changes you ask for. The run is the same full run as a timed one.

- **Listen to**: a PostgreSQL connection with the change-event ledger installed, or a Kafka connection. No other source type has a data listener.
- **Run after this many events**: how many matching events start a run.
- **Wait for more events (seconds)**: after the first matching event, wait this long so a burst of changes becomes one run.
- **At most one run every (minutes)**: the cooldown between runs.
- **Only tables or topics starting with** and **Only this change** narrow what counts.

Saving turns the connection's listener on, on the managed runner. It reads the source's
own change stream with the connection's login and installs nothing; its events and
listening time are metered to your account. **NEXT RUN** reads **On the next matching
event**. A brief never runs while its previous run is still going, and events that arrive
while it is paused are not counted. Pausing or deleting the last active event brief on a
connection turns its listener off.

On an event brief's card, **LAST TRIGGER** says when it last fired, how many events fired
it, the first of them, how many of their rows were read back, and the run's outcome. When
the run's analysis finishes, **RULE RESULTS FROM THESE CHANGES** lists each rule the
changed rows bear on, with its verdict. **Not fired yet — waiting for events** means no
run has started.

### When a relevant public event happens

A brief set to **When a relevant public event happens** is fired by news and regulatory
notices rather than by your own data. The managed runner polls GDELT news and the US
Federal Register for the **Topics** you pick, and keeps an event only when it names terms
from your own data. Set the **Relevance threshold (0-100)**, plus the same **Wait for more
events** and **At most one run every** settings as above.

When an event fires the brief, the run's pages say **Triggered by: {headline}**, with the
event's publisher, licence and time, **Open the source**, **Terms of use**, what it
matched in your data (**Matched in your data**, **Relevance {score}**), and the **Inferred
questions** the run asked (**Written by the model** or **Built from templates**), with
their **Answers** once the analysis is done. The brief's card reads **No relevant public
event has fired this brief yet.** until one has.

An org admin of the instance also sees **Check public events now** on the page. It polls
the sources immediately and lists **Public events relevant to your data**, or the closest
misses when nothing reaches the threshold, and **Run brief from this event** starts a
brief from one of them.

### Data listeners

When any connection's listener is on, **DATA LISTENERS** lists it: **LISTENING**,
**STARTING**, **DEGRADED**, **NOT LISTENING** with the reason, or **OFF**; the events and
bytes it read; and the account its usage is metered to. **Not reported by the runner yet**
means the runner has said nothing yet; the page does not guess a state. The page reads the
listeners again every 15 seconds while it is open.

## When a brief actually runs

A due brief runs a real fetch only when the server has `SCHEDULE_EXECUTE_FETCH=true`.
Otherwise it is recorded as skipped, not as a success, and no notice is sent.

## RPCs behind this page

- `SchedulesService.ListSchedules`, `CreateSchedule`, `UpdateSchedule`, `SetScheduleActive`, `DeleteSchedule`.
- `SchedulesService.ListPersonas`, `SavePersona`, `DeletePersona`, for the personas.
- `SchedulesService.ListBriefSuggestions` and `DismissBriefSuggestion`, for **Suggested for you**.
- `SchedulesService.ListPublicEventTopics`, for the public-event topics.

See the **API reference**.
