---
type: Guide
title: "How Runink River is governed"
description: "Who decides what in the Runink River project: the roles, how decisions are made by lazy consensus and votes, how to become a maintainer, the neutrality rules and how conduct reports are handled."
tags: [river, developer, governance]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Contributing"
x-runink-order: 6
resource: "https://docs.runink.org/river/developer-guide/governance/"
---

# How Runink River is governed


> **The source tree of River's native components is private.** Only the ISO is downloadable, and the parts that are open source (Barn, Runi and, once published, the Runink River ISO sources) are Apache-2.0 ([Licensing](licensing.md)). A contribution to an open part follows the rules of that part's own repository. This page describes the intended project structure and is not a process you can use against that private tree today.

Runink River is stewarded by Runink, with a single maintainer at the time of writing, and has written rules for how decisions are made and how anyone can come to share in them. This page explains the roles, the decision process, the path to becoming a maintainer and the rules that keep the project neutral toward everyone who builds on it.

## Principles

- **Open participation.** Anyone may use, study, change and redistribute Runink River, and anyone may contribute whoever employs them, subject to the Code of Conduct and the sign-off rule in [Contributing](contributing.md).
- **Merit, earned in public.** Responsibility for review, merging and releases goes to people with a sustained record of good work in the project. Employer, title and commercial interest earn nothing.
- **Consensus first.** Most decisions are made by lazy consensus (explained below). Votes are a fallback.
- **Decisions are written down.** If a decision is not recorded on an issue or pull request, it has not been made. A conversation elsewhere is an input; its outcome is written up where everyone can read it, and the usual review window then applies. Only security reports and Code of Conduct reports are handled in private, and a security report ends in a public advisory when the fix ships.

## Roles

| Role | Who | Can |
|---|---|---|
| User | Anyone who runs Runink River | Use it, ask questions, report bugs. |
| Contributor | Anyone who opens an issue, reviews a change, writes documentation or code, tests on hardware or answers a question | Everything a user can, plus propose changes. Their reviews count and are welcome. |
| Maintainer | The people listed in the project's maintainers file | Review and merge pull requests, triage issues and security reports, cut and sign releases, enforce the invariants and the Code of Conduct. |
| Technical steering committee (TSC) | All maintainers while there are fewer than five; then three to seven members elected by the maintainers for one-year terms | Decide what lazy consensus could not; approve changes to invariants, licensing, trademarks and governance; add and remove maintainers. |
| Emeritus maintainer | Former maintainers | Return by the same process as any contributor. |

Once there are five or more maintainers, the TSC elects a chair from its members, and no single employer (counting related companies as one) may hold more than a third of the seats, rounded up.

## How decisions are made

Runink River uses lazy consensus: a proposal (a pull request, or an issue for a design) is accepted if no maintainer objects within its review window. Silence is assent. An objection must give a reason and, where it can, a way forward.

| Change | Needs | Window |
|---|---|---|
| Bug fix, documentation, a routine package or pin bump | One maintainer approval, not the author | None |
| New feature, new package in the image manifest, a new workflow | One approval and no maintainer objection | 3 working days |
| A change to an invariant (see [Contributing](contributing.md) and [Design principles](design-principles.md)) | TSC vote, two-thirds majority | 7 days |
| Licensing, trademark or governance change; adding or removing a maintainer | TSC vote, two-thirds majority | 7 days |
| A security fix under embargo | One maintainer approval, reviewed in private | None |

**Voting.** When consensus fails, any maintainer may call a TSC vote on the issue or pull request. Members vote +1 (yes), 0 (abstain) or -1 (no, with a reason). A vote stays open 7 days or until every member has voted, and passes by simple majority of the votes cast unless the table says otherwise, and only if at least half of the TSC voted. The call, every vote and the result stay on the issue or pull request.

**While there is one maintainer.** The "not the author" approval cannot be met, so the maintainer merges their own pull requests once the required checks pass and the review window has run, so that anyone can comment first. This is a known gap, and a second maintainer ends it.

## Becoming a maintainer

A contributor becomes a maintainer when they have a sustained record of good contributions over roughly three months (code, reviews, documentation, release or packaging work and helping users all count), an existing maintainer nominates them in a pull request describing that record and the nominee accepts, and the TSC approves by the vote above. New maintainers get merge rights first. Release-signing rights follow once they have taken part in a release, using their own OpenPGP key.

A maintainer may step down at any time and becomes emeritus. A maintainer inactive for six months may be moved to emeritus by a TSC vote after being asked. A maintainer may be removed for a serious or repeated breach of the Code of Conduct or of these rules by a TSC vote in which they do not take part. The project needs a second maintainer, so this path is open now.

## Neutrality

Any vendor, Runink included, may build products on top of Runink River outside the project, through the same documented extension points (external image profiles, payloads and the first-boot contract). No vendor holds a veto outside the TSC, and a maintainer whose employer has a direct commercial stake in a decision says so before voting.

## Code of Conduct

The project follows the Contributor Covenant 2.1. Reports go to the contact named in the Code of Conduct and are handled by maintainers not involved in the incident. While there is one maintainer, a report about that maintainer cannot be handled independently inside the project.
