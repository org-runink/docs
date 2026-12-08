---
type: Guide
title: "Install with the graphical installer"
description: "The installer is made for people who have never installed an operating system. Click Next, answer a few plain questions, and confirm once which disks get erased. It needs no networ."
tags: [river, user, getting-started]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 5
resource: "https://docs.runink.org/river/docs/getting-started/install/"
---

# Install with the graphical installer

The installer is made for people who have never installed an operating system. Click
**Next**, answer a few plain questions, and confirm once which disks get erased. It needs no
network, because it copies the live system from the stick onto your disk. About ten minutes,
start to finish.

There are two installers: the graphical one, and a text one, `sudo runink-install`, for when
there is no screen to click on. Both run the same steps with the same safety checks.

## Get the image onto a USB stick

Runink River is a **whole operating system**. It replaces what is on a machine's disk, so you
cannot install it "into" Linux, macOS, WSL or a container. You write the image to a USB stick,
boot the stick, and the installer runs there. A virtual machine (below) lets you look around
without a spare computer.

Whatever you write it from, check the image first. A release has three files:
`runink-river-<date>-x86_64.iso`, `SHA256SUMS` and the signature `SHA256SUMS.asc`.

### On Linux

The one-line installer downloads the release, checks the signature against the fingerprint
pinned in [`KEYS`](https://github.com/org-runink/river/blob/main/KEYS), checks the ISO's
sha256 and, with `--write`, writes the stick after you confirm its serial:

```sh
curl -fsSL https://raw.githubusercontent.com/org-runink/river/main/install.sh | sh -s -- --dry-run
curl -fsSL https://raw.githubusercontent.com/org-runink/river/main/install.sh | sh -s -- --write /dev/sdX
```

It never runs `sudo` for you: a step that needs root prints the exact command. It **fails
closed**: no signature, a wrong fingerprint or a bad checksum means no image.

By hand, find the stick with `lsblk` (match the size and `MODEL`; the device is the whole
disk, such as `/dev/sdb`, never a partition like `/dev/sdb1`). **`dd` erases it without
asking:**

```sh
gpg --fetch-keys https://runink.org/.well-known/gpg-key.txt
gpg --verify SHA256SUMS.asc SHA256SUMS
sha256sum --check --ignore-missing SHA256SUMS
sudo dd if=runink-river-<date>-x86_64.iso of=/dev/sdX bs=4M status=progress oflag=sync
```

### On macOS

`install.sh` does not write sticks on macOS, so do it by hand. Install GnuPG
(`brew install gnupg`) for the signature check:

```sh
gpg --fetch-keys https://runink.org/.well-known/gpg-key.txt
gpg --verify SHA256SUMS.asc SHA256SUMS
shasum -a 256 -c SHA256SUMS --ignore-missing

diskutil list                      # find the stick: match its SIZE, e.g. /dev/disk4
diskutil unmountDisk /dev/disk4    # unmount, do NOT eject
sudo dd if=runink-river-<date>-x86_64.iso of=/dev/rdisk4 bs=4m status=progress
diskutil eject /dev/disk4
```

Two macOS gotchas: write to `/dev/rdiskN` (the raw device), not `/dev/diskN`, or it takes many
times longer. And `diskutil list` numbers disks in the order they were plugged in, so check the
number again every time.

### On Windows

Use a Windows tool, not WSL: **WSL2 cannot see raw USB devices by default**, and passing one
through with `usbipd-win` is slower and has more ways to go wrong.

1. Check the download in PowerShell, and compare the result with the ISO's line in `SHA256SUMS`: For the OpenPGP signature too, install [Gpg4win](https://gpg4win.org/) and run the same `gpg --verify SHA256SUMS.asc SHA256SUMS` as above.
  ```
Get-FileHash .\runink-river-<date>-x86_64.iso -Algorithm SHA256
```
2. Write the stick with [Rufus](https://rufus.ie/) (pick **DD Image** mode when it asks, not ISO mode) or [balenaEtcher](https://etcher.balena.io/).

### No USB stick? A virtual machine

A VM is enough to see the live desktop and click through the installer. It does not tell you
whether Runink River runs on your hardware: the firmware, GPU and disk controller are all
emulated.

```sh
qemu-system-x86_64 -enable-kvm -m 8G -smp 4 \
  -bios /usr/share/OVMF/OVMF_CODE.fd \
  -drive file=disk.qcow2,if=virtio -cdrom runink-river-<date>-x86_64.iso
```

UEFI is required; Runink River does not boot in legacy BIOS mode. On macOS use UTM; on Windows
use Hyper-V (**Generation 2**) or VirtualBox with **EFI enabled**.

## Before you start

- **Back up** anything on the disks you will install to. The disks you confirm are erased completely; other disks are left alone.
- Have **pen and paper or a second USB stick** ready for the recovery key.
- On a laptop, plug in the **power cable**.
- Turn **Secure Boot off** in the firmware settings to start the stick. Want Secure Boot on the installed system? Choose **Reset to Setup Mode** there instead, and tick the Secure Boot box in the installer (**how**).

## Start the live system

1. Plug in the stick and open the firmware's boot menu (often F12, F11, F8 or Esc at power-on). Pick the stick's **UEFI** entry.
2. The stick's menu starts the default entry after a short wait. The entries: | Entry | What it does | |---|---| | **Runink River — Try or Install** (default) | The live desktop, straight from the stick, with the installer in a window beside it. | | **Runink River — Install only (installer full screen)** | Just the installer, full screen, no desktop. | | **Runink River — Try or Install (safe graphics)** | Like the default, with the firmware's framebuffer instead of the graphics driver (`nomodeset`). Pick it if the screen stays blank. | | **Runink River — Try or Install (show boot messages)** | No splash: every kernel and service line scrolls by while it starts. | | **Runink River — Text installer (no graphics)** | No desktop and no graphics: the **text installer** on the console, after a screen that says where the hardware report was saved. | The graphical entries show the Runink River splash with a progress bar; **Esc** shows the boot messages behind it.
3. **Try it.** The default entry signs in by itself (user `runink`) and starts the KDE Plasma desktop from the stick. Nothing on your disks is touched until you confirm the install. While the installer warms up, the browser shows a Runink River "starting" page (the logo, a progress bar, what is happening and, after 45 seconds, where the logs are), so the screen is never blank.
4. **Install it.** The installer opens once, in a window beside the desktop. Close it to keep playing; **Install Runink River**, among the programs and on the desktop, opens it again. If the desktop cannot start on your computer, the installer opens full screen instead, as with **Install only**.

The live desktop is a real desktop: open a terminal, browse the web or check the hardware
before you install. A text console, also signed in, is on **Ctrl+Alt+F2**.

> **Warning:** The live account is `runink` with the password `runink`, with autologin and passwordless
> `sudo`. Do not boot it on a network you do not trust. None of this is carried to the installed
> system.

### Logs and the hardware report

| What | Where |
| --- | --- |
| The live session: every decision it takes, and everything the desktop and weston print | `/run/user/<uid>/river-live/session.log` (the live user's uid, usually 1000) |
| The installer | **Show installer log** under every installer screen (refreshed every two seconds, with the install log's last lines), and `/run/river-installer/installer.log` |
| The install itself | `/var/log/runink-install.log`, copied onto the new system once it exists |
| The kernel | `sudo dmesg`, or boot **Try or Install (show boot messages)** to watch it |

The **hardware report** describes the computer for a bug report: the graphics chip and its
seat, every network device, devices with no driver, the kernel messages that matter, whether
the graphical session started (seat service, Wayland socket), and a *live logs* section with
the last lines of the logs above. Print it in a live terminal with
`river-live-fallback --report`. When the graphical session does not start, or with the text
installer entry, it stays in memory, in `/run/river-report.txt`. A copy goes on the stick
(`river-report.txt` on its `RIVER_EFI` partition) only if you say yes when asked, or press
**Save a copy on the stick** in the installer's log pane; serial numbers, network addresses,
disk IDs, host and user names and e-mail addresses are removed first, because that partition
is not encrypted. You can read the copy on another computer and attach it to an
[issue](https://github.com/org-runink/river/issues).

## The graphical installer, screen by screen

1. **Welcome** Pick the language of the installer and of the installed system (English, Español, Français or Português) and the keyboard layout: English (US or UK), Spanish (Spain or Latin America), French (France, Belgium, Switzerland or Canada), German, Italian, Portuguese (Portugal or Brazil). Type in the test field to check it. The layout carries over to the installed system, including the console where you type the disk passphrase at boot.
2. **What to install** The image on the stick is already selected. Click **Next**.
3. **Network** A wired network connects by itself; for Wi-Fi, pick a network and type its password. You see *Connected*, *Connected to the local network, but not to the internet* or *No network connection*. **Every outcome continues**: "Continue without internet" is fine, because the install needs nothing from the internet. The network you set up here is kept.
4. **Your computer** The installer has already measured the machine (`river-hwprobe`) and made a plan (`river-plan`): the processor, the memory, which disks it will use and how (for two disks: "The 2 disks will keep identical copies: if one fails, nothing is lost"). Each disk to be erased is shown with its model, size and **serial number**; disks it will not use are listed with the reason. A machine below the **minimums** stops here with "This computer is not supported" and the reason. On a test machine or a VM, **Details** → **Try anyway (lab)** waives the minimums.
5. **Erase and install** The one safety question. **Erase and install** opens a confirmation, *This deletes everything on …*, and a field where you type `ERASE` (or the word in the screen's language: `BORRAR`, `EFFACER`, `APAGAR`). It confirms exactly the disks shown, by serial. The stick you started from is never offered.
6. **Name and administrator** Your account is the administrator: it uses `sudo` with its own password, and its shell is bash. The root account stays locked.
  - **Computer name**: how the machine shows up on the network; lowercase letters, numbers and dashes. The default is `runink`.
  - **Administrator user name** and **password**, typed twice. At least 8 characters, all of them typeable at the console.
  - **Add an SSH key** (optional): paste a public key (`ssh-ed25519 ...` or `ssh-rsa ...`) to sign in over the network later. SSH also needs port 22 opened in the firewall (**Firewall**).
7. **Recovery key** The disk is encrypted, and the installer made the key in memory. It is shown **once**, large and as a QR code for a phone. **Save to "…"** writes it as a text file to a second USB drive, if one is plugged in (never to the installation stick). **Start installing** wakes up only once you tick *I have written it down or saved it*. **The computer asks for this key every time it starts.** It is never stored on the computer, and without it nothing on the disk can be read. If the installer restarts before the install begins, it shows a new key; the old one was never used.
8. **Installing** A progress bar, one line per step in plain words, and the time left. If a step fails, the screen names it, with **Show details** (the log) and **Retry**.
9. **Finished** Take out the USB stick, then click **Restart**. On to **First boot**.

Secrets (the password, the recovery key) stay in the installer's memory: the password is
hashed there, the key goes to the disk step on its standard input, and neither is written to a
file or a log. The installer's screens are a local web page served on the IPv6 loopback only
(`[::1]:47660`), answering only the live desktop user and root. If its window reloads or its
service restarts, it comes back on the same screen.

## The text installer

In the live session, open a terminal (or the console on Ctrl+Alt+F2) and run:

```bash
sudo runink-install
```

It runs the same sequence as a text dialog:

1. **Network first**, with `river-netsetup`: keep what the live session set up, or set it up again. Any outcome continues. The next menu may also offer **Install other machines on this network** (`river-pair`), which drives opt-in installs of machines booted from a downstream install medium over the local link ([`docs/INSTALL.md`](https://github.com/org-runink/river/blob/main/docs/INSTALL.md), "LAN installs"). For this machine, choose **Install this machine**.
2. **The hardware probe and plan**, shown in full. A refused plan stops here; `sudo runink-install --lab` waives the minimums on a VM or test rig.
3. **Every disk the plan erases, confirmed by typing its serial number.** A mistyped serial asks again; three misses abort, and nothing is written.
4. **A few questions**: | Prompt | Default | Notes | |---|---|---| | ZFS pool name | `zriver`, or the name of an importable pool it found | an existing pool is **imported**, not erased; an unencrypted one is refused | | Hostname | `runink`, or the one chosen in the network step | | | Boot-environment name | `runink-<version>` | the dataset `<pool>/ROOT/<name>` | | Enrollment file | blank | used only by downstream images; leave it blank | | ZFS encryption key | `generated` | `generated` shows a random key once as the recovery key; `own` asks for a passphrase of at least 12 characters, typed twice |
5. **`YES`** to start. With a generated key, step `10-disk-zfs` prints the recovery key in eight groups of eight characters and waits for Enter: record it before you continue.

Type the recovery key at boot **without the spaces**.

## What the install does

The install steps are plain shell scripts, run from a fixed list (the directory is never
globbed, so an extra script never runs) and stopped at the first failure. For the graphical
installer on the Runink River image:

| Step | Does |
| --- | --- |
| `00-preflight` | Checks UEFI, CPU features and the target disks. |
| `05-hwplan-verify` | Probes the machine again and refuses if a target disk changed since you confirmed it. |
| `10-disk-zfs` | Partitions every disk of the plan (a 1 GiB EFI partition plus ZFS), creates the **encrypted** pool (aes-256-gcm at the pool root) and the boot environment `<pool>/ROOT/runink`, creates `<pool>/home`, and mounts the EFI partition at `/boot`. |
| `20-clone-rootfs` | Copies the live system onto the pool with `rsync`, then removes live-only state: the no-login live session (`/etc/greetd/live.toml`), the live `sudo` rule, the installer, the machine-id and the SSH host keys. |
| `30-target-config` | Hostname, `/etc/runink-os-version`, the `/boot` line in `/etc/fstab`, the ZFS cache limit and zram size from the plan, root-only modes on `/etc/runink`. It also removes the `curl` and `wget` programs from the installed system (their libraries stay). |
| `32-locale-keyboard` | Your language and keyboard, for the console, the login screen and KDE Plasma. |
| `35-pacman-keyring` | Sets up the package keyring: the distribution's packager keys and the Runink River release key, so `pacman` can verify what it installs, and the `[runink]` repository in `/etc/pacman.conf`. Fails the install if the keyring stays empty. |
| `40-boot-grub-zfs` | `/etc/hostid` from the pool, the kernel and initramfs on the EFI partition, GRUB on the removable UEFI path, and the kernel command line. |
| `50-runink-user` | Your administrator account; root locked. |
| `75-install-plan` | Saves the install plan to `/etc/runink/install-plan.json` (root only). |
| `80-enable-s6` | Builds the s6-rc boot database with the firewall, `zfs-mount`, `river-perms`, the network, SSH, the login screen, Bluetooth and printing, and disables the live-only services. |
| `90-export` | Unmounts everything and exports the pool, which also unloads the key. |

The text installer runs the same steps (without `32-locale-keyboard`) plus two that only do
something on downstream images. The full reference, including the network set-up syntax for a
machine without a screen, is [`docs/INSTALL.md`](https://github.com/org-runink/river/blob/main/docs/INSTALL.md).

## Installing on several disks

With two or more eligible internal disks, the plan combines them into one pool with
redundancy: a mirror for two, RAID-Z for more. The rules are in
**the hardware planner**,
and the caveats (this path is the least tested, and only the boot disk's EFI partition is
kept up to date) are on **Hardware support**.
