---
type: Guide
title: "The Runink River desktop (KDE Plasma)"
description: "The Runink River desktop is KDE Plasma on Wayland, in Runink colours: how you sign in, the programs on the image, everyday tasks, what the desktop does not have, and what has not been tried yet."
tags: [river, user, desktop]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Using Runink River"
x-runink-order: 7
resource: "https://docs.runink.org/river/user-guide/desktop/"
---

# The Runink River desktop (KDE Plasma)

The Runink River desktop is **KDE Plasma**, running on Wayland (the modern Linux display system) and dressed in Runink's colours: the Runink puppy on the boot menu and sign-in screen, a pasture wallpaper, and a River panel layout. The system adds its own theme on top of Plasma and changes nothing else about it. Plasma was River's desktop first, was replaced by a lighter desktop called DEsk in early December 2026, and was chosen again on 2026-12-11 because Plasma has a much larger community behind it. Notes written about DEsk no longer apply.

> **Status, 2026-12-12: chosen, not built or tried yet.** The desktop change is in the source tree, but no image has been built with it and nothing has booted it. The last image that anyone started (2026-12-11) still has DEsk. How fast Plasma starts and runs next to DEsk, on the same machine, has not been measured, and the slowness that led to DEsk in the first place has not been shown to be fixed. The first signed release has not been cut either ([Releases and versions](releases-and-versions.md)). Everything below describes what the packages and settings in the source tree are set up to provide.

## Wayland only

Plasma runs only as a Wayland session. There is no X server and no X session to choose at the login screen. Programs that can only draw through X will not run. The packages that would let X programs run inside the Wayland session are not part of River by the owner's decision, and the change that lets Plasma install without them is still being built and has not been tried.

## Signing in

The login screen is `greetd`, a small login manager, showing a graphical greeter (`gtkgreet`) in a minimal compositor called `cage`. After you sign in it starts the Plasma session. Sign in with the account the installer made. It uses the keyboard layout you picked in the installer. The login is handled with `elogind` and `dbus`, not systemd ([Services with s6](../admin-guide/services-s6.md)). The KDE wallet is set up to unlock with your login password. "Switch User" is not available, because it needs a login manager that offers a second login screen and `greetd` does not.

## What you get

| Job | Program |
|---|---|
| Desktop, panel, launcher and settings | KDE Plasma, with System Settings |
| Web | Firefox, with policies set by the system |
| Terminal | Konsole, the only terminal on River |
| Files, documents, images, archives | Dolphin, Okular, Gwenview, Ark (KDE applications that start only when opened) |
| Screenshots | Spectacle |
| Ask Runink River | A panel widget for the on-device assistant. Voice is not available yet: reading an answer aloud works on its own in a test virtual machine, but spoken answers through the assistant and dictation with a microphone have not been shown to work end to end. Answers appear in one piece, not word by word. How fast the assistant answers on a computer with no GPU has not been measured on real hardware. See [The install-guide assistant](install-guide-assistant.md). |

The KDE applications come from the image's developer layer, so a build without that layer will not have them.

## Common tasks

- **Connect to a network.** Plasma's network applet and System Settings use NetworkManager. From a terminal, `nmcli` and `nmtui` do the same: [Networking](../admin-guide/networking.md).
- **Sound.** PipeWire (the audio system) runs as your own user services under s6. Plasma's volume applet sets the volume and the devices.
- **Displays.** System Settings has the display page.
- **Memory sticks and external disks.** `udisks2` handles mounting, and the Plasma password prompt asks for your password when it is needed.
- **Bluetooth.** The `bluetoothd` service runs, and Plasma's Bluetooth applet pairs devices. `bluetoothctl` does the same from a terminal.
- **Printers.** The `cupsd` print service runs, and `avahi` finds network printers on the local link. System Settings has a printers page. Printers that need no driver, such as modern network printers, work without extra software.
- **Shut down, restart, sleep.** `elogind` handles the power key, the lid and the desktop's power actions.
- **Keyboard layout and language.** See [Keyboard and language](../admin-guide/keyboard-and-language.md).

## What is not here

- No X11 and no Xwayland: only the Wayland session.
- No SDDM and no Plasma login manager: `greetd` is the login screen.
- No app store and no Flatpak: software comes from `pacman` ([Updates](../admin-guide/updates.md)).
- No "Switch User".
- No screen reader has been set up or tried.

## Under the hood

The session runs on s6 through elogind and dbus. KWin, Plasma's compositor, takes the screen and input through logind, and portals (`xdg-desktop-portal` with the KDE backend) provide screen sharing and file pickers. Plasma's own polkit agent shows password prompts for actions such as mounting a disk, and KDE applications ask through it. The Runink theme package styles the login screen, the splash, the wallpaper, the panel and the assistant widget. More: [Architecture](../developer-guide/architecture.md).
