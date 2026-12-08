---
type: Quickstart
title: "CCTV cameras"
description: "Connect a camera or NVR video feed (type cctv, shown as Video Stream): RTSP over TLS or HTTPS, a capture-directory file, or a client's own camera; settings, what the test and discovery prove, and what a fetch does with frames"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/streams/cctv/"
---

# CCTV cameras

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `cctv` (`videostream` and `camera` resolve to it). The Console card is **Video Stream**. A camera feed is not a table: FACE samples frames from it and assesses them with a vision model. A connection tells FACE where the feed is.

## Settings and credentials

| | Names |
| --- | --- |
| Settings | `endpoint_url`, `username`, `max_frames`, `transport`, `device_capture` |
| Credentials | `password` |

- `endpoint_url` is the feed: an `rtsps://` or `https://` URL, or a file inside the instance's capture directories. The username and password are separate fields on purpose, so the secret never sits in a URL that gets logged.
- `transport` is the RTSP transport, `tcp` (the default, which survives NAT and lossy links) or `udp`.
- `max_frames` is the number of frames sampled per extraction. 0 means the server default. FACE also caps it server-side.
- `device_capture` marks a push source: the Flutter app's own camera records frames and sends them to FACE. There is then no endpoint to dial, and `endpoint_url` must be empty. Setting both is rejected, because FACE could not tell which one you meant. The server cannot open a local camera itself.

## Transport security

- `rtsp://` and `http://` feeds are refused. Use `rtsps://` or `https://`.
- A feed with no scheme is read as a local file, and only inside the instance's capture directories (the upload directory plus any absolute directories listed in the `FACE_CCTV_CAPTURE_DIRS` environment variable of the server). Every other path is refused with one and the same message, so it cannot be used to map the server's filesystem.
- A fetch only passes `http`, `https`, `rtsp`, `rtsps`, `rtmp` and `rtmps` feeds on to the frame reader; other protocols are refused by name.
- Cameras are usually on private addresses, so internal addresses are allowed by default. FACE still blocks the metadata address and loopback. Set the property `allow_internal_network` to `false` on a camera that is on the public internet.

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** under **Files, documents & media**, select **Video Stream**.
3. **Details:** give it a **Connection name** and **Environment**, then **Feed URL**, **User**, **Max frames**, **Transport** and, for a client camera, **Device capture**. Enter the **Password** under **Credentials**.
4. **Runner**, then **Review**: keep **Test after saving** ticked and select **Test & save**.

## What the test proves

The test checks reachability and nothing more.

| Feed | What is checked |
| --- | --- |
| `rtsps://` | a TCP connection to the host (port 554 when none is given) succeeds |
| `https://` | a `HEAD` request gets an answer. A 401 or 403 is reported as rejected credentials. Other 4xx answers are not conclusive, because many cameras refuse `HEAD` but stream fine |
| a file | the file is a regular file inside a capture directory |
| device capture | nothing is contacted: the configuration is accepted and says so |

It does not decode a frame. It cannot tell you the stream is playable, the codec is supported or the camera accepts the credentials for RTSP.

## What discovery reads

For an `rtsps://` feed FACE sends an RTSP `DESCRIBE` and lists one dataset per media track, with the codec, clock rate and, where the camera states it, the resolution and frame rate (including from H.264 parameter sets). For an `https://` endpoint it asks whether the device speaks ONVIF. A device-capture connection and a file have no catalogue, and discovery says so.

A `DESCRIBE` does not establish that video is being published, that the stream will decode on this deployment, that the scene is what you expect, or that playback will be permitted. Only decoding a frame does that, and that happens at fetch time.

## What a fetch does

A camera connection has no tabular result. A fetch routes it to the CCTV extractor, which samples frames and assesses them with a vision model (the same path as `SurveillanceService.IngestSurveillanceFeed`). See **CCTV and video** for what is assessed.
