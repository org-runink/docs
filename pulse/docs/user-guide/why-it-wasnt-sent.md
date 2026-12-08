---
type: Guide
title: "Why it wasn't sent"
description: "How the Why it wasn't sent page works: it lists outward acts PULSE considered that have not gone out, such as a held post or an unsent email, with the reason in plain words."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/why-it-wasnt-sent/"
---

# Why it wasn't sent

One page that answers "I expected that to go out. Why didn't it?" It lists the
outward acts PULSE considered that have **not gone out**: posts and scheduled
posts, replies and direct messages, automatic replies, emails and messages,
meeting emails, partner replies, first responses, AI calls and the questions
PULSE asks you. Each row says in plain words what happened, what would change
it, and links to the record and to **What was checked**.

**Status:** built. Open it from **Settings › Account › My rules**, beside
**What PULSE did and why**.

## What you see

- **State chips**: Waiting, Held, Withheld, Failed and, if you ask, Went out. The default view is **Not sent**: everything that has not gone out.
- **Reason chips with counts**, for example "Held by your rules (12)" or "Waiting for you (4)". Tap one to list only those acts.
- **Period** and **Channel** filters. The period is the last 7, 30 (the default) or 90 days.
- A row shows the kind of act, the channel, the time, the state and the reason. Under the reason, **What would change this** tells you what to do, if anything. **Open the record** goes to the post, the reply, the partner pitch or the lead. **What was checked** opens the record of the check against your rules.

## The reasons

| Reason | What it means |
| --- | --- |
| Waiting for you | It is waiting for you to approve it. |
| Waiting for its time | It is approved or scheduled and waits for its time. |
| Waiting for hours | It waits for working hours or the calling window. |
| Needs a photo or video | The platform requires media it does not have. |
| Sending now | It is being sent now. |
| No result recorded | PULSE did not record how it ended. |
| Held by your rules | Your rules held it for a person to confirm. |
| Blocked by your rules | Your rules blocked it. |
| Switched off by the administrator | Publishing is switched off on the server. |
| Channel switched off | This channel is switched off by your administrator. |
| Not allowed here | Your account is not allowed to use this channel on this server. |
| Channel turned off by you | You turned the channel off. |
| Not connected | The account, token or mailbox is not connected. |
| No way to send yet | PULSE cannot send to this channel yet. |
| Sender details missing | Your sender name, postal address or unsubscribe link is missing. |
| Automation off | The automation is switched off or its settings are incomplete. |
| Automation paused | A safety limit or a pause stopped the automation. |
| Daily limit reached | The daily limit was reached. |
| Unsubscribed | The person unsubscribed or is on your do-not-contact list. |
| Not answered by PULSE | The recipient is not one PULSE answers on its own. |
| Messages not allowed | You have not allowed messages from PULSE. |
| Quiet hours | It was your quiet hours. |
| Reply window closed | The platform's reply window is closed. |
| Failed the output check | The text did not pass PULSE's own output check. |
| Call check not met | A check before the call was not met. |
| Rejected by you | You rejected or declined it. |
| Missed its time | Its time passed before it was approved. |
| Approval lapsed | The approval lapsed before it went out. |
| Send failed | The send failed. |
| Other reason | PULSE did not record a more specific reason. |

"What would change this" is information only. **PULSE never changes a switch, a
rule or an allowlist for you.** When the answer is "ask your administrator", the
administrator decides.

## What is not listed

- **Acts blocked before PULSE recorded them.** If a loop never started because a switch was off, or a call was refused on the screen before your rules were asked, nothing was written down, so nothing can be listed. The page says so.
- Anything older than 90 days.
- A very busy account shows the newest acts of each kind (up to 1,000 per kind).

When PULSE could not read one kind of record, the page says "Not measured" and
names it. It never counts it as zero.

## Privacy

The list is yours alone: it shows your own account's acts. Reading it needs only
read access, so every signed-in role from viewer up can open it. It reads what
PULSE already keeps and writes nothing.
