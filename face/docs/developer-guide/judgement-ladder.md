---
type: Guide
title: "The judgement ladder"
description: "The shared library that judges a claim against its evidence and returns concur, dissent or unable-to-judge with a reason code; the plan gate runs it over every step a planner proposes."
tags: [face, developer, architecture]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "Architecture"
x-runink-order: 2
resource: "https://docs.runink.org/face/developer-guide/judgement-ladder/"
---

# The judgement ladder

## What it is

The judgement ladder takes a claim, the evidence behind it and the submitter's own stance, and
returns one of three verdicts — **concur**, **dissent** or **unable-to-judge** — with a stable
reason code, a sentence a person can read, and a *basis* saying whether a model was involved.
It is one shared library that every Runink application runs in its own process; it decides only,
and persists and delivers nothing.

A second entry point, the **plan gate**, runs the same ladder over every step a planner proposes,
before a person sees the plan.

## When you would use it, and when you would not

You would use it wherever an agent proposes something and you want the proposal checked against
the evidence that was actually gathered — plan steps, proposed actions, findings submitted from
outside. You would turn it *off* only when you accept unchecked agent output, for example in a
throwaway environment; the switch exists to turn the gate off, which is why it defaults to on.

It is not a safety filter, not a content guard and not a fact-checker against the world. It only
weighs the evidence it was handed against the claim it was handed.

## The three verdicts

| Verdict | Meaning |
|---|---|
| `concur` | The evidence supports the submitter's own verdict. |
| `dissent` | The evidence contradicts it. The reason names what. |
| `unable-to-judge` | The evidence is absent, unreadable, or does not bear on the claim. The reason names which. |

`unable-to-judge` is first-class and **never renders as concurrence**. A submission the submitter
itself called inconclusive, which the ladder also cannot settle, is unable-to-judge — not an
agreement.

A fourth value, `out-of-scope`, exists in the console's vocabulary but the ladder never reaches
it: it is a statement about a platform's remit, not about evidence.

## The rungs, in order — and what decides each

Every gate runs before any model call, and the first gate that fires ends the judgement with
basis `deterministic`.

1. **Structural completeness.** Subject, claim, id or stance missing → `Submission-incomplete`.
2. **Stance vocabulary.** A submitted stance the ladder cannot interpret →
   `submitted-stance-not-recognised`.
3. **Evidence exists.** No evidence at all → `no-evidence`. This is the rule the whole thing
   turns on: absent evidence is never agreement, however plausible the claim.
4. **At least one item readable.** All items are references with no readable content and no
   measurement → `evidence-unreadable`.
5. **Right subject.** Every readable item names some other subject →
   `evidence-about-another-subject`. Items that declare *no* subject are kept — an undeclared
   subject is an omission, not a mismatch.
6. **Not circular.** The only evidence restates the claim → `evidence-restates-the-claim`.
7. **Not stale.** Every *dated* item predates the staleness horizon →
   `evidence-predates-the-staleness-horizon`. Undated items are kept. Default horizon: **90
   days** (`StaleHorizonDefault`, overridable per call via `StaleHorizon`; zero means the
   default).
8. **Quantitative claims are arithmetic.** If the claim carries a `Measure`, it is settled here
   or not at all and **never** reaches a model. Four outcomes: no observation of the claimed
   metric → `evidence-carries-no-measurement-of-the-claimed-metric`; an observation whose own
   numerator/denominator do not reproduce its reported value → **dissent**
   (`evidence-is-internally-inconsistent`); two observations of the same metric disagreeing →
   `evidence-disagrees-with-itself`; otherwise the comparison evaluates to concur or dissent.
   Related codes: `evidence-has-a-zero-denominator`, `claim-operator-not-recognised`.
9. **The residual — the only rung a model sees.** A qualitative claim with readable, on-subject,
   fresh, non-circular evidence. With no model configured (`Support` is nil) the answer is
   `no-inference-endpoint-configured`, never a guess. The model is asked exactly one question —
   does this evidence support this claim — and is **never** told the submitter's stance or who
   submitted it; the mapping from "supported" to concur/dissent happens afterwards, in code.
   Model failures: `model-unavailable` (the only retryable reason), `model-response-unparseable`,
   and `blocked-by-guard` when the guard tier withheld the call. A guard block is a **block, not
   an outage**: never retried, never revised, held for a person.

An optional **self-consistency** wrapper (opt-in, set in code, not by environment) asks the model
N times and accepts supported/contradicted only when at least `Agreement × N` samples agree
(default 2/3); disagreement, missing or failed samples resolve to unable-to-judge. It needs a
sampling temperature to be set on the model supporter; the unchanged default is greedy.

## The plan gate

The plan gate judges each proposed step, in order, never dropping one. The submitter's stance is
fixed at *asserted* — the planner proposed the step, so it asserts the step serves what was
asked. The claim judged is the step itself, never the planner's own rationale: a proposer's
argument is not evidence for the proposal.

- **concur** → the step stands.
- **dissent** → marked. What happens next is the host's policy (withheld, removed from the
  answer, or shown marked and never auto-applied); the gate itself never hides it. With a revise
  hook, a dissented step goes back **once** and the revision is re-judged. A second dissent
  stands — there is no third round.
- **unable-to-judge** → marked, never agreement.
- **blocked-by-guard** → never revised, never retried.

Verdicts a planner's model writes about its own steps are stripped before anything reads the
plan.

Steps past the per-plan cap are **not** judged: they come back as unable-to-judge with
`judgement-budget-exhausted`, basis deterministic — kept, never silently accepted. The detail
sentence reads:

```
this plan judges at most <n> proposed steps on the shared inference plane, and this was step
<i>; it was not assessed, which is not agreement
```

## Turning it on and off

Each application has its own switch, read by the shared helper `EnabledFromEnv`. **Default on**:
only an explicit `off`, `false`, `0`, `no` or `disabled` (any case, surrounding whitespace
trimmed) turns the gate off. Any other value, including nonsense, leaves it on.

Switch names confirmed in the source:

| Variable | Component |
|---|---|
| `FACE_RALPH_JUDGEMENT` | FACE's agent loop plan gate |
| `FACE_FAST_JUDGEMENT` | FACE's local fast-path judge in front of the model |
| `FORGE_JUDGEMENT` | the FORGE planner's gate |
| `TIDDE_FIXER_JUDGEMENT` | the fixer agent's gate |
| `TIDDE_SELFHEAL_JUDGEMENT` | the doctor/self-heal agent's gate |

The library documents the pattern as `<APP>_JUDGEMENT`. Switch names for other applications are
NOT DOCUMENTED - needs an owner decision (the library names `PULSE_JUDGEMENT` only as an example
in a comment; no reader of that variable was found in the source).

Cost ceilings and revision rounds are per-host. FACE's are `FACE_RALPH_JUDGE_MAX_ACTIONS`
(default 3, accepted range 1–20) and `FACE_RALPH_JUDGE_REVISIONS` (default 1, accepted range
0–3). The staleness horizon and the model supplier are set in code, not by environment.

## What it stores, and where

**Nothing.** The library persists nothing and delivers nothing; the caller keeps the judgements
it reaches in its own store and shows them on its own surfaces. The rule is explicit: a platform
never writes verdicts into another platform's store.

Where a verdict ends up — and whether that store is encrypted — is therefore a property of the
calling application, not of the ladder. The ladder itself dials nothing except the one model
question, through the calling application's own model client.

The wire shape verdicts travel in between applications is the shared judgement wire type; the
reason-code strings are stable and keyed on by the receiving console, so a renamed code counts as
a new code for all history.

## Failure modes you will actually hit

- **"Everything says unable-to-judge."** Usually one of: no model configured for this
  application (`no-inference-endpoint-configured`), or the evidence list was empty
  (`no-evidence`). Neither is a bug; both mean nothing was established.
- **"The judge disagrees with a number that is obviously right."** A quantitative claim never
  falls back to the model. If the evidence carries no matching measurement you get
  `evidence-carries-no-measurement-of-the-claimed-metric`, not an opinion.
- **"It judged only the first three actions."** The per-answer cap. The rest come back as
  `judgement-budget-exhausted`.
- **`blocked-by-guard`.** Do not retry. Only `model-unavailable` is retryable; retrying a block
  is explicitly wrong.
- **A verdict with no reason** is an unparseable model reply, not a verdict.
- **A revised step that still dissents** stands as a dissent. There is no third round by design.

## What it does NOT do

- It does **not** store, deliver or publish verdicts.
- It does **not** tell the model the submitter's stance or identity, and it cannot: the interface
  has no field for them.
- It does **not** send quantitative claims to a model, and does **not** fall back to a model when
  a measurement is missing.
- It does **not** default to agreement when it has no model, no evidence, or a failed model call.
- It does **not** decide `out-of-scope`.
- It does **not** hide a dissent — marking it is the gate's job, suppressing it is the host's
  choice.
- It does **not** retry a guard block, and it does **not** revise more than once per step.
- It does **not** reach outside the process: standard library plus internal inference packages,
  no network of its own.

<!--
Sources (file:line), all read on 2026-12-13:
- inference/judgement/doc.go:1-49 (what it is; one ladder, every platform; the plan gate;
  persists nothing; EnabledFromEnv "<APP>_JUDGEMENT" default on)
- inference/judgement/judgement.go:14-68 (three outcomes, unable-to-judge first-class,
  deterministic-first, what the model is and is not asked), :71-86 (verdict spellings, out-of-scope
  is the console's), :88-137 (every reason code, grouped), :145-178 (Judgement fields incl. Basis),
  :196-197 + StaleHorizonDefault (90 days), :200-227 (Config; nil Support is a declared state;
  Supporter signature carries no stance), :229-239 (horizon default), :241-252 (JudgeAll never drops
  one), :250-355 (GATE 1..GATE 9 in order, with their reason codes and detail texts),
  :357-365 (finishQuantitative's four outcomes), :780-789 (BlockedByGuard, Retryable == only
  model-unavailable)
- inference/judgement/plan.go:15-50 (the plan gate's rules: stance asserted, dissent marked,
  revise once, no third round, blocked never revised), :56-115 (PlanStep/PlanConfig: Ref, Claim
  must not carry rationale, Evidence, Support, StaleHorizon, MaxSteps, Revise once),
  :235-244 (EnabledFromEnv and the exact off-spellings), :246-264 (ReasonBudgetExhausted and its
  detail sentence), :266-280 (NeedsRevision)
- inference/judgement/types.go:11-60 (Finding shape, why an incomplete finding must survive
  decoding), :62-80 (Subject, Measure — why a measured claim is arithmetic)
- inference/CLAUDE.md:93 (plan gate API surface, self-consistency defaults 2/3, guard block is
  never retried, a verdict with no reason is an unparseable reply)
- tidde/grpc/operators/tidde/internal/forge/planner/judge.go:55 (FORGE_JUDGEMENT)
- tidde/rust/crates/agent-fixer/src/plan.rs:60 (TIDDE_FIXER_JUDGEMENT)
- tidde/rust/crates/agent-doctor/src/plan.rs:21 (TIDDE_SELFHEAL_JUDGEMENT)
- face/grpc/cmd/ralph_judgement.go:86-87, :150-170 (FACE's switch names, defaults and ranges)
- face/grpc/cmd/ralph_fastjudge.go:18-57 (FACE_FAST_JUDGEMENT default on; the fast judge sits at
  gate 9 and nowhere else)
Not verified: which deployments currently run with the gate on; nothing here was executed.
-->
