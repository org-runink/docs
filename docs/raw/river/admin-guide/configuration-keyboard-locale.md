---
type: Guide
title: "Keyboard & language"
description: "Pick your language and keyboard once, in the installer, and Runink River uses them everywhere."
tags: [river, admin, configuration]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Configuration"
x-runink-order: 10
resource: "https://docs.runink.org/river/docs/configuration/keyboard-locale/"
---

# Keyboard & language

Pick your language and keyboard once, in the installer, and Runink River uses them everywhere.

The installer applies the language and keyboard layout you picked on its first screen to the
installed system (install step `32-locale-keyboard`), for the console, the login screen
and the Plasma desktop, so the password you typed during the install works from the first boot.

The installer offers English (US), Spanish (Spain), French (France) and Portuguese (Brazil)
as system languages, and a list of common keyboard layouts.

## Where the settings live

| File | Sets |
| --- | --- |
| `/etc/locale.conf` | the system language (`LANG=`) |
| `/etc/vconsole.conf` | the console keymap (`KEYMAP=`), also used when you type the disk passphrase |
| `/etc/xdg/kxkbrc` | the keyboard layout of the Plasma desktop for every user (a user's own `~/.config/kxkbrc` wins) |
| `/etc/X11/xorg.conf.d/00-keyboard.conf` | the keyboard layout for programs on a plain X server |
| `/etc/greetd/config.toml` | the login screen's layout (`XKB_DEFAULT_LAYOUT` on its `command` line) |

## Change the keyboard layout

- **For your Plasma session:** System Settings → Keyboard → Layouts. This is per user.
- **For the console and the disk-unlock prompt:** edit `KEYMAP=` in `/etc/vconsole.conf` (for example `KEYMAP=fr-latin9`), then rebuild the initramfs so the passphrase prompt uses it:
  ```
sudo mkinitcpio -P
```
- **For the login screen:** edit `XKB_DEFAULT_LAYOUT` (and `XKB_DEFAULT_VARIANT`) on the `command` line in `/etc/greetd/config.toml` (the installer writes them as `env XKB_DEFAULT_LAYOUT=… XKB_DEFAULT_VARIANT=… cage …`); it applies from the next login screen. For every user's Plasma default, edit `LayoutList` (and `VariantList`) in `/etc/xdg/kxkbrc` as well.

> **Warning:** Your disk passphrase is typed at boot with the **console** keymap. If you change it, make sure
> you can still type your passphrase (or recovery key, which is only hexadecimal characters) with
> the new layout before you reboot.

## Change the language

1. Uncomment the locale in `/etc/locale.gen` (for example `de_DE.UTF-8 UTF-8`) and run `sudo locale-gen`.
2. Set `LANG=de_DE.UTF-8` in `/etc/locale.conf`.

Sign out and in again (or reboot) for the change to apply everywhere.
