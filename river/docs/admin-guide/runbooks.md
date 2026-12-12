---
type: Guide
title: "Runbooks for operators"
description: "Step-by-step procedures for common Runink River problems: a service that is down, a doctor that misbehaves, a bad update, a locked disk, a firewall surprise. Each has symptom, check, action, verify and when to escalate."
tags: [river, admin, runbook, support]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 9
resource: "https://docs.runink.org/river/admin-guide/runbooks/"
---

# Runbooks for operators

Each runbook below has the same five parts: the **symptom** you see, the **check** that tells you the cause, the **action**, how to **verify** it worked, and when to **escalate**. Every command here exists in the current source tree. A command that does not exist yet is marked **planned** and must not be relied on.

> **Status, 2026-12-12.** No signed Runink River release exists yet, and none of these procedures has been run on a real machine over time. The tools behind them are tested with automated tests and in test virtual machines. Where a runbook touches a path that has only run against stand-ins, it says so.

Commands that change the system need root; they are written with `sudo`.

## Where to look first

| What | Where |
|---|---|
| What the doctor sees and did | `sudo river-doctor status`, `sudo river-doctor explain`; state in `/var/lib/river-doctor` ([The self-healing doctor](self-healing-doctor.md)) |
| Firewall drops | `sudo dmesg \| grep 'runink-fw'` ([Firewall](firewall.md)) |
| Housekeeping decisions | `/var/log/river-janitor/actions.log` ([The janitor](janitor.md)) |
| Services up or down | `s6-rc -a list`, `s6-svstat /run/service/<name>` ([Services with s6](services-s6.md)) |
| Boot environments | `sudo river-be list`, `sudo river-be status` |

**Support bundle (planned).** A `river support-bundle` command that collects these into one redacted archive is being built and is **not yet available**. Until it exists, collect the outputs above by hand and remove hostnames, addresses and credentials before you share them.

## 1. A service is down

- **Symptom:** a program or daemon does not respond; a feature is missing.
- **Check:**
  ```bash
  s6-rc -a list                              # is the service in the up set?
  s6-svstat /run/service/<name>              # for a longrun: up or down, and for how long
  sudo river-doctor explain                  # did the doctor already notice and act?
  ```
- **Action:** bring it up with its dependencies.
  ```bash
  sudo s6-rc -u change <name>
  ```
  Stopping or starting follows the dependency graph, so a service that depends on a stopped one stays down until the first is up.
- **Verify:** `s6-svstat` shows `up` with a growing time; `sudo river-doctor status` no longer lists it.
- **Escalate:** if it dies again within minutes, the doctor's circuit breaker will stop restarting it and tell you; keep the output of `river-doctor explain` and report it ([Reporting issues](../developer-guide/reporting-issues.md)).

## 2. The doctor acted wrongly, or you want it to stop

- **Symptom:** repeated repairs you did not expect, or you are doing maintenance that the doctor would undo.
- **Check:** `sudo river-doctor status` and `sudo river-doctor explain` say what it did and why.
- **Action (kill switch):**
  ```bash
  sudo river-doctor disable "maintenance on the storage pool"   # no repairs until enabled
  ```
  The switch is the file `disabled` in `/var/lib/river-doctor`. It survives a reboot. Anything other than a clearly absent file counts as off.
- **Verify:** `sudo river-doctor status` shows the doctor's state, and the file `/var/lib/river-doctor/disabled` exists. When you finish, `sudo river-doctor enable` and check status again.
- **Escalate:** if you did not turn it off and it is off, or the log looks wrong, run the audit check below and report it as a possible security problem ([Incident response](incident-response.md)).

### 2a. Check the audit log

- **Check:** `sudo river-doctor verify` walks the sealed hash chain.
- **Verify:** it reports the number of records and no break.
- **Escalate:** a broken chain means a record was removed or edited, or the file is damaged. Do not delete anything; copy `/var/lib/river-doctor` to other storage and follow [Incident response](incident-response.md).

## 3. An update broke the machine

- **Symptom:** after `pacman -Syu` the desktop or a service fails, or the machine does not start normally.
- **Check:**
  ```bash
  sudo river-be list         # A = used at next boot, R = running now, G = known good
  sudo river-be status       # pool, active and running environment, ESP space, menu state
  ```
- **Action:** return to the boot environment taken before the update.
  ```bash
  sudo river-be --dry-run rollback    # prints every command, changes nothing
  sudo river-be rollback              # newest pre-update environment that is not active
  sudo reboot
  ```
  If the machine does not start, pick the previous entry at the boot menu, or follow the manual steps in [Boot environments and rollback](boot-environments.md) from the live USB stick.
- **Verify:** after the restart `sudo river-be status` shows the running and active environment you chose. `river-be` never reads or changes disk keys.
- **Escalate:** if `river-be` says it cannot take or switch an environment (for example the EFI partition is full or not mounted), fix that first (`findmnt /boot` shows whether the EFI partition is mounted; `river-be status` shows its space), then report the message. `river-be` is tested in a virtual machine with real ZFS, not on a real machine.

## 4. A staged release upgrade is stuck or failed

`river-upgrade` stages a whole release into a new boot environment. Its `--apply` path is tested against stand-ins only, **not on a real disk**; without `--apply` it only reads and prints.

- **Symptom:** the machine reports a staged or half-finished upgrade.
- **Check:**
  ```bash
  sudo river-upgrade status                 # the record
  ```
- **Action:** stop, or undo a promotion, then clear the record.
  ```bash
  sudo river-upgrade --apply rollback
  sudo river-upgrade --apply reset          # only for a finished or damaged record
  ```
- **Verify:** `sudo river-upgrade status` shows no pending record; `sudo river-be list` shows the environment you expect as active.
- **Escalate:** always, with the `status` output, since this path has not run on real hardware.

## 5. Package signature or database errors

- **Symptom:** `pacman` refuses a package or database with a signature error.
- **Check:**
  ```bash
  pacman-key --list-keys 95C0A7B97D547413E42660DDB06FE75626F15BF3
  ```
  Compare the fingerprint with [Release signing](release-signing.md). A missing key or a different fingerprint is the finding.
- **Action:** do **not** lower `SigLevel` and do not skip the check. If the key is absent, re-import it from the published location only after comparing the fingerprint by hand ([Verify a release](verify-a-release.md)). If the repositories have not been published yet, `pacman -Syu` fails by design ([Updates](updates.md)).
- **Verify:** `sudo pacman -Syu` completes.
- **Escalate:** a signature that fails against the correct key on a package is a supply-chain finding. Report it privately ([Report a vulnerability](reporting-vulnerabilities.md)). Maintainers can check a repository directory with `river repo verify --dir DIR --key-fpr FPR`; that command is a publisher's tool.

## 6. The disk will not unlock at boot

- **Symptom:** the boot prompt rejects the passphrase.
- **Check:** you are typing the passphrase you chose, or the recovery key shown once at install: 64 lowercase hexadecimal characters, typed without the spaces ([Troubleshooting](../user-guide/troubleshooting.md)). Check the keyboard layout.
- **Action:** from the live USB stick, import the pool without mounting and try the key: `sudo zpool import -N zriver` then `sudo zfs load-key zriver`, and always `sudo zpool export zriver` before rebooting.
- **Verify:** the key loads and the machine starts.
- **Escalate:** there is **no other way in**. Without the passphrase or the recovery key the data cannot be read, and Runink cannot recover it. Do not reinstall over the disk if the data matters.

## 7. TPM unlock stopped working (opt-in feature)

TPM unlock is opt-in and not shown to work on real hardware. The passphrase or recovery key always keeps working.

- **Symptom:** the machine asks for the passphrase when it used not to.
- **Check:** `sudo river-tpm status`. Exit code 0 means sealed and current, 1 not enrolled, 2 stale (seal again), 3 no TPM.
- **Action:** type the passphrase to boot. For a stale seal, after a boot with Secure Boot in its usual state, seal again with `sudo river-tpm enroll <root>` (it asks for the passphrase and checks it with ZFS first). To stop using it: `sudo river-tpm forget` (the passphrase is untouched).
- **Verify:** `sudo river-tpm status` exits 0, or the unattended boot works.
- **Escalate:** if status keeps returning 2 without a firmware or Secure Boot change, report it.

## 8. Something is blocked, or open, that should not be

- **Symptom:** a service is unreachable from another machine, or a port is reachable you did not intend.
- **Check:**
  ```bash
  sudo runink-fw list                        # the live ruleset and its sets
  sudo dmesg | grep 'runink-fw'              # recent drops
  ```
- **Action:** open or close a port for now with `sudo runink-fw open tcp <port>` or `close`; make it permanent in `/etc/runink/fw-open` and run `sudo runink-fw apply`. Never use `runink-fw flush` to "test": it removes the firewall until the next apply.
- **Verify:** `sudo runink-fw list` shows the set you expect; test from the other machine.
- **Escalate:** a way around the default-deny rules is a security finding: [Report a vulnerability](reporting-vulnerabilities.md).

## 9. "Security Violation" at start with Secure Boot on

- **Symptom:** the firmware or GRUB refuses to start something.
- **Check and action:** follow the table in [Secure Boot](secure-boot.md): turn Secure Boot off in the firmware, start the system, run `sudo river-secureboot resign`, turn it back on. After a firmware reset that cleared the keys, put the firmware in Setup Mode and run `sudo river-secureboot enroll`.
- **Verify:** `sudo river-secureboot status` and a normal start with Secure Boot on.
- **Escalate:** if files were changed that you did not change, treat it as an incident ([Incident response](incident-response.md)).

## 10. The cluster daemon looks unhealthy (machines in a cluster)

- **Symptom:** `riverd` is not answering, or the doctor reports the cluster daemon down.
- **Check:**
  ```bash
  s6-svstat /run/service/riverd
  sudo riverd ctl '{"op":"status"}'          # one JSON line: {"ok":true,...} or {"ok":false,"error":...}
  sudo riverd version
  ```
- **Action:** restart the service as in runbook 1. The doctor never takes a member down if the cluster would lose its majority; do not do by hand what it refused to do.
- **Verify:** the `ctl` call returns `"ok":true`.
- **Escalate:** a cluster that has lost its majority is not repaired by this page. Keep the status output and report it. Cluster operation has been tested with automated tests; it has not been observed live on a fleet.

## When none of this helps

1. Collect the outputs listed in "Where to look first" and remove hostnames, addresses and credentials.
2. For a bug, follow [Reporting issues](../developer-guide/reporting-issues.md). For anything that might be a vulnerability, follow [Report a vulnerability](reporting-vulnerabilities.md) and never post it publicly.
3. Support terms, response times and channels beyond these are owner-defined and are not written on this page.

## Related pages

- [Compliance mapping](compliance-mapping.md), [Incident response and vulnerability disclosure](incident-response.md).
