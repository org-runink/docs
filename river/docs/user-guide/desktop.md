---
type: Guide
title: "The Runink River desktop (DEsk)"
description: "The Runink River desktop is DEsk, a Wayland desktop in Runink colours: how you sign in, the programs on the image, everyday tasks, and what the desktop does not have yet."
tags: [river, user, desktop]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Using Runink River"
x-runink-order: 7
resource: "https://docs.runink.org/river/user-guide/desktop/"
---

# The Runink River desktop (DEsk)

The Runink River desktop is **DEsk**, a lightweight desktop that runs on Wayland (the modern Linux display system) and is dressed in Runink's colours: the Runink puppy on the boot menu and sign-in screen, and a pasture wallpaper behind it. DEsk replaced KDE Plasma as River's desktop in December 2026, so older notes that mention Plasma settings pages no longer apply. DEsk is built without X11: there is no X server and no X session to choose.

> The desktop is built from the current source, but the first signed release has not been cut and this desktop has not been proven on a wide range of real machines yet ([Releases and versions](releases-and-versions.md)).

## Signing in

The login screen is `greetd`, a small login manager, showing a graphical greeter (`gtkgreet`) in a minimal compositor called `cage`. Sign in with the account the installer made. It uses the keyboard layout you picked in the installer. The login is handled with `elogind` and `dbus`, not systemd ([Services with s6](../admin-guide/services-s6.md)). There is no keyring or wallet daemon, so there is nothing to unlock besides your account.

## What you get

| Job | Program |
|---|---|
| Desktop, panel, launcher and settings | DEsk, with its Control Panel |
| Web | Firefox, with policies set by the system |
| Terminal | Konsole, the only terminal on River |
| Files, documents, images, archives | Dolphin, Okular, Gwenview, Ark (KDE applications that start only when opened) |
| Screenshots | DEsk's own screenshot tool (the **Print** key) |
| Ask Runink River | A chat window for the on-device assistant. Voice is not available yet: reading an answer aloud works on its own in a test virtual machine, but spoken answers through the assistant and dictation with a microphone button have not been shown to work end to end. Answers appear in one piece, not word by word. How fast the assistant answers on a computer with no GPU has not been measured on real hardware. See [The install-guide assistant](install-guide-assistant.md). |

The KDE applications come from the image's developer layer, so a build without that layer will not have them.

## Common tasks

- **Connect to a network.** DEsk's Control Panel opens the network settings program, which uses the NetworkManager applet. From a terminal, `nmcli` and `nmtui` do the same: [Networking](../admin-guide/networking.md).
- **Sound.** PipeWire (the audio system) runs as your own user services under s6. Volume and devices are set with `pavucontrol`, opened from the Control Panel. DEsk's own interface sounds are not enabled yet.
- **Displays.** The Control Panel opens `wdisplays`, which edits DEsk's display settings.
- **Memory sticks and external disks.** `udisks2` handles mounting, and the polkit agent asks for your password when it is needed. The Control Panel opens GNOME Disks for partitioning and formatting.
- **Bluetooth.** The `bluetoothd` service runs and `bluetoothctl` pairs devices from a terminal. There is no Bluetooth panel yet.
- **Printers.** The `cupsd` print service runs, and `avahi` finds network printers on the local link. CUPS has a web page at `http://localhost:631/` for adding printers. There is no printer settings dialog yet.
- **Shut down, restart, sleep.** `elogind` handles the power key, the lid and the desktop's power actions.
- **Keyboard layout and language.** See [Keyboard and language](../admin-guide/keyboard-and-language.md).

## What is not here

- No Plasma, no SDDM login manager, no KWin, and no X11 or Xwayland.
- No app store and no Flatpak: software comes from `pacman` ([Updates](../admin-guide/updates.md)).
- No Bluetooth or printer settings panels, and no keyring daemon.
- No screen reader is included.

## Under the hood

The session runs on s6 through elogind and dbus. The compositor takes the screen and input devices through `seatd` on the live stick and logind on an installed machine, and portals (`xdg-desktop-portal` with the wlr and gtk backends) provide screen sharing and file pickers. A small polkit agent (`polkit-gnome`) shows password prompts for actions such as mounting a disk. The Runink theme package styles the login screen and wallpaper. More: [Architecture](../developer-guide/architecture.md).
