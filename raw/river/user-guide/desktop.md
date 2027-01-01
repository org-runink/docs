---
type: Guide
title: "The Runink River desktop (DEsk)"
description: "The Runink River desktop is DEsk, a light Wayland desktop in Runink River's colours: how you sign in, the programs on the image, the chat window, everyday tasks, what the desktop does not have, and what has not been tried yet."
tags: [river, user, desktop]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Using Runink River"
x-runink-order: 7
resource: "https://docs.runink.org/river/user-guide/desktop/"
---

# The Runink River desktop (DEsk)

The Runink River desktop is **DEsk**, a small Wayland desktop (MIT-licensed, built from source) dressed in Runink River's own palette: a dark ground with one sage accent, the Runink puppy on the boot menu, and the Pasture wallpaper behind the login screen. Wherever DEsk shows its own name, River shows "River" instead.

River tried KDE Plasma as its desktop for a while in December 2026 and went back to DEsk on 2026-12-20, because Plasma was slower on the images built with it. Pages or notes that describe a Plasma desktop on River no longer apply. Several KDE applications are still on the image (see below); they run on DEsk without the Plasma shell.

> **Status, 2026-12-25.** DEsk is the desktop in the source tree, but no image built since the switch back has been booted and checked by us, and nothing has been tried on real hardware. No signed Runink River release exists yet ([Releases and versions](releases-and-versions.md)). Everything below describes what the packages and settings in the source tree are set up to provide.

## Wayland only

DEsk is built without Xwayland, and there is no X server and no X session. Programs that can only draw through X will not run. Xwayland is on the image's forbidden list, so it cannot come back with an update.

## Signing in

The login screen is `greetd`, a small login manager, showing a graphical greeter (`gtkgreet`) inside a minimal compositor called `cage`. After you sign in it starts the DEsk session. Sign in with the account the installer made; the login screen uses the keyboard layout you picked in the installer ([Keyboard and language](../admin-guide/keyboard-and-language.md)). The session is opened through PAM with `elogind` and `dbus`, not systemd ([Services with s6](../admin-guide/services-s6.md)). "Switch User" is not available, because `greetd` does not open a second login screen beside a running session.

## What you get

| Job | Program |
|---|---|
| Desktop, launcher and settings | DEsk, with its Control Panel |
| Web | Firefox, with telemetry and studies turned off by system policy |
| Terminal | Konsole, the only terminal on River; DEsk finds it by itself |
| Files, documents, images, archives | Dolphin, Okular, Gwenview, Ark |
| Editor | Pulsar |
| Screenshots | DEsk's own screenshot tool (**Print** and **Alt+Print**) |
| Ask Runink River | The chat window for the on-device assistant, with a microphone button for dictation. See [Voice, dictation and reading screenshots](voice-and-dictation.md). |

The KDE applications and settings pages, Pulsar and the developer tools come from the image's developer layer, so a build without that layer does not have them. They start only when you open them and run nothing in the background.

## Common tasks

- **Connect to a network.** The network applet and its connection editor use NetworkManager. From a terminal, `nmcli` and `nmtui` do the same: [Networking](../admin-guide/networking.md).
- **Sound.** PipeWire (the audio system) runs as your own user services under s6. The Control Panel's Sound row opens the volume control (`pavucontrol`). DEsk itself plays no sounds yet.
- **Displays.** The Control Panel's Displays row opens `wdisplays`.
- **Memory sticks and external disks.** `udisks2` handles mounting, and a small password prompt (`polkit-gnome`) asks for your password when it is needed. The Disks row opens GNOME Disks.
- **Bluetooth and printers.** The `bluetoothd` and `cupsd` services run. The Control Panel opens KDE's Bluetooth and printer pages; `bluetoothctl` works from a terminal. `avahi` finds printers on the local link only, and the machine announces nothing about itself.
- **All settings in detail.** The Control Panel's "All settings, in detail" row opens KDE System Settings. Pages that need Plasma's own services (power management, notifications, shortcuts) are not installed.
- **Shut down, restart, sleep.** DEsk asks `elogind` (`loginctl`), which also handles the power key and the lid.
- **Keyboard layout and language.** See [Keyboard and language](../admin-guide/keyboard-and-language.md).

## What is not here

- No X11 and no Xwayland: only the Wayland session.
- No SDDM and no Plasma: `greetd` is the login screen and DEsk is the desktop.
- No app store and no Flatpak: software comes from `pacman` ([Updates](../admin-guide/updates.md)).
- No "Switch User".
- No notification box or tray yet: DEsk's notification area needs parts of systemd and is built without it.
- No screen reader has been set up or tried.

## Under the hood

The session runs on s6 through elogind and dbus. DEsk takes the screen and input devices through `libseat` (logind on an installed machine, `seatd` on the live stick). The portals (`xdg-desktop-portal` with the wlr and GTK backends) provide screen sharing and file pickers. The Runink theme package styles the login screen and its wallpaper. More: [Architecture](../developer-guide/architecture.md).
