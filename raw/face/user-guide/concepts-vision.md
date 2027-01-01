---
type: Concepts
title: "Vision & CCTV"
description: "How FACE grades what a camera sees: the graded path, the live path, where each box came from, and the notes that explain an absence."
tags: [face, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 10
resource: "https://docs.runink.org/face/user-guide/concepts-vision/"
---

# Vision & CCTV

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE grades what a camera sees with the sovereign vision tier: whether a pallet, crate
or container door is damaged, how badly, and what it's made of. The camera surface is
`SurveillanceService`, with two paths that answer different questions.

| RPC | Path | Purpose |
| --- | --- | --- |
| `IngestSurveillanceFeed` | **Graded.** A pushed frame, or frames sampled from an RTSP/HTTP feed. | Grades the subject, with optional detection. |
| `DetectLiveFrame` | **Live.** One validated frame. | Quick boxes on a live view. No grade. |
| `GetEvidenceFrame` | Fetches the annotated frame an ingest retained. | Shows what was assessed. |

Camera connections are set up on **Settings › Integrations**, as described in
**Data sources**. A camera connection's card on **Ask** opens its live
view, with the feed already chosen.

## The graded path

1. **Frame grading.** FACE grades the inspectable subject in the frame: the object, its material, a `damage_grade` (`PRISTINE`, `DAMAGED`, `DEFECTIVE` or `DESTROYED`) and an estimated `damage_percentage`.
  - **A person is not a subject.** If the frame holds no inspectable object, `subject_object` is empty, and every grade field is a no-finding, not a low score. People never appear in `objects`.
2. **Per-object results.** `objects` (`DetectedObject`) lists every inspectable object with its own box. `class_vocabulary` names the label set in use (for example `runink.coldchain.v1`). `label_in_vocabulary` is optional: when it's absent, the label wasn't checked.
3. **Instance detection.** This step is off by default. When it is switched on, FACE returns one box per instance of the graded class, and `frames_detected` reports how many frames were looked at.
  - When a live detector has already boxed the graded objects one instance at a time, this step is skipped, and `detection_note` says so.

### Where each box came from

`DetectedObject.box_origin` (`BoxOrigin`) names the stage that produced each box:

| `BoxOrigin` | Source |
| --- | --- |
| `VISION_GRADING` | The grading step. The weakest source, because grading answers at scene level. |
| `VISION_DETECTION` | The instance detection step. |
| `REGION_CLUSTERING` | Region proposals: geometry only, with no label or grade. |
| `LOCAL_DETECTOR` | The live detector. |
| `CATALOG_SEARCH` | The catalogue search: a centre crop or tiles matched to a catalogue item although no detector proposed it. It carries no detector label. |

A box from the live detector carries `detector_label`, `detector_label_set` and an
optional `detector_confidence`. These fields are informational. Material, grade and
damage figures come only from the grading step.

### Notes that explain an absence

Three response fields explain gaps. An empty object list is also what a correctly
empty yard looks like, so these fields are how a reader tells the cases apart.

- **`localisation_note`**: why findings arrived without boxes.
- **`detection_note`**: what the live detector did. It is never empty.
- **`evidence_note`**: why no annotated frame was retained. Retention is off unless an operator sets a window.

## Other camera calls

`SurveillanceService` also offers calls that read a frame against your item master or a scene: `IdentifyItem` (a code, label text or a class that names one item, otherwise unresolved, never a nearest guess), `ReadVitrineScene`, `AnalyseStorageArea` and `AnalyzeFleetFrames` (each suggestion cites the frame that shows its reason; nothing is recorded and no route is planned), `RecognizeStream` and `RecognizeRegion` (recognition on the managed runner), and `GradeEvidence` (runs on the managed runner and is metered). A box called "person" is dropped on arrival and never cropped.

## Coordinates

- **Coordinates are normalised.** Every box on the wire is 0 to 1 of the frame's width and height, so a client can draw it at any size.
- **Frames are resized before grading.** The `0` setting disables resizing. Leave the default unless support asks you to change it.

## The live path

`DetectLiveFrame` returns boxes for one frame, quickly. Its response has no field
for a grade, percentage, material or classification, so a live call never carries a
verdict.

`detection_latency_micros` reports the processing time per frame. It isn't a
round-trip time or a frame rate.

**A live call is not stored as a result.** It writes no evidence frame or sighting.

## Aggregating sightings

`MaterialAnalyticsService.AnalyzeMaterialQuality` folds graded ingests into
distributions by material, class and damage grade over a time window:

- **Every count is a count of sightings,** meaning one object in one frame in one ingest. It is never a count of things.
- **Ungraded is not pristine.** Ungraded sightings are counted separately.
- **A comparison needs a baseline window.** A delta appears only when a baseline window is supplied.
- `corpus_scanned` and `corpus_durable` say whether data was actually read and whether it survives a restart.

## Reading the results

- **A grade and a damage percentage are estimates** from the image. They aren't a physical inspection.
- **A box may not be on the right object.** `detection_note` reports which stage ran, not whether it was correct.
- **A retained evidence frame shows the reviewer what was assessed.** It isn't a forensic artefact.
