---
type: Guide
title: "FAQ & troubleshooting"
description: "Quick answers to the questions people ask most. Something not here? The troubleshooting page goes deeper."
tags: [river, user, overview-reference]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Overview & Reference"
x-runink-order: 30
resource: "https://docs.runink.org/river/docs/faq/"
---

# FAQ & troubleshooting

Quick answers to the questions people ask most. Something not here? The
**troubleshooting page** goes deeper.

## About Runink River

### What is Runink River?

A fun desktop, and home to the Runink puppy. You can try it straight from a USB stick and
install it from there. Under the hood it runs its own kernel (`linux-runink`), its own signed
package repository (`[runink]`), s6 instead of systemd, and an encrypted ZFS disk. See the
**overview**.

### Why always the full name, "Runink River"?

A bare "River" is already the name of a different Wayland compositor, so we always say both
words. Package and command names (`runink-*`, `river-*`) are identifiers and stay as they are.

### Is there a release I can download?

Not a signed one yet. The signing key is published (its fingerprint is in `KEYS`), and the
first signed release comes next. Until then there is an **unsigned development build** for
trying things out and telling us what you find:
**Download & verify**.
You can also **build the image yourself**.

### Which desktop do I get?

KDE Plasma on Wayland, wearing the Runink River theme, on the live stick and on the installed
machine. See **The desktop**.

### Is there an assistant?

One is on the way. An assistant you can talk to, "Ask Runink River", with voice, that runs on
your own machine, is being built. It is not in the image yet.

### Why s6?

- **Small and easy to read.** s6, s6-rc and s6-linux-init do one job: start the machine and look after its services. Less code means less to review and less to break (the "economy of mechanism" rule in [`docs/SECURITY-ASSURANCE.md`](https://github.com/org-runink/river/blob/main/docs/SECURITY-ASSURANCE.md)).
- **Services you can read.** A service is a folder with a short `run` or `up` script and its dependencies, compiled into a database when the image is built.
- **Reproducible.** In the own-base work, s6, skalibs and execline already build bit-for-bit the same every time and link only the C library ([`docs/OWN-BASE.md`](https://github.com/org-runink/river/blob/main/docs/OWN-BASE.md), section 5.5).
- **Permissively licensed** (ISC), a good fit for a project whose own code is MIT.

### Why not systemd?

We picked a small init and supervisor with a few separate services around it, rather than one
big project that also does logging, networking, DNS, time sync and home directories. "s6,
never systemd" is **invariant 1** ([`docs/CONTRIBUTING-DETAILS.md`](https://github.com/org-runink/river/blob/main/docs/CONTRIBUTING-DETAILS.md)): no
`.service` units, no `systemctl`, and changing it takes a two-thirds vote of the technical
steering committee.

What that means for you: software that only ships systemd units needs an s6 service instead,
and tools that need a running systemd (`systemctl`, `systemd --user`) will not work. The
desktop runs on elogind and dbus, like other systemd-free systems.

### Is Runink River an official Arch Linux distribution?

**No.** Arch Linux does not make, review or endorse Runink River. Runink River runs its own
kernel and its own signed `[runink]` repository. At build time it takes Arch Linux packages
from one pinned archive snapshot, checks them, and republishes them unchanged into `[runink]`
([`docs/ARCH-BASE.md`](https://github.com/org-runink/river/blob/main/docs/ARCH-BASE.md)). The s6 layer and the ISO builder are its own. A base built
fully from source is the long-term plan ([`docs/OWN-BASE.md`](https://github.com/org-runink/river/blob/main/docs/OWN-BASE.md)). Packages use the
pacman format.

### Is the linux-runink AUR package official?

No. `linux-runink` and `zfs-linux-runink` are **community packages in the AUR**, not official
Arch Linux packages, and Arch Linux does not endorse them. They are not published yet. See
**Kernel on Arch (AUR)**.

### Is there a server edition?

Not here. Runink River is the desktop, its packages and its installer. Others can build a
server on the same base, outside this repository.

### Is there telemetry?

No. Nothing in the image reports usage, phones home or calls a hosted service.

### What is the licence?

MIT for Runink River's own code and docs, GPL-2.0-only for the kernel packaging, and CDDL-1.0
for the OpenZFS packaging, which is built as a separate module package and never merged into
the kernel. Third-party files keep their own licences. The Runink name, the puppy and the
logos are trademarks and are not licensed. Details: [`docs/LICENSING.md`](https://github.com/org-runink/river/blob/main/docs/LICENSING.md).

## Installing

### Will it run on my computer?

You need UEFI firmware, an x86-64-v3 CPU (Intel Haswell or AMD Excavator and newer), 2
physical cores, 8 GB of RAM and one internal disk of 64 GiB or more. The installer checks for
you and says what is missing. See
**System requirements**.

### The installer says my computer is not supported.

It names the minimum that was missed. On a virtual machine or a test rig, "Try anyway (lab)"
(`--lab` for the text installer) skips the minimums. Things may not work, and the plan notes
that they were skipped.

### Can I dual boot?

Not on the same disk. Runink River takes **whole disks** and erases every disk you confirm.
Disks you do not confirm are left alone, so another system on its own disk stays put. Pick it
from your firmware's boot menu.

### My USB stick does not boot.

Check three things: you picked the stick's **UEFI** entry in the boot menu, Secure Boot is
**off** (or the firmware is in Setup Mode), and you wrote the image to the whole device (`/dev/sdX`), not a partition. Check the
image's checksum before you write it.

### Which graphics drivers are included?

Mesa for AMD and Intel GPUs, with Vulkan and VA-API. NVIDIA's proprietary driver is not
included.

## After the install

### I forgot my disk passphrase.

Use the **recovery key** the installer showed you. It unlocks the disk at the same prompt.
Then set a new passphrase with `sudo zfs change-key zriver`. Without either one the data
cannot be recovered: there is no back door.

### Why does it ask for a passphrase at every boot?

Because the key is never stored on the machine. Unlocking with a TPM is
**planned**.

### An update broke something.

Roll back to the boot environment you saved before the update:
**Boot environments & rollback**.

### After a kernel update the old kernel still boots.

The EFI partition was probably not mounted at `/boot` during the update, so the new kernel
landed inside the encrypted boot environment, where GRUB cannot see it. Check with
`findmnt /boot` and see **Updates**.

### Where is curl?

The installer removes the `curl` and `wget` programs from the installed system (step
`30-target-config`). Their libraries stay, because NetworkManager needs them. `git`, `pacman`
and Firefox work as usual.

### Where are the logs? There is no journalctl.

There is no systemd journal. s6 sends service output to its catch-all logger, the kernel log
is read with `sudo dmesg` (the firewall logs dropped packets there), and Runink River's own
tools name their log files, for example `/var/log/river-perms.log`. See
**Services (s6)**.
On the live stick, the session, installer and install logs and the hardware report are
listed under
**Logs and the hardware report**.

### How do I let SSH in?

`sshd` runs, but the firewall keeps port 22 closed until you open it: add `tcp 22` to
`/etc/runink/fw-open` and run `sudo runink-fw apply`
(**Firewall**).

### Something else went wrong.

**Troubleshooting** lists the error messages by the
text you see.

### Where do I report a bug?

In a [GitHub issue](https://github.com/org-runink/river/issues). Include the version from
`/etc/runink-os-version`, your hardware, what you expected and what happened. Take hostnames,
addresses and credentials out of logs first. Security problems go through the
**private process**.
