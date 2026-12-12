---
type: Security
title: "Incident response and vulnerability disclosure"
description: "How Runink handles a reported vulnerability from report to advisory, how severity is handled, which versions are supported, what to do if you suspect an incident on your own machine, and what is still open."
tags: [river, admin, security, incident-response]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Security and Trust"
x-runink-order: 16
resource: "https://docs.runink.org/river/admin-guide/incident-response/"
---

# Incident response and vulnerability disclosure

This page describes two things: what the Runink River project does when someone reports a vulnerability, and what an operator can do on a machine they suspect is compromised. It describes a process that one maintainer runs today, not a staffed security team, and it has not been exercised on a real report: no advisory has been published yet.

**Where to send a report.** The channels, what to include and the response targets are on one page only: [Report a vulnerability](reporting-vulnerabilities.md). They are not repeated here. Never use a public issue, discussion or pull request.

## What the project does with a report

| Step | What happens |
|---|---|
| 1. Acknowledge | The maintainer on duty acknowledges the report and opens a private advisory draft. All further discussion stays in that draft or in encrypted mail, never in a public issue, commit message or chat. |
| 2. Triage | The problem is reproduced on the latest release and on the main development branch. It is decided whether it is in Runink River's own code or packaging, or in an upstream project; an upstream-only issue is reported upstream and the fixed version is tracked. The finding is scored with CVSS v4.0 (v3.1 if the numbering authority requires it) and the affected versions and components are recorded. |
| 3. Fix in private | The fix is developed in the advisory's private workspace with a regression check that fails without it. Policy asks for review by a maintainer who did not write it; see the gap below. |
| 4. Coordinate | The disclosure date is agreed with the reporter, upstream projects are told beforehand where they are affected, and the embargo is as short as the fix allows and never longer than 90 days. |
| 5. Release | The fix is merged, a release is built and signed ([Release signing](release-signing.md)), and the advisory is published with the affected and fixed versions, any workaround and the reporter's credit. The release notes list the fix under Security. |
| 6. Follow up | If the class of bug could recur, a check that finds it is added (a lint or a test), and anything the process got wrong is recorded in the advisory. |

Reporters are credited under the name they choose unless they ask not to be.

## Severity handling

Severity sets how fast a fix is aimed for. The targets (acknowledge, assess, then fix by severity) are the table in [Report a vulnerability](reporting-vulnerabilities.md); they are targets, not guarantees. If a fix cannot land in time, the reporter is told why and a new date is agreed with them.

## Supported versions

Only what exists is supported: the latest Runink River release and the main development branch, where fixes land first. An older release is not supported; reinstall or upgrade. **No signed release exists yet**, so today that statement covers the development branch and the images built from it. The project intends to support more than the latest release once a stable release cadence exists; no date is given.

## Release-signing key: what the documents say

The facts live in [Release signing](release-signing.md); this section only states what is already written about change.

- One dedicated release-signing key signs release checksums, release tags and packages. Its fingerprint is pinned in the download script and in the project's key file, and the private key is kept offline, never in continuous integration.
- Identify the key by fingerprint, never by a user ID.
- The written practice is: keep a revocation certificate stored separately, rotate the signing subkey on a schedule, and announce any rotation in the release notes.

**Not written down yet:** a step-by-step rotation or compromise procedure, how a revocation would be announced to machines that already trust the key, and who may authorise it. These are open items below. Until they exist, do not assume a fixed procedure.

## If you suspect an incident on your own machine

This is operator guidance, not a Runink service. Commands are explained in [Runbooks](runbooks.md).

1. **Do not wipe anything yet.** Evidence is on the machine.
2. **Check the doctor's audit log.** `sudo river-doctor verify` shows whether its sealed record is intact. A break is itself a finding.
3. **Stop automatic repairs while you investigate.** `sudo river-doctor disable "incident"`, so the doctor changes nothing under you; re-enable it when done.
4. **Keep a known state.** Take a boot environment before changing anything: `sudo river-be create incident-before` (it clones the running one). Use it to compare later.
5. **Look at the firewall record.** `sudo dmesg | grep 'runink-fw'` shows recent drops. The firewall already denies inbound traffic by default; do not flush it.
6. **Rotate secrets that may be exposed.** The disk passphrase can be changed with `sudo zfs change-key zriver`; the new one replaces the old at once, so record it before you reboot ([ZFS and encryption](zfs-encryption.md)).
7. **Recover** by rolling back to an earlier boot environment or reinstalling, and report what you found: a vulnerability in Runink River goes through [Report a vulnerability](reporting-vulnerabilities.md).

Runink River does not ship forensic tools, central log shipping or a managed detection service. A `river support-bundle` command to gather diagnostics is planned and not available ([Runbooks](runbooks.md)).

## Known gaps in this process

- **One maintainer** handles every report until a second joins, so the independent review in step 3 cannot happen yet.
- **No independent security review** has been done.
- **No advisory has been published**, so the process has never run end to end.
- **The reporting address is monitored by one person** until there are two.

## Open items for the owner

These are decisions or facts this page does not invent:

1. **The support SLA** (response times for customers, hours, channels beyond the vulnerability targets) is owner-defined and is not written here.
2. **The contact channel for non-security support** is to be named by the owner.
3. **A written key rotation and compromise procedure**, including who authorises it and how machines learn of a revocation.
4. **Confirm that the published key location serves the key** before a release is announced.
5. **A second maintainer and a second reader** for the reporting mailbox, so that review and cover exist.
6. **The supported-versions policy** once releases exist (how many back).

## Related pages

- [Report a vulnerability](reporting-vulnerabilities.md), [Release signing](release-signing.md), [Verify a release](verify-a-release.md), [Runbooks](runbooks.md), [Compliance mapping](compliance-mapping.md).
