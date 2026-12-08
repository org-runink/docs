---
type: Guide
title: "Voice"
description: "Administrator page for voice: PULSE's spoken output (voice-overs, read-back, podcast audio, calls) comes from the platform's shared speech service, and what happens when it or ffmpeg is unavailable."
tags: [pulse, admin, channel-system-setup]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Channel & System Setup"
x-runink-order: 20
resource: "https://docs.runink.org/pulse/docs/admin-guide/setup/voice/"
---

# Voice

For the administrator. Everything PULSE says aloud comes from the platform's
shared speech service: the voiceover on Reels and Stories PULSE makes,
read-back in the app, podcast and audiobook audio, and calls.

Runink sets the speech service for your deployment; there is nothing to configure.

If the speech service is unreachable, a Reel or Story PULSE
makes is a silent video that says "no voiceover: speech service unavailable",
and the features that need speech say it is unavailable instead of returning
silence. Voice input depends on the platform's speech-to-text, which your
deployment provides.

Making a video also needs `ffmpeg` on the server (the backend image has it;
`FFMPEG_PATH` overrides the binary). Without it, the app says "video is not
available on this server".
