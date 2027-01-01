---
type: Guide
title: "Website editor"
description: "Describe a change to your own website in plain words. PULSE proposes it as a diff; nothing leaves PULSE until an administrator approves it, and then PULSE opens a pull request on your website repository. PULSE never merges."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/user-guide/website-editor/"
---

# Website editor

The **Website editor** changes your own website from a sentence. You describe the change, PULSE
proposes it as a diff, and an administrator approves it in PULSE. Only then does PULSE open a **pull
request** on your website repository. **PULSE never merges it** and never writes to your main branch.

Open it from the **Website repository** card under **Settings › Integrations**.

## Before you start

- Connect your website repository first (see **Website repository** in the administrator guide). Without it the page says **No website repository is connected yet** and offers **Open Integrations**.
- Your PULSE needs its text model. Without it the page says **The website editor is not available on this PULSE.**

## Propose a change

1. Under **What should change?**, write the change. For example: *change the opening hours on the About page to 9 to 5*. Keep it under 2000 characters.
2. Choose **Propose change**. PULSE reads your site and writes a proposal. This can take a minute.
3. Read **The change, line by line**. Each file shows whether it is new, changed or deleted, and how many lines were added and removed.

A proposal can be wrong. Read every changed line before you approve.

## Approve or reject

Only an administrator can approve or reject.

- **Approve and open pull request** pushes a new branch and opens a pull request. The proposal then shows **Pull request opened** and **Open the pull request**.
- **Reject** closes it. Nothing is pushed.

If the proposal changed since you opened it, PULSE asks you to read the new difference first.

## What PULSE does not do

- It does not build your site or run any code from your repository. The diff is made from the files it reads.
- It does not check the change for you: your repository's own checks run on the pull request.
- It never merges, and never pushes to the base branch.

## When a proposal is not sent

The proposal shows why, and **Nothing was pushed.** Common reasons:

- a file changed in your repository after the proposal: propose it again;
- sending is switched off on this PULSE;
- the safety checks need a person's approval first;
- GitHub refused the stored token: check the connection in **Integrations**;
- the repository is too large for the website editor.

If the branch was pushed but the pull request could not be opened, approve again to retry.
There is also a daily limit on proposals, and a short wait between two proposals.
