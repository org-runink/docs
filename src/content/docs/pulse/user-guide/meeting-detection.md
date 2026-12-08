---
type: Guide
title: "Meeting detection"
description: "PULSE can notice that a lead may have booked a meeting and ask you to confirm it. It is off until you switch on Meeting detection in Settings › Account › Weekly reviews. It never moves a lead by itself."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/meeting-detection/"
---

# Meeting detection

PULSE can notice that a lead may have booked a meeting and **ask you to
confirm it**. It is off until you switch on **Meeting detection** in Settings › Account › **Weekly reviews**.
It never moves a lead by itself.

**What it looks for.** Only structured signals in replies to outreach you sent
from your own mailbox, read the same way replies are tracked:

- a calendar invitation or an acceptance from the lead's own address. When a reply shows nothing in its text, PULSE asks your Gmail mailbox for that one reply's calendar part (at most 64 KiB, read-only, read for the moment and not kept). A part that is too large to read whole is treated as unable to judge: nothing is proposed from it. Other mailbox types give no calendar part for now;
- a link to a known booking service (Calendly, Cal.com, SavvyCal, HubSpot Meetings, Google Calendar and Outlook booking pages) in the reply. The link is read as text and never opened;
- a notification from a known calendar service.

**What it keeps.** A code (invitation received, invitation accepted, booking
link sent by the lead), the lead, a fixed source name and the start time when an
invitation names one. It does not keep the reply text, anyone's address or the
invitation itself.

**What you do.** A "Meeting detected" card appears on the plan page: *We think a
meeting is booked*. You choose **Confirm** (the lead moves to meeting booked, as
your own change, and its outreach sequence stops sending steps), **Not a
meeting**, or **Ignore**. Confirmed meetings are counted per channel and
campaign in Attribution.

**Honest limits.** Only calendar invitations and known links are detected.
Nothing detected is not the same as no meeting: a time agreed in plain words, by
phone or by a link PULSE does not know is not seen. If you have not switched
detection on, meetings per channel show as not measured, never as zero.
