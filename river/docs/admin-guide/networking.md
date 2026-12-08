---
type: Guide
title: "Networking with NetworkManager"
description: "Connect a Runink River machine with NetworkManager: wired and Wi-Fi from the command line, static addresses, IPv6-only networks, and the network-first step of the installer."
tags: [river, admin, networking]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 3
resource: "https://docs.runink.org/river/docs/admin-guide/networking/"
---

# Networking with NetworkManager

Runink River manages network connections with **NetworkManager**, a background service supervised by s6 (the init system, see [Services (s6)](services-s6.md)). You drive it with `nmcli` (command line) or `nmtui` (text menus); the desktop also ships NetworkManager's connection applet. This page covers the installer's network step, everyday connections, static addresses and IPv6-only networks.

## During the install: network first

Setting up the network is the first thing the live session does. Every outcome is valid: `online`, `lan-only` and `offline` all continue, because the install copies the live system from the stick and downloads nothing. The live session's tool is `river-netsetup` (automatic wired setup, Wi-Fi, static addresses, `nmtui` for anything else, or offline). It has a read-only check:

```bash
river-netsetup --check     # links, addresses, routes, DNS, gateway, internet over IPv4 and IPv6
```

The internet check is a plain TCP connection to port 443 of a well-known host; nothing is downloaded. Wi-Fi passphrases are never accepted on the kernel command line, because every local user can read it; use a configuration file with `sudo river-netsetup --config FILE`.

## On the installed system

```bash
nmcli device status                                  # interfaces and their state
nmcli device wifi list                               # Wi-Fi networks in range
nmcli --ask device wifi connect "Example Lab"        # asks for the passphrase
```

### Static addresses

```bash
nmcli connection modify "Wired connection 1" \
  ipv4.method manual ipv4.addresses 192.0.2.10/24 ipv4.gateway 192.0.2.1 ipv4.dns 192.0.2.53 \
  ipv6.method manual ipv6.addresses 2001:db8::10/64 ipv6.gateway fe80::1
nmcli connection up "Wired connection 1"
```

### IPv6-only networks

The default is dual-stack: IPv4 by DHCP and IPv6 by SLAAC or DHCPv6. On an IPv6-only network, turn IPv4 off for the connection so the machine does not wait for a DHCPv4 answer:

```bash
nmcli connection modify "Wired connection 1" ipv4.method disabled
```

## Firewall

The host firewall starts before the network and drops inbound traffic you have not opened. See [Firewall](firewall.md) for how to open a port.
