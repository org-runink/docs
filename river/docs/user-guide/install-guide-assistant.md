---
type: Guide
title: "The offline install guide assistant"
description: "What the guide assistant on the Runink River live medium does: grounded answers with citations, the steps it may and may not run, the switches that turn it off, and what happens when the guide model cannot start."
tags: [river, user, assistant]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Using Runink River"
x-runink-order: 8
resource: "https://docs.runink.org/river/user-guide/install-guide-assistant/"
---

# The offline install guide assistant

The install guide assistant is a helper that runs on the Runink River live medium (the USB stick you start the installer from) and works with no network. It walks you through the install steps, answers questions about them from the install guide itself, and never touches your disks. Its program is called `river-guide`, and it relies on a language model, called the guide model here, that runs on your own machine with `llama-server`. The same model service stays on the installed machine and serves the desktop's assistant.

> No signed Runink River release exists yet, so nothing here is available in a published release. This page describes the assistant as it is in the current source tree. How fast the guide model answers on a computer with no GPU has not been measured on real hardware.

## Answers come from the guide, or not at all

The assistant does not answer from general knowledge. Each question goes through four stages:

1. **Retrieval.** A keyword index (BM25, a classic word-matching ranking method) over the guide picks the four most relevant sections. It needs no model, so it works on any machine.
2. **Model answer.** The guide model sees only those excerpts. It is told to answer from them, to cite them, and otherwise to reply exactly `NOT IN GUIDE`.
3. **Validation.** `river-guide` checks the answer instead of trusting the model. Every command in the answer must appear verbatim in a retrieved excerpt; one invented command and the whole answer is withheld and replaced by the excerpts. At least 70 percent of the answer's content words must come from the excerpts or the question. Citations to sections that were not retrieved are dropped.
4. **Fallback.** With no guide model running, the answer is simply the matching guide sections, quoted.

The model's output is text for you to read. Nothing executes it.

## What it can run

The guide is a list of steps, and each step has a kind:

| Kind | What the assistant does |
|---|---|
| `info` | Shows the text. You mark it done. |
| `check` | Runs a read-only command after you approve it. |
| `action` | Runs a non-destructive command after you approve it. |
| `destructive` | Never runs it. It shows the command so you can run it yourself on another console. |

Commands run as an argument list, never through a shell.

## When the guide model cannot start

The guide model runs as a background service, offline and at low priority, in a network namespace of its own that cannot reach the network. Before every start it checks the model file's size and SHA-256 against the image's model lock and refuses a file that differs. If it cannot start, for example because the machine is short of memory, the assistant switches to the fallback in stage 4 and the install itself is unaffected.

Which model answers depends on the machine and on what is installed:

| Model | Package | Used when |
|---|---|---|
| Qwen3-1.7B (Q8_0 GGUF), the fast model | `river-guide-model`, on every image | 16 GB of RAM installed or more (the kernel reports about 14 GiB) |
| A large general model (a mixture-of-experts GGUF of about 31 GB) | `river-model-general`, a separate package that the standard image does not carry | about 48 GB of RAM or more, when the package is installed |
| None: the fallback above | | below 16 GB, or with the switches below |

The same package also carries the guard, embedding, reranker, screenshot-reading and speech models, all Apache-2.0 or MIT licensed. Every model is fetched at build time from Runink's own weights store by its pinned revision and checksum; nothing is downloaded from another site, and nothing is downloaded on your computer. A machine set up to use a [shared inference server](install.md#using-a-shared-inference-server) starts no model of its own.

You can force that behaviour from the kernel command line (the options you can edit at the boot menu):

| Switch | Effect |
|---|---|
| `river.guide=0` | The guide is not started. |
| `river.guide.model=0` | Fallback answers only, even on a machine that could run the model. |
| `river.guide.remote=1` | Offers the optional remote channel described below at start-up. |

## Optional: follow an install remotely

With your consent at the console, the assistant can mirror the install to one GitHub issue so someone elsewhere can follow along and ask questions. It signs in with GitHub's device flow, polls over outbound HTTPS and opens no listening port. It is off unless you turn it on, and only the console can approve it. The command-line switches `river.guide.issue`, `river.guide.client_id` and `river.guide.proxy` choose the issue, the GitHub App identifier and an HTTPS proxy.

## Related pages

- [Install Runink River](install.md) covers the installer the assistant narrates.
- [Troubleshooting](troubleshooting.md) lists installer messages and what to do about them.
