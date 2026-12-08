---
type: Guide
title: "Assistant and voice"
description: "How the PULSE assistant works: it floats over every screen, is told which screen you are on, streams answers back, runs typed and spoken commands in English, Spanish, French and Portuguese, and takes voice calls."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/assistant-and-voice/"
---

# Assistant and voice

## The assistant

The assistant floats over every screen, and it is told which screen you are on.
It sends your messages to `ModelService.Complete` with the `assistant` agent and
streams the answer back.

Everything it says comes from the platform's own model. Nothing goes to an
outside AI service.

### Ask it to audit a site

One line with a verb and a web address — **Audit example.com** — starts the
whole audit: PULSE reads the site, scores it, writes the diagnosis, and fills
the pages that act on it, stage by stage. The verbs it recognizes are **audit**,
**analyse** (or **analyze**), **scan**, **review**, **inspect**, and **score**.
A line with a question mark is treated as a question instead. See
**Audit a domain**.

A web address whose host is not a domain runs the site relevance audit on its
own and opens the full report.

### Ask about your data, and let it propose actions

The assistant can read your own PULSE records to answer: your leads (by
stage) and one lead's details, your latest audit and its findings, your
metrics (when nothing has been measured yet it says so instead of giving 0),
content waiting for your approval, your campaigns, this week's actions of your 90-day plan, your inbound leads with their fit and intent, what vendors who pitched you claimed to sell (as counts), and the meetings your outreach sequences booked. While it reads, the chat shows what it is doing ("Reading your
leads…"). Each read is also listed on your activity card.

It can also propose an action: start an audit, find leads, draft outreach for
a lead, move a lead's stage, start or pause a lead's outreach sequence, draft an AI call plan for a lead (nothing is dialled until a person approves that exact plan), create a campaign draft, propose an automation as pending steps you approve in Automations, write a Studio
whitepaper or presentation outline, approve or schedule a content item. A
proposal appears as a card that says what it will do and on which page.
**Nothing runs until you tap Confirm.** Confirm is checked again on the
server: your role must still allow the action, and the card's details cannot
be changed from the app.

The assistant never sends an email, posts or calls by itself. Approving or
scheduling a content item goes through the same publishing switches as the
Campaigns board's own buttons.

Every read and every action is done with your account: the assistant cannot
do anything you could not do by tapping.

### A figure it cannot find in your data

When the assistant tells you a figure about your own results (for example
"you got 40 leads this month"), PULSE checks that figure against the data the
assistant was given for that answer: your account, the page or search it read,
what you attached and said, and what its reads returned. A sentence whose
figure is not in that data is not shown. In its place the assistant says, once,
that it cannot see that figure in the data it was given, in your language (English,
French, Spanish or Portuguese). The rest of the answer is shown as written.
Advice and general statements are never changed. This is a check against
invented figures, not a proof that every claim is right, and there is no
setting for it.

### Talk instead of typing

- **Voice input.** The microphone records what you say and turns it into text on the platform's own servers. Where a deployment has not set this up, the app says it is unavailable.
- **Spoken replies.** The assistant can read answers aloud through `ModelService.SynthesizeSpeech`, on the platform's own servers. Where a deployment has turned voice output off, the reply stays text. A custom voice does not speak live; a stock voice of the same language reads instead, and the panel says so.

Voice requires you to be signed in.

## Commands go through the assistant

The assistant is the only place you type or speak a command (there is no
separate command bar). It understands these in English, French, Spanish and
Portuguese, whatever language the app is set to. Each command and its answer
go in the conversation and in your chat history like any other message.

| Command | Examples | What happens |
| --- | --- | --- |
| Audit a site | **audit rosasbakery.com**, **audite rosasbakery.com**, **audita rosasbakery.com**, **analisa rosasbakery.com** | Starts the audit and opens Brand Analysis on it |
| Read the verdict | **read**, **read the verdict**, **lis le verdict**, **lee el veredicto**, **lê o veredito** | Writes the last audit's verdict (the first thing to fix, and what it was based on) and reads it aloud, whether or not spoken replies are on |
| Send it to a contact | **notify Ana**, **préviens Ana**, **avisa a Ana**, **envia para a Ana** | Opens the same Send / Call window Leads uses, with Ana and SMS chosen (you can change it in the window), and the verdict as the message |
| Call a contact | **call Ana**, **appelle Ana**, **llama a Ana**, **liga para a Ana** | The same window, with a call chosen |
| Open a page | **open leads**, **ouvre les campagnes**, **abre el estudio**, **abre o histórico de conversas** | Opens Brand Analysis, Leads, Tenders, Campaigns, Studio, Settings, or a Settings tab (Account, Integrations, Clients, Subscription, Chat history) |

Send and Call only reach a contact an admin configured. If no contact matches
the name, the assistant says so and lists the ones it can reach. Nothing is
sent or dialled until you check the preview and press **Send now** or
**Call now**; the assistant then says what became of it. See
**Telephony and messaging**.

A line with a question mark is always a question, never a command.

## Voice calls with the assistant

The full-screen call view (`/call`) lets you talk with the assistant. Where a deployment has not set up voice calls, the app says so.

Phone calls to leads are different. See
**AI calls to leads**.
