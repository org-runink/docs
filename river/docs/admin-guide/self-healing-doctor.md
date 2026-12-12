---
type: Guide
title: "The self-healing doctor"
description: "What river-doctor watches on a Runink River machine, the fixed list of repairs it may make, its kill switch and its tamper-evident audit log."
tags: [river, admin, doctor, self-healing]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 8
resource: "https://docs.runink.org/river/admin-guide/self-healing-doctor/"
---

# The self-healing doctor

`river-doctor` is the machine's own doctor. It watches the machine, works out what is wrong with fixed rules, repairs it with actions from a short fixed list, checks that the repair held, and writes down everything it did. The one thing it will not do without asking a person is suppress files.

> **Status, 2026-12-11.** The doctor is part of the image's package list and runs as an s6 service (see [Services with s6](services-s6.md)), but no signed Runink River release exists yet, so nothing here is in a published release. This page describes the program as it is in the current source tree. It has been tested with automated scenarios. We have not yet watched it look after a real machine over weeks, and its exchange with Runink's cluster tooling has not been observed live.

## What it watches

It observes the machine's services, its ZFS pools, the network, certificates, the clock, the kernel log, memory and disk, the cluster daemon where the machine is part of a cluster, and whether the on-device model service still completes requests, not only answers health checks.

It also keeps a picture of what is normal for this machine. It learns a baseline from measurements and notices when something changes regime.

## How it decides

- **Rules first.** Rules read the kind of problem, the subject and measured facts. They never read text from logs, so a hostile log line cannot steer a repair.
- **The model only picks among options.** When a problem is ambiguous, the on-device model may choose among the options the rules offered, in strict JSON. It cannot invent an action or a command.
- **The fixed list.** The doctor repairs only with actions written in its code: restarting a service, restarting the cluster daemon, running the [janitor](janitor.md), setting up the network again, reconciling the ingress rules, rotating a machine identity, and a few others. Four destructive actions are named so a finding can point at them but are never run and have no command line: destroying a pool, repartitioning a disk, wiping a disk and updating firmware. Anything else is refused.

## What keeps it safe

| Safeguard | What it does |
|---|---|
| Verify after acting | After a repair it looks again. A repair that did not hold is rolled back or escalated to a person. |
| Rate limit and circuit breaker | A problem that keeps coming back is not being fixed. After the hourly maximum the breaker opens and a person is told. |
| Quorum guard | On a cluster, it never takes down a member if the cluster would lose its majority. If it cannot tell, the answer is no. |
| Kill switch | One file turns it off, and it survives a reboot. Anything other than a clearly absent file counts as off. |
| Sealed audit log | Every observation, decision and action is appended to a log in which each record is encrypted and bound to its place in a hash chain, so removing or editing a record is detectable. |
| Suppression needs a person | Suppressing files is the only action a person validates: the exact list is read back, bound to its hash, with an expiry. The files go to a sealed quarantine, not to deletion. |

## Commands

```bash
sudo river-doctor status       # ask the running doctor how it is
sudo river-doctor explain      # why it did what it did
sudo river-doctor disable "reason"   # the kill switch: stop all repairs
sudo river-doctor enable             # turn repairs back on
sudo river-doctor verify       # check the sealed audit chain
```

The doctor keeps its state in `/var/lib/river-doctor`. The kill switch is a file named `disabled` in that folder. While it exists, the doctor makes no repair.

## Limits

- It heals only inside its fixed list. A problem that needs something else reaches a person.
- Deleting or overwriting your own files is never an automatic repair.
- It does not use the network itself: it reaches the model and the cluster daemon through local sockets.

## Related pages

- [The janitor](janitor.md) is the housekeeping program the doctor can run.
- [Services with s6](services-s6.md) explains how the service is supervised.
- [Design principles](../developer-guide/design-principles.md) lists the rules the image follows.
