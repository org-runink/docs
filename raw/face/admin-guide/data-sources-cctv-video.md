---
type: Guide
title: "CCTV and video"
description: "Add an IP camera, NVR, ONVIF device, HTTPS feed, uploaded video file or device camera as a data source: the Video Stream card, what Test and the camera description report, how frames are validated, and what the Surveillance view shows."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/cctv-video/"
---

# CCTV and video

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

A camera is a data source in FACE. It can be an IP camera or NVR over RTSPS, an
ONVIF device over HTTPS, an HTTPS feed, a video file, or the operator's own device
camera pushing frames.

You add it in **Settings > Integrations > Data sources** with the **Video Stream**
card. On **Ask**, the connection's card then offers **Surveillance**, the live
feed, with that camera already chosen.

The connection's job is reachability and description. Frame analysis happens in
FACE's vision pipeline.

## Type spellings

`cctv`, `videostream` (the **Video Stream** card), `camera`. A fetch also routes
`webcam` connections to the camera path.

## Settings

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| Feed URL | `endpoint_url` | `rtsps://` or `https://`, or the absolute path of a video file inside the instance's capture directories. `rtsp://` and `http://` are refused because they are unencrypted. Do not put credentials in the URL. |
| User | `username` | Camera user name. |
| Password | `password` | Credential. It answers RTSP Digest (preferred) or Basic challenges, ONVIF WS-Security with a password digest, and HTTP Basic on an `https://` feed. It is never echoed, logged or written into lineage. |
| Max frames | `max_frames` | Frames sampled per extraction. `0` means the default of 1, not "none". The server caps it at 2 unless the deployment raises its sweep limit (never above 8). |
| Transport | `transport` | Stored as `tcp` or `udp`. The current server does not read it: RTSP is always spoken over TCP. |
| Device capture | `device_capture` | Marks a **push** source: the operator's device records frames and sends them to FACE. Leave Feed URL empty. |

A password in the URL's user-info part is deliberately ignored and never sent.

Cameras usually sit on site networks, so internal addresses are allowed by default.
Set `allow_internal_network` to `false` to forbid them. See [Networking and address policy](/face/admin-guide/data-sources-networking).

## Test

Select **Test** on the camera's row. A connection must be saved before it can be
tested. The probe depends on the endpoint:

| Endpoint | What Test does |
| --- | --- |
| `rtsps://` | A TCP connect to the camera (5 seconds). Without a port in the URL, Test dials 554, so state the port. |
| `https://` | One `HEAD` request, with HTTP Basic if a user is set. A `401` or `403` is reported as `feed rejected the credentials (HTTP …)`. |
| File path | Checks that the path is a regular file inside the capture directories. Every refusal gives the same sentence, so Test does not reveal what exists on the server's disk. |
| Device capture | Validates the configuration. There is no server endpoint to dial. `device_capture` together with a Feed URL is refused. |

A passing Test says the camera accepted a connection. It does **not** say that video
is being published or that a frame will decode.

## Files

A video file feed must be an absolute, clean path to a regular file inside the
instance's upload directory (`FACE_UPLOAD_DIR`) or the extra capture directories
named in `FACE_CCTV_CAPTURE_DIRS`. Symbolic links, directories and devices are
refused.

## What the camera says about itself

After a passing Test, the page shows **What this connection can see**. For a camera
it is the camera's own description:

| Endpoint | What is read |
| --- | --- |
| `rtsps://` | RTSP `OPTIONS` then `DESCRIBE` (`Accept: application/sdp`), within 15 seconds. One dataset per media track, with codec, clock rate and packetisation, and resolution and frame rate where the camera states them, including from H.264 parameter sets. The default RTSPS port is 322 when the URL names none. |
| `https://` (ONVIF) | ONVIF over SOAP 1.2: `GetSystemDateAndTime`, `GetDeviceInformation`, `GetServices` or `GetCapabilities`, `GetProfiles`, `GetStreamUri` for each profile and `GetVideoSourceConfigurations`. Each returned stream address is then described over RTSP in the same call. You type a host and a credential, and FACE finds the streams. |
| File path, device capture | Nothing to list. The page gives the reason. |

What a description does **not** establish:

- that video is being published (an NVR describes a channel whose camera is unplugged)
- that the codec will decode on this deployment
- that the scene is what you expect
- that playback will be allowed

ONVIF is read as Media ver10. A device that serves profiles only on Media2 reports
zero profiles, and the reason says so. FACE does not probe your network with
WS-Discovery and does not subscribe to events. Each camera is added by address.

## Snapshots

When a camera supports ONVIF `GetSnapshotUri`, FACE can fetch a still with one
authenticated `GET` instead of decoding video. Only the **path and query** from the
device's answer are used. The host and port stay the ones on your connection, so a
device cannot send FACE to another address. The response must validate as an image
and is capped at 12 MiB.

## Frames: two paths

| Path | RPC | What it does | What it leaves behind |
| --- | --- | --- | --- |
| Graded | `SurveillanceService.IngestSurveillanceFeed` (and a fetch's camera branch) | Samples or receives frames, then grades them: objects, material, damage, and evidence frames | One lineage record per ingest, evidence artefacts, observations |
| Live | `SurveillanceService.DetectLiveFrame` | One validated frame, bounding boxes only | Shown on **Surveillance**. Not stored as an observation or evidence |

A live answer carries `box_origin = BOX_ORIGIN_LOCAL_DETECTOR`, the detector's own
label, and no grade, material or damage fields. Its `detection_note` is never
empty. If no detector model is loaded on the server (`FACE_DETECT_ARTIFACT` unset
and none shipped in the image), the note says so instead of returning an empty
answer.

## Frame limits

- Accepted formats: **JPEG and PNG**. Anything else is refused with
  `unsupported image format "…" (only jpeg/png accepted)`.
- At most **12 MiB** per frame and **40 million pixels**, checked from the header
  before the image is decoded.

A camera connection has no tabular result of its own. A fetch reaches frames
through the camera path, not through a table read, and the connection says so if
asked to execute.
