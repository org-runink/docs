---
type: Guide
title: "Services and the s6 init system"
description: "How Runink River boots and runs services with s6, s6-rc and s6-linux-init: list, start and stop services, read a service directory, change what starts at boot and add your own."
tags: [river, admin, services]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 4
resource: "https://docs.runink.org/river/docs/admin-guide/services-s6/"
---

# Services and the s6 init system

Runink River does not use systemd: no `.service` units and no `systemctl`, and the ISO boots with no systemd-linked package. It starts and supervises every background service with **s6**, a small set of programs from skarnet.org. **s6-linux-init** is the first process (PID 1) and starts the supervision tree, **s6-supervise** restarts any long-running service that dies, and **s6-rc** brings services up and down in dependency order. This page explains the boot sequence and shows the commands that replace `systemctl`.

## The pieces

| Program | Job |
|---|---|
| `s6-linux-init` | PID 1: sets up the system, starts supervision, handles shutdown |
| `s6-svscan`, `s6-supervise` | supervise long-running services; the scan directory is `/run/service` |
| `s6-rc` | starts and stops services in dependency order from a database compiled ahead of time (`/etc/s6/rc/compiled`) |
| `s6` (the s6 front end) | manages the set of enabled services and compiles the database |

## How the system comes up

1. GRUB loads `linux-runink` and the initramfs from the EFI partition; the initramfs imports the ZFS pool, asks for its passphrase and mounts the boot environment.
2. s6-linux-init becomes PID 1 and starts the supervision tree.
3. s6-rc brings up the default bundle in dependency order. The firewall service `runink-fw` loads before NetworkManager and sshd, `zfs-mount` mounts the pool's other datasets such as `/home` before the login screen, and `river-perms` re-asserts the modes of secret files.
4. `/etc/s6/rc.local` runs last, in init context (sysctl settings and zram swap).

## See what is running

```bash
s6-rc -a list                                            # every service that is up now
s6-rc-db -c /etc/s6/rc/compiled contents default         # what the boot database starts
sudo s6 set status                                       # the enabled/disabled working set
s6-svstat /run/service/NetworkManager-srv                # state of one supervised service
```

A **longrun** is a supervised daemon and has a directory in `/run/service`. A **oneshot** (such as `runink-fw` or `river-perms`) runs once and exits, so it has no process to show; `s6-rc -a list` lists it while it is in the up state. Services you will meet include `runink-fw` (the [firewall](firewall.md)), `zfs-mount`, `river-perms`, `NetworkManager-srv`, `sshd-srv` (port 22 stays closed until you open it), `greetd` (the login screen), `bluetoothd-srv`, `cupsd-srv` (printing), `chrony-srv` (time) and `rc-local`.

## Start and stop a service now

```bash
sudo s6-rc -d change greetd      # bring a service and everything that depends on it down
sudo s6-rc -u change greetd      # bring it and everything it depends on up again
```

Both follow the dependency graph: stopping `runink-fw` also stops `NetworkManager-srv` and `sshd-srv`, which depend on it. A change made this way lasts until the next boot.

## How a service is defined

A service is a directory, not a unit file. Runink River's own services live in `/etc/s6/sv/` and `/etc/s6/adminsv/`. The firewall oneshot, for example:

```text
/etc/s6/sv/runink-fw/
├── type                     "oneshot"
├── up                       runs `/usr/local/bin/runink-fw apply`, then exits 0
└── dependencies.d/
    └── modules              an empty file: start after the `modules` service
```

- **`type`** is `oneshot` (runs to completion) or `longrun` (a supervised daemon).
- A oneshot has an **`up`** script; a longrun has a **`run`** script that `exec`s the daemon in the foreground.
- **`dependencies.d/`** holds one empty file per service that must be up first. NetworkManager and sshd each have a `runink-fw` entry, which is how the network waits for its firewall.

Two rules the image's own services follow, and yours should too: never fail the boot over something recoverable (`runink-fw` and `zfs-mount` report a failure and exit 0 so the machine stays reachable for repair), and start long-running jobs that are not part of the desktop session from `/etc/s6/rc.local`, so the login manager never reaps them at logout.

## Change what starts at boot

The `s6` front end compiles the boot database from the service stores:

```bash
sudo s6 set enable <service>      # or: sudo s6 set disable <service>
sudo s6 set commit                # compile the set
```

s6 refuses to commit a set in which an enabled service depends on a disabled one; enable with `--pull-dependencies` to include the dependencies. After a change, `s6-rc-db -c /etc/s6/rc/compiled contents default` shows what the next boot starts.

> **Keep `runink-fw`, `zfs-mount` and `river-perms` enabled.** Without `zfs-mount`, `/home` stays unmounted and no desktop session can start; without `runink-fw` the machine boots with no firewall.

## Add a service of your own

1. Create `/etc/s6/sv/<name>/` with a `type` file, a `run` (longrun) or `up` (oneshot) script, and a `dependencies.d/` entry for each service it needs, such as `NetworkManager-srv` for anything that needs the network.
2. Enable it with `sudo s6 set enable <name>` and commit, as above.
3. Start it now with `sudo s6-rc -u change <name>`.

A longrun's `run` script should send errors to the log and replace itself with the daemon:

```sh
#!/bin/sh
exec 2>&1
exec /usr/local/bin/my-daemon --foreground
```

## Software that expects systemd

A package that ships only a systemd unit needs an s6 service definition like the one above. Tools that require a running systemd (`systemctl`, `systemd --user`, `journalctl`) do not work.

## The desktop on s6

The desktop session runs through **elogind** (the session and seat service that logins and the compositor use) and **dbus**. PipeWire, its PulseAudio-compatible server and WirePlumber run as per-user s6 services. A small `plymouth-quit` oneshot ends the boot splash before the login screen starts.

## Logs

There is no systemd journal. s6 sends a service's output to its catch-all logger, the kernel log is read with `sudo dmesg` (the firewall logs dropped packets there), and some tools write their own file, for example `river-perms` logs corrections to `/var/log/river-perms.log` (root only).
