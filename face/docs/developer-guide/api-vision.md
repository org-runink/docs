---
type: API Reference
title: "CCTV, surveillance & documents"
description: "SurveillanceService (frame grading, item identification, recognition, evidence frames), ThermalVideoService, OCRService (documents, code, receipts) and the MaterialAnalyticsService contract."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 25
resource: "https://docs.runink.org/face/docs/developer-guide/api/vision/"
---

# CCTV, surveillance & documents

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Cameras, visual inspection and documents. A camera source is tested and described like any other
connection, through `ConfigService` (see
**Configuration, connections & runners**). In the FACE
app, a camera connection's live view (**Surveillance**) opens from that connection's card on
Ask. `SurveillanceService` grades frames on the sovereign vision tier,
detects objects quickly on live frames, keeps annotated evidence frames and streams events.
`MaterialAnalyticsService` is the planned aggregate over everything surveillance has seen (defined, but not served in the current build). `OCRService` reads text,
spreadsheet logic and source code out of documents.

Every stage that might not run says what it did in a `*_note` field. Show those notes. Do not treat an empty list as "nothing there".

## Summary

| Service | RPC | Kind | Purpose |
| --- | --- | --- | --- |
| SurveillanceService | **IngestSurveillanceFeed** | Unary | Grade a frame or feed with the vision model |
| SurveillanceService | **DetectLiveFrame** | Unary | Quick object detection on one frame |
| SurveillanceService | **GetEvidenceFrame** | Unary | Fetch a retained annotated frame |
| SurveillanceService | **TriggerSensorCueing** | Unary | Broadcast a cross-sensor cue event |
| SurveillanceService | **SubscribeTelemetry** | Server streaming | Stream surveillance events |
| MaterialAnalyticsService | **AnalyzeMaterialQuality** | Unary | Aggregate sightings by material, class and sensor |
| OCRService | **ExtractText** | Unary | OCR text from documents and images |
| OCRService | **ExtractExcelCode** | Unary | Formulas, macros and VBA from a workbook |
| OCRService | **ExtractCode** | Unary | Structure of a source-code file |
| OCRService | **ReadReceipt** | Unary | A paper receipt read into grounded fields |
| SurveillanceService | **IdentifyItem**, **ReadVitrineScene**, **AnalyzeFleetFrames**, **AnalyseStorageArea**, **GradeEvidence**, **RecognizeRegion**, **RecognizeStream** | Unary; `RecognizeStream` is bidirectional | See **Newer SurveillanceService RPCs** |
| ThermalVideoService | **AnalyseThermalClip**, **AnalyseThermalFrame** | Unary | Thermal video and live thermal frames |

Camera credentials sent to these RPCs (`access_key_id`, `secret_access_key`) are used for the
call only. The password is never echoed in a response.

## SurveillanceService

Full name `semantics.v1.SurveillanceService`.

Two paths answer different questions:

- ****IngestSurveillanceFeed**** grades what is in the frame, what it is made of and how damaged it is. It can take a while. It writes a lineage record and a sighting, may retain an evidence frame, and emits a telemetry event.
- ****DetectLiveFrame**** returns boxes quickly. It grades nothing and writes nothing.

### IngestSurveillanceFeed

```proto
rpc IngestSurveillanceFeed(IngestSurveillanceFeedRequest) returns (IngestSurveillanceFeedResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `INVALID_ARGUMENT` if the request carries no usable input: no valid `image_frame`, no `raw_ocr_payload`, and no frames from `feed_url`. An `image_frame` that fails validation is reported as `invalid image_frame`.

Inputs can be combined. The server uses:

- `image_frame`: one JPEG or PNG. It is validated before use.
- `raw_ocr_payload`: text already read at the edge.
- `feed_url`: frames sampled from a feed. `max_frames`: 0 or negative means 1, capped by the deployment's sweep limit.

FACE then grades the scene and names each inspectable object. People are never
subjects. A frame holding only people, or nothing inspectable, is **not assessed**: the grade,
classification, severity, remediation and damage percentage are all empty or zero, and that
means "no finding", not a low score. `objects[].box_origin` says where each box came from.

Each ingest also:

- records one sighting per object for **MaterialAnalyticsService**;
- emits a `DAMAGE_ASSESSMENT` telemetry event, or `DAMAGE_ASSESSMENT_NOT_PERFORMED` when the frame was not assessed;
- retains one annotated evidence frame, for the frame holding the worst object, **only** when the operator has configured a retention window. See `evidence_note`.

#### Request: IngestSurveillanceFeedRequest

| Field | Type | Description |
| --- | --- | --- |
| `sensor_id` | `string` | Which camera or sensor. Free text. Keys sightings and events. |
| `domain` | `string` | `LAND`, `AIR`, `MARITIME` or `CYBER`. With `AIR`, an aerial intruder is classified `UNAUTHORIZED_DRONE`. |
| `gps_coordinates` | `string` | Location, passed through to events. |
| `confidence_score` | `double` | The client's own confidence. Recorded in event metadata. It does not affect the grade. |
| `raw_ocr_payload` | `string` | OCR text from the edge. |
| `image_frame` | `bytes` | One encoded JPEG or PNG frame. |
| `feed_url` | `string` | RTSP or HTTP video feed URL, or a file source. |
| `max_frames` | `int32` | Frames to sample from `feed_url`. 0 means 1. Capped at the deployment's sweep limit. |
| `interest_mode` | `bool` | The frame is for store-interest counting (see [Store interest](/face/developer-guide/api-store-interest)). Such a frame shows customers and is never graded: the call is refused before any model is asked, and no evidence frame is ever retained for it. |
| `source_type` | **`CameraSourceType`** | What carried the camera: fixed, handheld, or a mobile platform. A separate dimension from how the frames arrived and from what was in them: every source goes through the same grading pipeline, and the source is recorded distinctly. Unspecified behaves exactly as a fixed camera. |
| `modality` | **`CameraModality`** | `visible` (default) or `thermal`. A separate attribute of the frames, not a source type of its own: any source type may be visible or thermal. |
| `component_id` | `string` | For a camera carried by a mobile platform, the id of the connected component the camera is bound to. |
| `component_position` | **`LatLon`** | The camera's own position when it took these frames, when a self-locating source stated it. |

#### Response: IngestSurveillanceFeedResponse

| Field | Type | Description |
| --- | --- | --- |
| `threat_detected` | `bool` | Whether the grading found a threat. |
| `classification` | `string` | For example `NO_THREAT`, `INFRASTRUCTURE_DAMAGE` or `UNAUTHORIZED_DRONE`. Empty when not assessed. |
| `threat_severity` | `string` | `SEVERE`, `HIGH`, `MEDIUM` or `LOW`. Empty when not assessed. |
| `suggested_remediation_action` | `string` | Suggested action. Empty when not assessed. |
| `damage_grade` | `string` | Worst object's grade: `PRISTINE`, `DAMAGED`, `DEFECTIVE` or `DESTROYED`. Empty when not assessed. Empty is **not** `PRISTINE`. |
| `ocr_text` | `string` | Readable text from the frames and the edge OCR payload. Never image data. |
| `frames_processed` | `int32` | Frames that were graded. |
| `damage_percentage` | `int32` | An estimate for the worst object, 0 to 100. 0 when not assessed. |
| `subject_object` | `string` | The inspectable object assessed, such as a pallet or container door. Empty means none: every grade field is then a no-finding. |
| `subject_material` | `string` | What the subject is made of. |
| `damage_box_x` | `float` | Worst object's box, as a 0 to 1 fraction of frame width. All four box fields zero means no localisable region. |
| `damage_box_y` | `float` | Box top, as a fraction of frame height. |
| `damage_box_w` | `float` | Box width fraction. |
| `damage_box_h` | `float` | Box height fraction. |
| `objects` | `repeated` **`DetectedObject`** | Every inspectable object, each with its own box. People are never listed. |
| `localisation_note` | `string` | Why there are no per-object boxes, when there are none. Empty when boxes are present or localisation did not apply. |
| `class_vocabulary` | `string` | The class set in use, for example `runink.coldchain.v1`. Empty only when there are no objects. |
| `frames_detected` | `int32` | Frames that were run through detection. `DetectedObject.frame_index` indexes these. It can differ from `frames_processed`. |
| `evidence_frame` | **`EvidenceFrameRef`** | The retained annotated frame. Absent is the normal case, because retention is off unless the operator configures it. |
| `evidence_note` | `string` | Why no frame was retained, when none was. |
| `detection_note` | `string` | What the detector did. **Never empty.** |
| `vision_outcome` | **`VisionOutcome`** | Before this field an unreachable vision tier and a frame holding nothing inspectable produced the same bytes: an empty subject, an empty grade. |
| `vision_note` | `string` | WHY there is no grade, in plain words, when vision_outcome is not ANSWERED: the readiness answer, the failed call's reason, or the deadline that could not afford a turn. |

### DetectLiveFrame

```proto
rpc DetectLiveFrame(DetectLiveFrameRequest) returns (DetectLiveFrameResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** `INVALID_ARGUMENT` if `image_frame` is empty or fails the same validation as `IngestSurveillanceFeed`.

One frame in, boxes out. The result is
returned to the caller and is not stored as a sighting, evidence frame or telemetry event. Every returned object has `box_origin: BOX_ORIGIN_LOCAL_DETECTOR`, a `detector_label`
and a `detector_label_set`. Its `label`, `material`, `damage_grade` and `object_class` are empty,
`damage_percentage` is 0 and `label_in_vocabulary` is absent. None of those is a finding, because
nothing on this path grades.

#### Request: DetectLiveFrameRequest

| Field | Type | Description |
| --- | --- | --- |
| `sensor_id` | `string` | Which camera. Used for logging only. |
| `image_frame` | `bytes` | Required. One encoded JPEG or PNG frame, as captured. |
| `wiring_check_only` | `bool` | A cockpit whose server has no detector must stop taking pictures — every live grab costs a shutter cycle and holds the camera the verdict needs — and still find out, slowly, when one is installed. |
| `stream_seq` | `uint64` | The sequence number of this message on the live camera stream (`GET /api/camera/live`, a WebSocket that carries these messages). |
| `language` | `string` | The operator's language ("en", "fr", "es", "pt"), as the chat's x-face-agent-language: the model's reading of a box is written in it. |
| `reason_track_id` | `uint32` | The operator tapped this tracked box: read it now, without waiting for it to be steady. |
| `interest` | `bool` | Whether store-interest analysis is on for this frame, as the operator's toggle says. |

#### Response: DetectLiveFrameResponse

| Field | Type | Description |
| --- | --- | --- |
| `objects` | `repeated` **`DetectedObject`** | One per detection, as described above. |
| `detection_note` | `string` | What the detection stage did. **Never empty.** |
| `detection_latency_micros` | `int64` | Processing time in the server, in microseconds. Use it to pace a capture loop, not as a frame rate. |
| `detector_wired` | `bool` | A deployment fact, stated as a field so a cockpit stops grabbing frames on it without parsing detection_note, which stays the words a person reads. |
| `codes` | `repeated` **`FrameCode`** | Barcodes read off the frame (QR, Code 128, EAN/UPC, DataMatrix), decoded in this process over the whole frame. |
| `code_reader_wired` | `bool` | Set on every answer, including a wiring check, so a cockpit whose browser has no reader of its own knows to keep sending frames. |
| `frame_width` | `int32` | The decoded frame's size in pixels, so the codes' pixel boxes can be normalised against the frame they were measured on. |
| `frame_height` | `int32` | Reported with `frame_width`. The decoded frame's size in pixels, so the codes' pixel boxes can be normalised against the frame they were measured on. |
| `stream` | **`LiveStreamFrame`** | Set only on a live stream's answers (internal/livecv): which frame this answers and what the tracker and the namer did on it. |
| `interest` | **`InterestFrame`** | Set only in store-interest mode: the per-zone counts of this frame and the blurred frame (InterestFrame.blurred_frame), the only picture of it that leaves the runner. |

### GetEvidenceFrame

```proto
rpc GetEvidenceFrame(GetEvidenceFrameRequest) returns (GetEvidenceFrameResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session. The frame must belong to the caller's tenant.
- **Errors:** `FAILED_PRECONDITION` if the deployment has no evidence store, or the frame is past its `retained_until`. `INVALID_ARGUMENT` for a malformed handle. `PERMISSION_DENIED` if the handle belongs to another tenant. `NOT_FOUND` if the frame is not available. `INTERNAL` if the stored frame cannot be read.

Returns the annotated JPEG an ingest retained, with FACE's boxes and labels drawn in. The raw
frame is never kept. A retained frame shows a reviewer what was assessed. It is **not**
forensically provenanced: nothing signs it or timestamps it against a trusted clock, and a drawn
box is FACE's own estimate, not proof.

`retained_until` is when FACE stops serving the frame. It is not a deletion. The stored object
stays until the storage lifecycle policy that the operator configures removes it.

#### Request: GetEvidenceFrameRequest

| Field | Type | Description |
| --- | --- | --- |
| `handle` | `string` | `evidence_frame.handle` from an ingest response. Opaque: do not build one. |

#### Response: GetEvidenceFrameResponse

| Field | Type | Description |
| --- | --- | --- |
| `annotated_frame` | `bytes` | The annotated JPEG. |
| `content_type` | `string` | Always `image/jpeg`. |
| `captured_at` | `google.protobuf.Timestamp` | When the source frames were ingested. |
| `retained_until` | `google.protobuf.Timestamp` | When FACE stops serving it. |
| `sensor_id` | `string` | The sensor it came from. |
| `boxes_drawn` | `int32` | Rectangles drawn on the image. 0 is a real answer. |

### TriggerSensorCueing

```proto
rpc TriggerSensorCueing(TriggerSensorCueingRequest) returns (TriggerSensorCueingResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `INVALID_ARGUMENT` if `source_sensor_id` or `target_sensor_type` is empty, or the target type is not one of `INFRARED_CAMERA`, `YARD_CCTV` or `PLC_CRANE_LOCK`.

Broadcasts a `SENSOR_CUE` telemetry event with severity `HIGH`. **No actuator is contacted**:
this service has no PTZ camera or PLC client. The status says a cue was *requested*.

#### Request: TriggerSensorCueingRequest

| Field | Type | Description |
| --- | --- | --- |
| `source_sensor_id` | `string` | Required. The sensor raising the cue. |
| `target_sensor_type` | `string` | Required. `INFRARED_CAMERA`, `YARD_CCTV` or `PLC_CRANE_LOCK`, case-insensitive. |
| `target_coordinates` | `string` | Where to cue. Passed to the event as `gps_coordinates`. |
| `alert_payload` | `string` | Free text, carried in the event's metadata. |

#### Response: TriggerSensorCueingResponse

| Field | Type | Description |
| --- | --- | --- |
| `cue_acknowledged` | `bool` | `true` once the event is broadcast. |
| `target_status` | `string` | `CAMERA_CUE_REQUESTED` for camera targets, or `CRANE_LOCK_REQUESTED` for `PLC_CRANE_LOCK`. The proto comment lists `CAMERA_CUE_ACTIVE` and `CRANE_LOCKED`, which the server does not return. |

### SubscribeTelemetry

```proto
rpc SubscribeTelemetry(SubscribeTelemetryRequest) returns (stream SubscribeTelemetryResponse);
```

- **Kind:** Server streaming. Available over native gRPC and gRPC-web.
- **Auth:** Bearer session.
- **Errors:** None of its own. The stream stays open until the client cancels.

Streams events as `IngestSurveillanceFeed` and `TriggerSensorCueing` produce them. There is no
replay, so only events after subscribing arrive. A second subscription with the same
`subscriber_id` replaces the first. Use a unique id per client session.

#### Request: SubscribeTelemetryRequest

| Field | Type | Description |
| --- | --- | --- |
| `subscriber_id` | `string` | Unique client or session id. Empty gets a generated id. |

#### Response: SubscribeTelemetryResponse

| Field | Type | Description |
| --- | --- | --- |
| `event` | **`TelemetryEvent`** | One event. |

### Newer SurveillanceService RPCs

All of these read frames you send; none stores an image of its own accord. Where a step needs the
vision model or a recogniser, the RPC probes that tier first and says so when it is down, rather
than waiting on it.

| RPC | Auth | What it does |
| --- | --- | --- |
| `IdentifyItem` | Writer, admin or service account | Which of your items is in this frame. One frame in, at most one item out, with the evidence that chose it, strongest first: a barcode equal to an item's EAN or SKU; text read off the frame that names an item; a closed-set vision question (exactly one listed SKU, or `NONE`) when the detector's class names several items; the one item a class names; and finally the same closed-set question over the whole frame. Otherwise it is unresolved: never a nearest guess. Request: `image_frame`, `sensor_id`, `detector_label`, the box (`box_x`, `box_y`, `box_w`, `box_h`), `ocr_text`, `local_only`, `search`. |
| `ReadVitrineScene` | Writer, admin or service account | What is in a shop window and roughly where. One photo (`image_frames`) or the keyframes of a short `clip` in; the items of the item master it establishes out, each with a window zone (eye level and front, sides, back and low) estimated from its box, and every region it could not name listed, never guessed. Records nothing. The answer's `visible_sku_ids` feed `FetchService/ProposeVitrine`. |
| `AnalyzeFleetFrames` | Writer, admin or service account | Reads vehicles, trailers, containers and loads in the frames and answers what can be transported and how, the cold-chain need (a temperature is stated only with a basis in a frame), what must move now, and what repeats, for the persona picked in Ask. Every suggestion cites the frame that shows its reason. Nothing is recorded and no route is planned here (`TwinsService/PlanFleetRoutes` does that). |
| `AnalyseStorageArea` | Writer, admin or service account | A warehouse or storage area analysed from its video: the same frame reading as `ReadVitrineScene`, then a zone map (bay and shelf level, estimated from the boxes), where each item is read, the arrangement counted over the frames, and ranked suggestions each citing its frame. A clip with no keyframe is refused. Records nothing. |
| `GradeEvidence` | Writer, admin or service account | After a grade, searches every active connected source (SQL tables with a matching column, found from the source's own catalogue and read with bound parameters; Kafka topics by key) for the keys the capture yields (matched SKU and EAN, codes read, shipment, ASN, order or PO numbers) and returns what the estate knows. A box graded damaged or defective is linked to its shipment by its label and scored from the data; a pending action card is drafted for a person to approve. A thermal frame, when given, is read per region. Runs on the tenant's managed runner and is metered; with no runner it refuses and says why. |
| `RecognizeRegion` | Any signed-in role | Names one region of one still against `look_items` on the managed runner: the local recognition step used by `IdentifyItem` and `ReadVitrineScene`. |
| `RecognizeStream` | Any signed-in role | Bidirectional stream. The app's live view is relayed to the managed runner, which detects, tracks and names each frame against `look_items` and answers in order. A process that is not a managed runner refuses: nothing recognises on the control plane. Native gRPC only. |

## ThermalVideoService

Full name `semantics.v1.ThermalVideoService`. Reads thermal video and single live frames with the
same reading a thermal still gets through `GradeEvidence` (per-region heat and a coarse heat grid,
radiometric or relative). It is pixel arithmetic only: no vision-model turn, no source search, no
action card.

| RPC | Auth | What it does |
| --- | --- | --- |
| `AnalyseThermalClip` | Writer, admin or service account | A thermal clip (MP4, MOV, WebM or Matroska, at most 48 MiB) read as keyframes at one a second. Request: `clip`, `sensor_id`, `file_name` (echoed back, never read). Response: `frames`, `notes`, `sensor_id`, `file_name`, `max_frames`. |
| `AnalyseThermalFrame` | Any signed-in role | One live frame, for a live view's overlay. Answers in milliseconds and leaves no record. Request: `frame` (`ThermalFrame`), `sensor_id`, `captured_at_unix_ms`. |

A video is 8-bit (false colour or grey), so every keyframe's reading is relative: hot and cold
spots against the frame's own range, never a temperature, and a heat grid's 0 to 1 is not
comparable from one keyframe to the next. Only a still that states its scale
(`ThermalFrame.scale`, `offset`, `unit`) can state degrees Celsius.

## MaterialAnalyticsService

Full name `semantics.v1.MaterialAnalyticsService`.

> **Not served in the current build.** The service and its messages are defined in
> `semantics/v1/material_eda.proto` and the role table lists the method, but the server registers
> no handler for it, so a call answers `UNIMPLEMENTED`. The sections below describe the contract
> in the protos. What the server does record today is the sightings themselves: every camera
> ingest, whether pushed from the app or pulled by a fetch, is captured once.

### AnalyzeMaterialQuality

```proto
rpc AnalyzeMaterialQuality(AnalyzeMaterialQualityRequest) returns (AnalyzeMaterialQualityResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session.
- **Errors:** `INVALID_ARGUMENT` if exactly one of `baseline_since` and `baseline_until` is set. `UNAVAILABLE` if the sighting corpus or the baseline window cannot be read.

Exploratory analysis over the sightings recorded by `IngestSurveillanceFeed`: which materials,
object classes and sensors were seen, and how their damage grades are distributed. A comparison
is returned only when you supply a complete baseline window.

**The unit is a sighting, not a thing.** A sighting is one object in one frame of one ingest,
so a multi-frame sweep can count the same object more than once. `totals.multi_frame_sweep_sightings` tells you how much of a result is exposed to that.

**Absent is not zero.** A sighting the vision tier did not grade is counted in
`ungraded_sightings` and nowhere else. Means and shares are `optional`, each ships with its
denominator, and they are absent when there is nothing to average.

Read `corpus_scanned` first. `false` means no scan happened, and every count is meaningless
rather than zero.

#### Request: AnalyzeMaterialQualityRequest

| Field | Type | Description |
| --- | --- | --- |
| `since` | `google.protobuf.Timestamp` | Window start. Unset means the corpus's retention floor. |
| `until` | `google.protobuf.Timestamp` | Window end. Unset means now. |
| `sensor_id` | `string` | Exact-match filter. Empty means no filter. |
| `connection_id` | `string` | Exact-match filter. |
| `object_class` | `string` | Exact-match filter on the class. |
| `material` | `string` | Exact-match filter. |
| `baseline_since` | `google.protobuf.Timestamp` | Baseline window start. Set it together with `baseline_until` to get a comparison. |
| `baseline_until` | `google.protobuf.Timestamp` | Baseline window end. |

#### Response: AnalyzeMaterialQualityResponse

| Field | Type | Description |
| --- | --- | --- |
| `corpus_scanned` | `bool` | Whether a corpus was actually read. |
| `corpus_durable` | `bool` | Whether what was scanned survives a restart. `false` means only this process's recent memory was read. |
| `corpus_note` | `string` | What was read and what it does not cover. Always set. |
| `window_since` | `google.protobuf.Timestamp` | Window actually folded, after clamping to retention. |
| `window_until` | `google.protobuf.Timestamp` | Window end actually used. |
| `totals` | **`SightingTotals`** | Totals over the window. |
| `by_material` | `repeated` **`SightingGroup`** | By material, `sighting_count` descending. No zero rows. |
| `by_object_class` | `repeated` **`SightingGroup`** | By class. |
| `by_sensor` | `repeated` **`SightingGroup`** | By sensor. |
| `comparison` | **`WindowComparison`** | Present only when a complete baseline window was sent. |
| `class_vocabularies` | `repeated string` | Every class vocabulary in the window. More than one means class counts are not comparable across the window. |

## OCRService

Full name `semantics.v1.OCRService`.

All three RPCs take an **`OCRDataSource`** and read the file or files it resolves
to. OCR runs locally in the deployment.

### ExtractText

```proto
rpc ExtractText(ExtractTextRequest) returns (ExtractTextResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** `INVALID_ARGUMENT` if `source` is missing. `UNAVAILABLE` if the OCR engine is not enabled in this deployment. `INTERNAL` if the source cannot be resolved to files.

OCRs every resolved file, PDFs and images, and joins the text with `--- Start File: <name> ---`
and `--- End File: <name> ---` markers. A file that fails is marked `--- Error Processing <name> ---`
and skipped.

#### Request: ExtractTextRequest

| Field | Type | Description |
| --- | --- | --- |
| `source` | **`OCRDataSource`** | Required. What to read. |

#### Response: ExtractTextResponse

| Field | Type | Description |
| --- | --- | --- |
| `text` | `string` | The combined text. |
| `confidence` | `optional float` | Mean word confidence reported by the OCR engine, weighted by words, over the files that stated one. **Absent** when no engine reported a confidence. Absent is not 0. |
| `metadata` | `map<string, string>` | `source_path`, `file_count`, `files_read`, `engine`, `method`, and `confidence_basis` when `confidence` is set. |

### ExtractExcelCode

```proto
rpc ExtractExcelCode(ExtractExcelCodeRequest) returns (ExtractExcelCodeResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** None as gRPC status. Failures return `success: false` with `error_message`.

Extracts formulas, macros, VBA modules and named ranges from a workbook.

#### Request: ExtractExcelCodeRequest

| Field | Type | Description |
| --- | --- | --- |
| `source` | **`OCRDataSource`** | The workbook to read. |

#### Response: ExtractExcelCodeResponse

| Field | Type | Description |
| --- | --- | --- |
| `result` | **`ExcelCodeResult`** | What was extracted. |
| `success` | `bool` | Whether extraction succeeded. |
| `error_message` | `string` | Why it failed. |

### ExtractCode

```proto
rpc ExtractCode(ExtractCodeRequest) returns (ExtractCodeResponse);
```

- **Kind:** Unary.
- **Auth:** Bearer session, writer, admin or service account.
- **Errors:** None as gRPC status. Failures return `success: false` with `error_message`, for example `Source is required`, `No files found at specified source`, or a visual document that should go to `ExtractText` instead.

Reads the **first** resolved file. With a `language_hint` other than empty or `auto`, it is parsed
as source code. Otherwise the type comes from the extension: images and documents are refused,
workbooks are treated as spreadsheet code, and anything else is parsed as source code.

#### Request: ExtractCodeRequest

| Field | Type | Description |
| --- | --- | --- |
| `source` | **`OCRDataSource`** | Required. What to read. |
| `language_hint` | `string` | Language to parse as. Empty or `auto` detects from the file. |

#### Response: ExtractCodeResponse

| Field | Type | Description |
| --- | --- | --- |
| `language` | `string` | Detected or hinted language. |
| `functions` | `repeated` **`CodeFunction`** | Functions found. |
| `classes` | `repeated` **`CodeClass`** | Classes found. |
| `imports` | `repeated string` | Imports found. |
| `raw_code` | `string` | The source text. |
| `metadata` | `map<string, string>` | Extraction metadata. |
| `success` | `bool` | Whether extraction succeeded. |
| `error_message` | `string` | Why it failed. |

### ReadReceipt

```proto
rpc ReadReceipt(ReadReceiptRequest) returns (ReadReceiptResponse);
```

- **Kind:** Unary.
- **Auth:** Writer, admin or service account.

Reads a paper receipt into grounded fields (merchant, date, currency, subtotal, tax lines, total,
payment method, line items) for the Ask field. The text comes from the device's own reader
(`recognized_text`, with card numbers already masked there) or from this instance's local engine
reading `image`. Every value is grounded: a value that is not in the recognised text is left unset
("not on the receipt"), never invented, and the totals are cross-checked into
`ReceiptTotalsCheck` rows, never edited. Card numbers are masked (last four kept) before the text
reaches the model, the response or a log. Nothing is stored.

| Request field | Type | Description |
| --- | --- | --- |
| `recognized_text` | `string` | Text from the device's own reader. |
| `text_engine` | `string` | Which engine produced `recognized_text`. |
| `image` | `bytes` | The receipt image, for the instance's local engine. |
| `filename` | `string` | The file's name. |

| Response field | Type | Description |
| --- | --- | --- |
| `receipt` | `Receipt` | The grounded fields. |
| `masked_text` | `string` | The text read, with card numbers masked. |
| `text_found` | `bool` | Whether any text was read. |
| `text_engine`, `structure_engine` | `string` | Which engines read the text and structured it. |
| `card_numbers_masked` | `int32` | How many card numbers were masked. |
| `ungrounded_dropped` | `int32` | Values dropped because they were not in the text. |
| `notes` | `repeated string` | What did not run, and why. |

## Messages

### DetectedObject

One inspectable object located in a frame.

| Field | Type | Description |
| --- | --- | --- |
| `label` | `string` | What FACE says it is, for example `pallet`. Empty on the live path. |
| `material` | `string` | What it is made of. Empty on the live path. |
| `damage_grade` | `string` | This object's grade: `PRISTINE`, `DAMAGED` or `DEFECTIVE`. Empty means not graded. |
| `damage_percentage` | `int32` | This object's estimated damage, 0 to 100. |
| `box_x` | `float` | Box left, 0 to 1 of frame width. |
| `box_y` | `float` | Box top, 0 to 1 of frame height. |
| `box_w` | `float` | Box width fraction. |
| `box_h` | `float` | Box height fraction. |
| `item_match` | **`ItemMatch`** | What this object is in your data. Unset when not requested. |
| `label_in_vocabulary` | `optional bool` | Whether `label` is in `class_vocabulary`. **Absent**: not checked, so show no mark. `true`: `object_class` is set. `false`: `object_class` is empty. |
| `object_class` | `string` | The class `label` resolved to. Set only when `label_in_vocabulary` is `true`. |
| `frame_index` | `int32` | Which sampled frame, 0-based. Meaningful only when `frames_detected` > 1. |
| `box_origin` | **`BoxOrigin`** | Which stage produced the box. |
| `detector_label` | `string` | The detector's class string. Informational. Empty when the detector did not produce the object. |
| `detector_label_set` | `string` | The label set `detector_label` comes from. Informational. |
| `detector_confidence` | `optional float` | The detector's score, 0 to 1, when it reported one. Informational. |
| `track_id` | `uint32` | The track this box belongs to on a live stream: the same object keeps the same id from frame to frame. |
| `look` | **`LookNaming`** | On a live stream: the nearest catalogue text for the crop. Unset when the class is not named by its look or its naming is still to come. |
| `reading` | **`ModelReading`** | FACE's model reading of a tracked box no catalogue item matched: asked once per track, once it is steady (or tapped), and LOOKING meanwhile. |

### EvidenceFrameRef

| Field | Type | Description |
| --- | --- | --- |
| `handle` | `string` | Opaque handle for `GetEvidenceFrame`. Not a URL. |
| `captured_at` | `google.protobuf.Timestamp` | When the frames were ingested. |
| `retained_until` | `google.protobuf.Timestamp` | When FACE stops serving it. Not a deletion time. |
| `boxes_drawn` | `int32` | Rectangles drawn. 0 is a real answer. |
| `frame_index` | `int32` | Which sampled frame was drawn on, 0-based. One frame is retained per ingest. |
| `width` | `int32` | Image width in pixels. |
| `height` | `int32` | Image height in pixels. |

### TelemetryEvent

| Field | Type | Description |
| --- | --- | --- |
| `event_id` | `string` | Event id. |
| `timestamp` | `google.protobuf.Timestamp` | When it happened. |
| `event_type` | `string` | `DAMAGE_ASSESSMENT`, `DAMAGE_ASSESSMENT_NOT_PERFORMED` or `SENSOR_CUE`. |
| `severity` | `string` | `SEVERE`, `HIGH`, `MEDIUM` or `LOW`. Empty for a frame that was not assessed. |
| `domain` | `string` | `LAND`, `AIR`, `MARITIME` or `CYBER`, from the ingest. |
| `description` | `string` | Human-readable summary. |
| `sensor_id` | `string` | Originating sensor. |
| `damage_grade` | `string` | Grade, when applicable. |
| `gps_coordinates` | `string` | Location. |
| `metadata` | `map<string, string>` | For assessments: `frames_processed`, `confidence_score`, `analysis_source`. For cues: `target_sensor_type`, `target_status`, `alert_payload`. |
| `damage_percentage` | `int32` | Estimated damage, 0 to 100. |

### ItemMatch

The answer to "what is this object in our data?". Defined in `catalog.proto`.

| Field | Type | Description |
| --- | --- | --- |
| `item` | **`ItemRef`** | The matched item. Unset on every response. |
| `basis` | **`MatchBasis`** | How the match was reached. |
| `confidence` | `optional float` | Unset on every response. |
| `evidence` | `string` | What justified the match: the alias that hit or the document that mentioned it. Empty when unresolved. |
| `queried_label` | `string` | The label that was looked up. |
| `stock` | **`ItemStock`** | The matched item's stock, when a source states it (ItemStock). |
| `stock_note` | `string` | Reported with `stock`. The matched item's stock, when a source states it (ItemStock). |
| `candidates` | `repeated` **`ItemRef`** | The items a detector class could mean, when it names more than one. Set with basis `UNRESOLVED` when a detector class is an alias of several items (a general detector calls every plush "teddy bear"): the label is ours, which item is not established. |

### ItemRef

| Field | Type | Description |
| --- | --- | --- |
| `sku` | `string` | Canonical identifier within the tenant. |
| `description` | `string` | Description. |
| `material` | `string` | Material. |
| `uom` | `string` | Unit of measure, for example `EA`, `PAL` or `CS`. |
| `aliases` | `repeated string` | Labels the item is known by. |
| `length_mm` | `double` | Length. 0 means unknown. |
| `width_mm` | `double` | Width. 0 means unknown. |
| `height_mm` | `double` | Height. 0 means unknown. |
| `weight_kg` | `double` | Weight. 0 means unknown. |
| `load_capacity_kg` | `double` | Load capacity. 0 means unknown. |
| `source` | `string` | Provenance of the entry. |
| `updated_at` | `string` | Last update. |
| `category` | `string` | The item's category in its source ("plush", "board game"), verbatim. |
| `ean` | `string` | The item's EAN-13 / EAN-8 / UPC as its source states it, digits only. |

### SightingTotals

| Field | Type | Description |
| --- | --- | --- |
| `sighting_count` | `int32` | Sightings in the window. |
| `ingest_count` | `int32` | Distinct ingests. |
| `sensor_count` | `int32` | Distinct sensors. |
| `ingests_with_no_sightings` | `int32` | Ingests that were read and held no inspectable object. |
| `grades` | **`GradeCounts`** | Grade distribution. |
| `vocabulary` | **`VocabularyCounts`** | Vocabulary tally. |
| `damage_percent_stated_sightings` | `int32` | Denominator of `mean_damage_percent`. |
| `mean_damage_percent` | `optional double` | Mean over stated sightings. Absent when none stated one. |
| `damaged_share` | `optional double` | Share of graded sightings that are not `PRISTINE`, 0 to 1. Absent when none were graded. |
| `multi_frame_sweep_sightings` | `int32` | Sightings from multi-frame sweeps, where one object may be counted once per frame. |

### SightingGroup

| Field | Type | Description |
| --- | --- | --- |
| `key` | `string` | The material, object class or sensor id. |
| `sighting_count` | `int32` | Sightings, not things. |
| `ingest_count` | `int32` | Distinct ingests that contributed. |
| `grades` | **`GradeCounts`** | Grade distribution. |
| `vocabulary` | **`VocabularyCounts`** | Vocabulary tally. |
| `damage_percent_stated_sightings` | `int32` | Denominator of `mean_damage_percent`. |
| `mean_damage_percent` | `optional double` | Mean over stated sightings. Absent when the denominator is 0. |
| `damaged_share` | `optional double` | Share of graded sightings that are not `PRISTINE`. Absent when none were graded. |
| `first_seen` | `google.protobuf.Timestamp` | First sighting. |
| `last_seen` | `google.protobuf.Timestamp` | Last sighting. |

### GradeCounts

The five graded buckets plus `ungraded_sightings` add up to the set's `sighting_count`.

| Field | Type | Description |
| --- | --- | --- |
| `pristine_sightings` | `int32` | Graded `PRISTINE`. |
| `damaged_sightings` | `int32` | Graded `DAMAGED`. |
| `defective_sightings` | `int32` | Graded `DEFECTIVE`. |
| `destroyed_sightings` | `int32` | Graded `DESTROYED`. |
| `other_grade_sightings` | `int32` | A grade string that is none of the four, reported rather than folded into a neighbour. |
| `ungraded_sightings` | `int32` | No grade stated. Excluded from every damage average. |

### VocabularyCounts

The three counts add up to the set's `sighting_count`.

| Field | Type | Description |
| --- | --- | --- |
| `in_vocabulary_sightings` | `int32` | Label in the class set. |
| `out_of_vocabulary_sightings` | `int32` | Label graded and not in the class set. |
| `not_asked_sightings` | `int32` | The classifier was not asked. Neither in nor out. |

### WindowComparison

| Field | Type | Description |
| --- | --- | --- |
| `baseline_since` | `google.protobuf.Timestamp` | Baseline window actually used. |
| `baseline_until` | `google.protobuf.Timestamp` | Baseline window end. |
| `current_since` | `google.protobuf.Timestamp` | Current window start. |
| `current_until` | `google.protobuf.Timestamp` | Current window end. |
| `baseline_sighting_count` | `int32` | Sightings in the baseline. |
| `current_sighting_count` | `int32` | Sightings in the current window. |
| `material_deltas` | `repeated` **`GroupDelta`** | One row per material present in either window. |
| `object_class_deltas` | `repeated` **`GroupDelta`** | One row per class present in either window. |

### GroupDelta

A key absent from one window has a real zero `sighting_count` there, because the window was
scanned. Its mean and share stay absent.

| Field | Type | Description |
| --- | --- | --- |
| `key` | `string` | Material or class. |
| `baseline_sighting_count` | `int32` | Baseline sightings. |
| `current_sighting_count` | `int32` | Current sightings. |
| `baseline_damage_percent_stated_sightings` | `int32` | Baseline denominator. |
| `current_damage_percent_stated_sightings` | `int32` | Current denominator. |
| `baseline_mean_damage_percent` | `optional double` | Baseline mean. |
| `current_mean_damage_percent` | `optional double` | Current mean. |
| `mean_damage_percent_delta` | `optional double` | Present only when both means are present. |
| `baseline_damaged_share` | `optional double` | Baseline share. |
| `current_damaged_share` | `optional double` | Current share. |
| `damaged_share_delta` | `optional double` | Present only when both shares are present. |

### OCRDataSource

| Field | Type | Description |
| --- | --- | --- |
| `type` | `string` | Where the file comes from, case-insensitive: `LOCAL` (a file already staged on the server, named by base name only, or a staged directory), `NETWORK` (fetched over HTTP from `host`, `port` and `path`), `SFTP`, `GCP_BUCKET` (bucket in `host`, object prefix in `path`) or `GDRIVE` (file id in `path`). Any other value fails. The proto comment also lists `SNOWFLAKE_METADATA`, which the server does not accept. |
| `path` | `string` | File path, object prefix or file id, depending on `type`. For `LOCAL`, only the base name is used. |
| `credentials` | `string` | Write-only. For `SFTP`, JSON with `user` or `username`, `password` and `host_key`; a host key is required when the server has no known-hosts file. For `GCP_BUCKET` and `GDRIVE`, service-account JSON. |
| `format` | `string` | `PDF`, `DOCX`, `PPTX` or `AUTO`. |
| `host` | `string` | Host for `NETWORK` and `SFTP`, or bucket for `GCP_BUCKET`. |
| `port` | `int32` | Port for `NETWORK` and `SFTP`. |

### ExcelCodeResult

| Field | Type | Description |
| --- | --- | --- |
| `formulas` | `repeated` **`Formula`** | Cell formulas. |
| `macros` | `repeated` **`Macro`** | Macros. |
| `vba_modules` | `repeated` **`VBAModule`** | VBA modules. |
| `named_ranges` | `map<string, string>` | Named ranges and their references. |

### Formula

| Field | Type | Description |
| --- | --- | --- |
| `sheet` | `string` | Sheet name. |
| `cell` | `string` | Cell reference. |
| `formula` | `string` | The formula. |

### Macro

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Macro name. |
| `code` | `string` | Macro code. |

### VBAModule

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Module name. |
| `code` | `string` | Module code. |

### CodeFunction

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Function name. |
| `parameters` | `repeated string` | Parameters. |
| `return_type` | `string` | Return type. |
| `body` | `string` | Function body. |
| `line_number` | `int32` | Line where it starts. |

### CodeClass

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Class name. |
| `methods` | `repeated string` | Method names. |
| `properties` | `repeated string` | Property names. |
| `line_number` | `int32` | Line where it starts. |

## Enums

### BoxOrigin

| Value | Meaning |
| --- | --- |
| `BOX_ORIGIN_UNSPECIFIED` | No known stage assigned the box. This is **not** "no box": check `box_w` and `box_h`. |
| `BOX_ORIGIN_VISION_GRADING` | The grading step. The weakest of the four. |
| `BOX_ORIGIN_VISION_DETECTION` | The instance detection step. |
| `BOX_ORIGIN_REGION_CLUSTERING` | A region proposal: "something is here", with no label or grade. |
| `BOX_ORIGIN_LOCAL_DETECTOR` | The live detector. Has `detector_label`. Never has a grade. |
| `BOX_ORIGIN_CATALOG_SEARCH` | The catalogue search: a centre crop or a 3x3 tile matched to a catalogue item although no detector proposed it. Has no `detector_label`. |

### MatchBasis

| Value | Meaning |
| --- | --- |
| `MATCH_BASIS_UNSPECIFIED` | Not set. |
| `MATCH_BASIS_SKU` | A SKU match. |
| `MATCH_BASIS_ALIAS` | An alias match. |
| `MATCH_BASIS_CORPUS` | A document match. `evidence` names the document. |
| `MATCH_BASIS_UNRESOLVED` | Nothing matched. |
| `MATCH_BASIS_EAN` | A barcode decoded off the frame equals the item's EAN. As strong as a SKU: the code is printed on the item. |
| `MATCH_BASIS_LABEL_TEXT` | Text read off the frame contains the item's name, or an alias no other item shares. |
| `MATCH_BASIS_VISION` | The detector's class names several items and the vision model, shown a crop and only those items, chose one by its SKU. A closed-set choice, not a recognition: `candidates` lists what it chose among. |
| `MATCH_BASIS_LOOK` | Named by its look on the live stream: the crop is nearest this item's name, at or above a similarity floor and ahead of the next text by a margin, and not nearest a negative. A look, not a code: a lookalike gets the same answer. `DetectedObject.look` carries the numbers. |
