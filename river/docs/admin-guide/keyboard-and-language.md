---
type: Guide
title: "Keyboard layout and system language"
description: "Where Runink River stores the language and keyboard settings the installer applied, and how to change the console, login screen, desktop layout and language afterwards."
tags: [river, admin, locale]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 2
resource: "https://docs.runink.org/river/docs/admin-guide/keyboard-and-language/"
---

# Keyboard layout and system language

You choose a language and keyboard layout on the installer's first screen, and the installer applies them to the console, the login screen and the desktop so the password you typed during install works at first boot. The installer offers English (US), Spanish (Spain), French (France) and Portuguese (Brazil) as system languages, plus a list of keyboard layouts. This page lists the files that hold those settings and how to change them later.

## Where the settings live

| File | Sets |
|---|---|
| `/etc/locale.conf` | the system language (`LANG=`) |
| `/etc/vconsole.conf` | the console keymap (`KEYMAP=`), also used when you type the disk passphrase |
| `/etc/default/keyboard` | the desktop's layout (`XKBLAYOUT`, `XKBVARIANT`); a layout set in the desktop's own settings wins |
| `/etc/greetd/config.toml` | the login screen's layout (`XKB_DEFAULT_LAYOUT` on its `command` line) |

Runink River has no X11, so there is no X server keyboard file.

## Change the keyboard layout

- **For the desktop:** edit `XKBLAYOUT` and `XKBVARIANT` in `/etc/default/keyboard`, or set the layout in the desktop's settings (per user).
- **For the console and the disk-unlock prompt:** edit `KEYMAP=` in `/etc/vconsole.conf` (for example `KEYMAP=fr-latin9`), then rebuild the initramfs so the passphrase prompt uses it:

```bash
sudo mkinitcpio -P
```

- **For the login screen:** edit the `XKB_DEFAULT_LAYOUT` (and `XKB_DEFAULT_VARIANT`) values on the `command` line in `/etc/greetd/config.toml`. They apply from the next login screen.

> **Check the passphrase first.** Your disk passphrase is typed at boot with the console keymap. The recovery key is only hexadecimal characters, but make sure you can still type your passphrase with the new layout before you reboot.

## Change the language

1. Uncomment the locale in `/etc/locale.gen` (for example `de_DE.UTF-8 UTF-8`) and run `sudo locale-gen`.
2. Set `LANG=de_DE.UTF-8` in `/etc/locale.conf`.

Sign out and in again, or reboot, for the change to apply everywhere.
