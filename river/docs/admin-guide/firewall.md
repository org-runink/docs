---
type: Security
title: "Host firewall (runink-fw)"
description: "Runink River's default-deny nftables firewall: what it lets in, how to open a port or SSH, forwarding for virtual machines and containers, and where dropped packets are logged."
tags: [river, admin, firewall]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Platform"
x-runink-order: 7
resource: "https://docs.runink.org/river/docs/admin-guide/firewall/"
---

# Host firewall (runink-fw)

`runink-fw` is the host firewall on every Runink River machine. It is a single nftables table, `inet runink_fw`, that covers IPv4 and IPv6 together and **denies inbound traffic by default**. An s6 service loads it before NetworkManager, sshd and the rest of boot, on the installed system and on the live USB medium, so there is no moment when the machine is reachable unprotected. It only replaces its own table, so other tools' nftables tables stay intact.

## What it lets in

Input is dropped unless it is one of these:

| Accepted | Rule |
|---|---|
| loopback | traffic on `lo` |
| replies to connections the machine opened | established and related traffic; invalid packets are dropped |
| ICMPv6 | neighbour discovery, router advertisements and path MTU need it |
| ICMPv4 essentials | echo request and reply, destination unreachable, time exceeded, parameter problem |
| DHCP replies | DHCPv4 (UDP 67 to 68) and DHCPv6 (UDP 547 to 546, to a link-local address) |
| mDNS, local link only | UDP 5353 to the link-local multicast groups, so printers on your LAN are found; a unicast packet to 5353 is dropped |
| ports you opened | the sets `open_tcp` and `open_udp` |
| interfaces you listed for forwarding | the set `forward_if` |

**SSH is closed by default**, although `sshd` runs. **Outbound traffic is open.** **Forwarding is dropped** unless you name an interface the machine may route for. Every dropped packet is logged to the kernel log with the prefix `runink-fw drop: ` (forwarded ones `runink-fw fwd drop: `), at most five a minute:

```bash
sudo dmesg | grep 'runink-fw'
```

## Managing it

```bash
sudo runink-fw list                 # the ruleset, its sets and counters
sudo runink-fw open tcp 8080        # open a port to everyone until the next apply
sudo runink-fw close tcp 8080       # close it again
sudo runink-fw apply                # reload the posture from its files
sudo runink-fw flush                # remove the table: NO firewall until the next apply
```

`open` and `close` change the running sets only. To keep a port open across reboots, list it in `/etc/runink/fw-open`, one per line (protocol and port, `#` comments allowed), then apply. This is also how you open SSH:

```text
# /etc/runink/fw-open
tcp 22       # SSH
udp 51820    # WireGuard
```

```bash
sudo runink-fw apply
```

## Forwarding for virtual machines and containers

To let the machine route for a VM network or a container bridge, put the interface name on its own line in `/etc/runink/fw-forward` and run `sudo runink-fw apply`. A listed interface is trusted in both directions: forwarding through it is accepted, and so is input arriving from it. List only interfaces whose other side you control.

## On the live medium

The live USB medium loads the same table from the first second. For its LAN-install pairing it also accepts three ports from IPv6 link-local sources only; an installed machine keeps those sets empty.

For how the firewall is ordered at boot see [Services and s6](services-s6.md); for host networking see [Networking](networking.md).
