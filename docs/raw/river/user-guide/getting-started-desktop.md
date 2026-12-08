---
type: Guide
title: "Using the desktop"
description: "The desktop is KDE Plasma on Wayland, dressed in Runink River's own theme. That means the River colours, the puppy on the start-up splash and on the application launcher, and a pas."
tags: [river, user, getting-started]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 5
resource: "https://docs.runink.org/river/docs/getting-started/desktop/"
---

# Using the desktop

The desktop is **KDE Plasma** on Wayland, dressed in Runink River's own theme. That means the
River colours, the puppy on the start-up splash and on the application launcher, and a
pasture wallpaper where the puppy herds its flock home. Underneath it is stock Plasma,
unchanged, so anything you know about Plasma works here. You can change any of it
in **System Settings**.

## Signing in

The login screen is greetd, running gtkgreet in the cage compositor, in the same colours as
the desktop. Sign in with the account the installer made. It uses the keyboard layout you
picked in the installer. **The same password unlocks your keyring** (`pam_gnome_keyring` in
`/etc/pam.d/greetd`), so programs that keep passwords there don't ask again.

## What you get

| Job | Program |
| --- | --- |
| Terminal | Konsole, with the Runink River profile |
| Files | Dolphin |
| Text | Kate |
| Web | Firefox (telemetry and studies off by system policy) |
| Pictures, PDF and documents, video | Gwenview, Okular, Dragon Player |
| Archives | Ark |
| Screenshots | Spectacle (**Print**) |
| Settings | System Settings and Info Center |

The panel starts with Konsole, Dolphin, Firefox and Kate pinned. On the live stick,
**Install Runink River** sits first.

## Common tasks

### Connect to a network

The network icon in the panel handles wired, Wi-Fi and VPN connections. From a terminal,
`nmcli` and `nmtui` do the same:
**Networking**.

### Sound

The volume icon in the panel controls PipeWire. Your own PipeWire, its PulseAudio server and
WirePlumber run as your user services under s6 (see *Under the hood*).

### Memory sticks and external disks

Plug one in and the disk icon in the panel offers to open or mount it. Dolphin lists it too.

### Bluetooth

The Bluetooth icon in the panel and **System Settings → Bluetooth** find, pair and connect
devices. `bluetoothctl` works too. The `bluetoothd` service runs under s6.

### Printers

Open **Printers** from the application launcher. It shows CUPS's own pages at
`http://localhost:631/` in your browser, where you add and manage printers. `cupsd` runs
under s6. Printers on your network are not found on their own yet, so add one by its address.

### Shut down, restart, sleep

Use the launcher's **Leave** buttons, the power key or the lid, as on any Plasma desktop.
elogind handles them. **Switch User** is not offered, because the login screen can't open a
second session beside yours.

### Keyboard layout and language

See **Keyboard & language**.

### Getting the River panel back

The River panel is set up once, the first time you sign in. To start over, sign out and
remove `~/.config/plasma-org.kde.plasma.desktop-appletsrc`. Then sign in again. To get the
River look back after trying another theme, pick **Runink River** in
**System Settings → Colors & Themes → Global Theme**.

## What is not here

Runink River uses the parts of Plasma it can run without systemd and without Python, and
keeps out what would add a second way to install software:

- **No Discover and no Flatpak.** Software comes from pacman.
- **No printer page in System Settings** (print-manager). Use **Printers** (above).
- **No Thunderbolt page, no crash reporter, no Plasma Vault, no remote desktop server.**
- **No screen reader.** Orca is written in Python. Plasma's own accessibility settings, such as sticky and slow keys and the zoom effect, are in **System Settings**.

**Not yet proven on a booted image.** The Plasma session, its theme and its panel are built
and checked, but nobody has used this desktop on a real machine yet.

## Under the hood

The session runs on s6 through elogind and dbus, not systemd:
**s6 init**. greetd opens the session through PAM
with `pam_elogind`. KWin takes the screen and the input devices through elogind. Each person's
session bus, PipeWire, its PulseAudio server and WirePlumber start from boot as that user's s6
services (`/etc/s6/user-sv`). The theme is one package, `runink-plasma-theme`, which sets the
defaults for every new user in `/etc/xdg`. Your own settings in `~/.config` always win.
