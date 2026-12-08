---
type: Guide
title: "Knowledge probe"
description: "Administrator page for the knowledge probe, a command that asks the model PULSE uses a fixed set of questions from PULSE's own domains, reads no customer data, and records what the model does and does not know."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/docs/admin-guide/knowledge-probe/"
---

# Knowledge probe

The **knowledge probe** is a command an administrator (or Runink's TIDDE platform)
runs on demand. It asks the model plane PULSE already uses a fixed set of
questions from PULSE's own work and reports, per domain, which questions the
model answers consistently, which it half knows and which it does not know.

**It only reports.** Nothing is promoted, no routing changes and no request is
refused because of a probe result. Using the result to gate anything waits for
a measurement on the production-size model, taken by the owner.

## What it measures

Each question is asked once at a low temperature and then several times at a
higher one. Answers that mean the same thing (each entails the other, judged by
the shared claim-check service) form one group. A question whose answers fall
into one group is **known**; one whose answers scatter is **unknown**; the band
around the fitted threshold is **partial**. The threshold is fitted per domain
from that domain's own questions.

The domains are the ones PULSE's agents work in, and nothing is pooled across
them:

| Domain | Agents | Questions on |
| --- | --- | --- |
| analyst | market analyst | Site audit, search and AI visibility, market analysis |
| copywriter | copywriter, content creator | Social and email copy craft, platform rules |
| outreach | sales, partnership and voice agents | Cold email and call etiquette, deliverability, consent and opt-out |
| market | research, strategy and marketing agents | Competitors, channels, attribution, funnel metrics |

There are 40 questions per domain, 160 in all: enough for the per-domain
threshold (it needs at least 20 answered questions) with room for failures.
Every question has a one-sentence reference answer and a source, which is a file
of this repository or a named public rule. The reference is used to score
whether the model's low-temperature answer was correct, which the comparison
needs.

## It reads no customer data

The questions are data files shipped inside the program. They are written from
PULSE's own code, skills and documentation or from published rules, never from a
customer's leads, messages, calls or any account. The program reads no database
and no account file while probing, and tests refuse any e-mail address,
telephone number or URL in the question files. The probe's output holds ids,
labels and numbers only: no question text and no model answer.

## Running it

A run is a deliberate act: inference time on the shared plane is used by every
app, and a full run is about 160 questions times 11 model calls. It is a
command, never a scheduled job, and no remote call can start it.

```
INFERENCE_REMOTE_URL=<model plane base URL> \
CLAIMCHECK_URL=<claim-check service base URL> \
CLAIMCHECK_CALLER_KEY_FILE=<this caller's key file> \
pulse probe --out <directory outside any repository> --label "<what is being tested>"
```

| Option | Meaning |
| --- | --- |
| `--out` | Required. Where the files are written. Refused inside a git work tree; files are never overwritten |
| `--domains` | Only these domains |
| `--limit` | Only the first N questions per domain (below 20, no threshold can be fitted and the domain reads not measured) |
| `--samples` | Samples per question (default 10) |
| `--fake` | A scripted generator and checker, no network: proves the pipeline only, writes no labels and can never be compared |

The claim-check service needs a caller key issued to this caller. Without
`CLAIMCHECK_URL` and a key the command stops and says so.

## Verified and unverified references

Each question's reference answer is the ground truth its correctness is scored
against. A reference taken from this repository's own code, skills or
documentation counts as ground truth. A reference taken from a public rule
(a law, a standard, a platform's published guidance) counts only once it has
been checked against the official text: it then carries the date it was checked
and the official address. Until then it is marked **unverified**.

Of the 160 questions, 31 are verified against official texts (the FTC's
CAN-SPAM guide, Canada's anti-spam Act, 47 CFR 64.1200, RFC 7489, Google's
sender and Search documentation, web.dev, W3C, the FTC's substantiation
statement and disclosures guide, and others), 92 come from this repository, and
37 remain unverified. Unverified questions are still asked and still listed in
the report with their count, but they are reported apart: the headline accuracy
uses verified and repository-sourced questions only, and a comparison never
uses an unverified one. If too few ground-truth questions remain in a domain,
that domain reads **not measured** for the comparison, never zero.

## Probing a training pool

```
pulse probe --pool train/<set>.jsonl --pool-meta meta/<set>.train.jsonl --out <directory outside any repository>
```

The second mode probes a training pool itself, so that training can leave out
what the model already knows. Each line of the pool file is a training item
(`{"messages": [...]}`); the meta file is line-aligned with it and gives each
item's id and domain. The prompt asked is the item's last user turn, the
question id is the item's meta id, and items with images are skipped and
counted. A minimal pool is also accepted: one `{"id": "...", "prompt": "..."}`
per line (add `"domain"`, or pass `--domain`). The output is `report.json`,
`summary.txt` and one `labels.jsonl` (`runink.knowprobe.labels/1`) whose ids
are the meta ids, which is what the training run reads.

The pool is training data, never customer data: it is a file you name, the
command reads no account, appfs or database record, and it refuses a path
inside any such store. A pool with a duplicate id, a malformed line (the error
names the line), a missing id, prompt or domain, or a meta file that is not
line-aligned is refused. An empty pool reads **not measured** and writes no
labels. A pool run has no references, so it reports labels only, writes no
accuracy and can never be compared. `--fake` proves the pipeline and writes no
labels.

## Outputs

| File | Content |
| --- | --- |
| `report.json` | Schema `runink.pulse.probe.report/1`: per domain the counts, unknown share and threshold; per question the label, entropy and whether the answer matched its reference |
| `summary.txt` | The same, as a table |
| `labels.<domain>.jsonl` | Schema `runink.knowprobe.labels/1`: id, domain, label and entropy, one line per labelled question. The analyst and copywriter files are the ones meant for the matching training data |

A domain that could not run (no answer, too few questions, no spread between
answers) reads **not measured** with the reason. It never shows zero.

## Comparing two runs

```
pulse probe --compare before.json after.json [--json]
```

For each domain the comparison asks the shared knowprobe gate whether the
candidate beats the baseline: the unknown share must not grow, accuracy on the
questions that were unknown must rise, and accuracy on those that were known
must not fall. Both reports must be live runs on the same question set. The
command prints the verdict and exits successfully whatever it says; the
promotion decision, and the call to this command, belong to TIDDE.
