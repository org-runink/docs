---
type: Guide
title: "Live Sensors, OCR Forms, Customs/eBL & Voice TTS"
description: "Connecting always-on MQTT sensors, reading photographed forms into fields and tables, what FACE does and does not do for customs and electronic bills of lading, and the voice engine of the calling agent."
okf_version: "0.3"
updated: "2026-12-06"
tags: [face, sensors, mqtt, ocr, customs, orpheus-tts]
x-runink-product: face
x-runink-guide: user-guide
x-runink-order: 7
x-runink-group: "User Guide"
resource: "https://docs.runink.org/face/docs/user-guide/live-sensors-ocr-and-voice/"
---

# Live Sensors, OCR Forms, Customs/eBL & Voice TTS

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

## Live Sensors & Telemetry

An MQTT connection in FACE normally listens only while a fetch runs: the fetch
opens a clean broker session, collects for its window, and closes it. Anything
published between fetches is never heard. A connection marked **always-on**
keeps a persistent broker session open instead, so the broker queues for FACE
while it reconnects and a 03:12 excursion is not missed.

### What happens to a reading

1. The broker session (MQTT 3.1.1 or 5, QoS 1, persistent session) receives the message.
2. The message is written to an encrypted on-disk spool for that connection
   (sealed with the instance's at-rest key) and only
   then acknowledged to the broker. **The spool append is the acknowledgement**. If
   FACE's sinks are slow, the spool holds the backlog.
3. The spool is drained, in order, into the ingest pipeline: decoder, dedupe,
   then the sinks — the append-only readings log (`<FACE_APPFS_DIR>/ingest/log`,
   one JSON line per reading, files 0600 in a 0700 directory) and FACE's own
   working set. A reading the log cannot store (a full disk or quota) still
   reaches the working set, marked *not on record*.
4. Each reading becomes a `SensorReading` field for field, keeping whose clock
   timed it (`device`, `gateway`, or only `received`) and the source's own
   quality word. The measured clock skew, the decoder and the payload hash ride
   along as attributes.
5. The working set feeds the existing derivers — the cold chain (the
   cold-chain twin, the temperature-excursion document) and, for readings an
   operator marks as equipment condition, the maintenance twin and the
   equipment limit-approach document (see
   [Equipment readings](#equipment-readings-vibration-current-runtime)) —
   and the online detectors score every
   reading that states a value.

Nothing is guessed on the way: a payload no decoder can read is kept raw and
counted by reason, never coerced into a reading; a reading with no value is
never scored or drawn as 0.

### Enabling always-on for a connection

Set these properties on an existing MQTT connection (**Settings › Integrations › Data sources**, or the connection manifest). Broker URL and topics come from the connection's MQTT
settings, exactly as for a fetch.

| Property | Required | Meaning |
|---|---|---|
| `runink.ingest.always_on` | yes | `true` holds the broker session open. Remove it (or set `false`) to go back to fetch-only; the session stops within ~30 s. |
| `runink.ingest.decoder` | no | Payload decoder: `json` (default), `cayenne-lpp`, `dragino-lht65`, `milesight-em300-th`, `sparkplug-b`. Sparkplug-B topics (`spBv1.0/…`) are recognised without it. |
| `runink.ingest.envelope` | no | `chirpstack` to unwrap a ChirpStack v4 uplink first. |
| `runink.ingest.device_topic_segment` / `runink.ingest.asset_topic_segment` | no | 1-based topic level that names the device / the asset (`site/dock3/probe-17` → device segment 3). Not set = not inferred. |
| `runink.ingest.client_id` | no | Stable MQTT client id. Default `face-ing-<connection id>`; it deliberately differs from the fetch's id, because two clients with one id evict each other. |
| `runink.ingest.password_file` | if the broker needs a password | Absolute path to a 0600 file holding the password. Read at every reconnect, never copied. |
| `runink.ingest.ca_file`, `runink.ingest.cert_file`, `runink.ingest.key_file` | for TLS / mTLS | Absolute paths; the key file must be 0600. `insecure_skip_verify` is refused for an always-on session. |
| `runink.ingest.expected_interval_seconds` | no | The feed's cadence. Stated, it drives the gap check and the missed-heartbeat view instead of the learned interval. |
| `runink.ingest.band.<metric>` or `runink.ingest.band.<device>/<metric>` | no | An operator band: `min=2;max=8;source=contract 4711 §3.2`. A band with no `source` is refused. |
| `runink.domain` | no | Which derivers the connection's readings feed: `telemetry` (the default for MQTT: the cold chain) or `equipment` (asset condition). The same property and meaning as on every other FACE connection. |
| `runink.ingest.equipment_topics` | no | Comma-separated MQTT topic filters (`+`, `#`) whose readings are equipment condition, for one broker session carrying both reefers and machines: `plant/+/vibration, plant/+/current`. Wins over `runink.domain` for the topics it names. |

**Credentials.** A broker password kept in FACE's sealed credential store (the
same envelope-encrypted bundle a fetch uses, keys `password`, `mqtt_password`,
`api_key` or `token`) is used directly. The session asks the store for it at
**every** (re)connect, in memory, through a password hook. A rotated password therefore takes effect on the next
reconnect without a restart. The password is never written to disk, never put
in an environment variable and never logged, and the session fingerprint names
only the credential *source*, never the value. Ingest health shows the source
(*Password in the sealed store*). If the bundle exists but cannot be opened
(wrong key, corruption, the store is down), the session is **refused** with that
reason rather than started without a password. A bundle that loses its password
later makes each reconnect fail with that reason. `runink.ingest.password_file`
still works and wins over the sealed store. Nothing is ever read from
environment variables.

The always-on path runs on the control plane only, and only when the instance
has its at-rest key (`TIDE_ENVELOPE_KEK`); without it, the spool would hold
customer payloads in the clear, so the path does not start and the Live
sensors page says nothing is listening.

### Full disks and quotas

The readings log and the spools are separate stores, and FACE measures the free space of each. A full store is an operating condition, not a crash. A write error (`ENOSPC`, `EDQUOT` or any other) never panics,
blocks or stops FACE, and the node keeps serving.

**The broker acknowledgement follows the SPOOL, never the readings log.** This
is deliberate; do not "simplify" it into ack-after-log. If the ack waited for
the log, a full log would refuse every message. The broker would then redeliver
it on every reconnect, and the session would loop for as long as the disk stayed
full. So:

| What is full | What happens |
|---|---|
| **The readings log** | The message is still spooled and acknowledged. Its readings still reach the working set, the derivers and the detectors, marked *Not on record* in Live and counted as `readings_not_persisted` in Ingest health. The partial line is cut, so the log never holds a torn record. Persistence degrades and the MQTT session does not stall. |
| **The spool** | **Nothing is dropped.** The spool runs with the `Reject` policy at its 512 MiB per-connection cap, and a full disk or quota (`ErrDiskFull`) never drops spooled records either. The message is **not** acknowledged: the persistent broker session keeps it, and the session backs off (1 s doubling to 60 s), with no hot loop. Because it was never accepted, the message does not reach Live and is **not** counted as *not on record*. It is redelivered once space is freed. A full disk or quota shows the spool as *Full* in Ingest health, with used / limit. Reaching the cap is back-pressure, visible as spool depth, not a store failure. A spool stopped by a failed fsync is reopened at the next reconcile. |

*Not on record* therefore only ever means that the readings log was full while the spool was healthy.

Recovery is automatic. The first write that succeeds after space is freed
clears the state.

How a full store is reported:

- **Ingest health › Storage**: state, reason, error, since when, failed-write
  count, and used / limit (for example *log 63.2 / 64.0 GiB*).
- **Logs**: one line when a store starts failing or changes reason, then at most
  one a minute while it stays failing, and one when it recovers.

### Equipment readings (vibration, current, runtime)

Machines report on the same brokers as reefers, so the always-on path feeds
the **equipment** derivers too: the maintenance twin and the equipment
limit-approach document see the continuous series, not the last fetch window.
Which derivers a reading feeds is the operator's statement on the connection,
never a guess from a metric name:

1. its topic matches `runink.ingest.equipment_topics` → equipment;
2. else the connection's `runink.domain` (`equipment` or `telemetry`);
3. else telemetry, the MQTT default and what every live reading fed before.

A connection tagged with any other domain feeds neither: its readings stay on
the Live sensors page and in the readings log.

Nothing about the reading changes on the way. The unit is the one the payload
named (none named, none shown); no band or limit is added. The equipment
derivers read only the limits the feed states in the payload
(`alarm_c`, `trip_c`, `replace_below_pct`, `baseline_mm_s`, `nominal_bar`, kept
verbatim as attributes by the JSON decoder), and a channel that states none
yields no document. A metric named `temperature` (or a reading that states a
band) is the cold chain's, as everywhere else in FACE: name a motor or bearing
temperature `bearing_temperature`, not `temperature`.

### The broker's backlog (where the chain ends)

```
device -> broker (persistent session) -> FACE spool (Reject) -> readings log
```

When FACE stalls or its spool is full, the backlog stays in the broker, and
**the chain ends at the broker**: past its memory limit it refuses new
messages, and those uplinks are lost. That is intended behaviour, and it is
why **the alert belongs at the broker queue filling** (hours of warning), not
only at FACE's disk full.

**Ingest health › MQTT broker** reads the metrics sidecar deployed beside the broker:

- **Broker backlog X of Y**: the broker's heap of its memory limit, *Warning*
  at 50 %, *Critical* at 80 %. Until the broker reports its heap: *not
  measured yet*, never 0.
- **Uplinks lost at the broker: N**: connections the broker cut at its limit.
  An upper bound, since a device may resend a refused message. **Any increase
  since your last view is Critical**; losses before your last view and none
  since are a *Warning*. The counter does not exist until the sidecar is
  reading the broker log: *not measured*, never 0.
- **Not deployed**: FACE has no metrics address (`FACE_MQTT_BROKER_METRICS_URL`
  is unset), so no broker is known here. **Unreachable**: the address is set
  and the read failed. **No fresh numbers**: the sidecar answers but the broker
  has gone quiet; the figures are its last.

`FACE_MQTT_BROKER_METRICS_URL` is set by the deployment.

### Where to look

**Live sensors** (`/live_sensors`), opened from a sensor connection's card on **Ask**
(`?connection=` narrows it to that connection); it is not a rail entry:

- **Live** — one row per device and metric: the latest value (or "no value
  stated"), a sparkline of stated values over the band, the band state
  (*in band*, *out of band*, or *no band stated* — never collapsed into "in
  band"), the data age measured from receipt, and whose clock timed it.
- **Findings** — the candidate findings, with acknowledge / dismiss.
- **Ingest health** (instance admins) — the **MQTT broker** first (backlog
  X of Y, uplinks lost at the broker; see above), then **storage**: the readings log and the
  spools, each with its state (*OK*, *Nearly full* at 90 % of its limit or more,
  *Full*, *Write error*), used / limit, and while failing since when and why;
  then each subscription's state and last error, decode failures by reason, sink lag ("not measured" until data
  flows), spool depth and oldest queued age, and devices whose heartbeat is
  overdue.

### What "candidate" means

A finding is a **candidate for human review**, raised by one of the online
checks: spec band, robust z (median/MAD), CUSUM, EWMA, rate of change, stuck
value, or gap. It is **advisory**:

- It never acts. No set point is changed, nobody is paged, nothing is sent.
- It appears on **Actionable Twins** as a card whose only content is the finding.
  The card is advisory: approving it is refused, and **rejecting it dismisses
  the finding**. The card carries no email, invite or ERP update and charges
  nothing to the dashboard total.
- It names its method, its statistic and the threshold it crossed, with the
  evidence (for example *CUSUM S+ 6.2 > h=5 over 14 readings*). The statistic
  is not a probability and the severity (*just / well / far past threshold*)
  is only how far past the threshold it went.
- A band check runs only against a band stated by a record — the reading
  itself, with its source — or by an operator property naming its source. A
  series with neither gets no band finding at all; the learned checks still
  run and say so.
- A gap is missing data and is shown as missing, never as a value.

**Acknowledge** means "seen, worth acting on"; **Dismiss** means "not an
issue" and requires a reason. Both are recorded with the verified identity of
the person who decided; a decision that cannot name a person is refused.

**One finding, one state.** Dismissing a finding here and rejecting its
Twins card are the same decision. Whichever page acts first, the other shows
it (*Decided on Actionable Twins* / *Decided on the Live sensors page*), and the
decision log holds it once, under the decision id the finding carries. A
finding is decided once: repeating the same decision changes nothing and
writes nothing, and a different decision on a decided finding is refused with
who decided it, where and when.


## OCR Structured Forms

A photo attached on **Ask** (with the clip or the camera), or one of the first scanned
pages of an attached PDF (later pages are read for text only), is read into fields,
tables and checkboxes instead of one block of text. There is no separate OCR page: `/ocr` redirects to
Ask. The reading is shown with the fetch's attachments, where fields can be corrected
and exported. RPCs: `OCRService.ExtractStructured`, `SaveStructuredCorrections` and
`ExportStructured`.

### What is extracted

| Part | What it holds |
|---|---|
| `document_type` + evidence | The model's guess: bill of lading, packing list, invoice, delivery note, inspection/checklist form, or generic table, with the words on the page that show it. An unrecognised word stays *Not determined*. |
| `fields` | Label → value pairs (`Shipper`, `Date`, `SSCC`, `Total cartons`…), each with a page, a box, an agreement score and its provenance. |
| `tables` | Header rows and body rows of cells (text, row/col, row/col span, box). The column types (number, date, quantity+unit, identifier, text) are inferred by deterministic code from the body cells, not asked of the model. |
| `checkboxes` | Label + checked / unchecked / **unclear**. An ambiguous mark stays unclear. |
| `raw_text` | The local engine's (Tesseract) plain transcription: what `ExtractText` returns. It is kept beside the structure and shown on the *Plain text* tab of the reading. |
| `warnings` | Every problem found, with the ids of the fields/cells it concerns (those are highlighted on screen). |

**Input.** One JPEG or PNG: a camera photo or a picked file, sent as bytes in a
single unary gRPC-web call, or the name of a file already in the instance's
upload directory (resolved exactly as `ExtractText` resolves it).

**Boxes.** Every box is in the vision model's `bbox_2d` space: integers 0–1000 of the
page width and height, origin top-left. That space does not depend on the
image's pixel size, so the app draws a box over any rendering of the photo.
A box outside 0–1000 is dropped and reported (`box_out_of_range`), never clamped.

### How it works

1. The **sovereign vision tier** (the platform's inference plane, the same
   `VISION_REMOTE_URL`/`INFERENCE_REMOTE_URL` generator the camera uses) is
   asked for a fixed, pipe-delimited **TOON** structure. TOON is the platform's
   only model↔backend format. Pipes rather than commas, because form values are
   full of commas. The prompt forbids arithmetic, completion and translation.
   Nothing is sent to a third party.
2. The reply is decoded by a **strict decoder of its own**. It is
   not toon-go, because toon-go turns `0012` into `12` and cannot hold an
   18-digit SSCC. Every value stays the exact string the model wrote.
3. On a **schema failure**, the model is asked **once** more, with the
   validation error quoted. On a second failure, the result falls back to the
   plain transcription (`RAW_TEXT_ONLY`, warning `schema_fallback`).
4. **Deterministic checks** run over the result.
5. The local engine reads the same photo **independently**. Its words are the
   basis of each value's agreement score.

All of this shares one **3-minute** deadline. The retry is skipped (with a
`budget_exhausted` warning) when fewer than 30 s remain. The model sees a copy
downscaled to `FORMS_VISION_MAX_EDGE` (default **1280 px**; `0` disables it).
This is deliberately not the camera's `VISION_MAX_EDGE=448`, which would make
small print illegible. The local engine reads the original.

### The honesty rules

- **Model values are `MODEL_PROPOSED`** until an operator corrects or confirms
  them. A correction becomes `OPERATOR_CONFIRMED`, keeps the model's original
  value, and is attributed to the session's subject with a timestamp. A
  correction batch is written to an append-only table before the document row
  is replaced. A session with no subject cannot save a correction.
- **No cell is ever invented.** The backend only assigns ids and groups cells
  into rows. It never pads a row, fills a gap (`table_has_gaps` says there is
  one), merges, drops or recomputes a value. Syntax repair covers only things
  that are not values: code fences, `<think>` blocks, preambles, `- ` list
  markers, a trailing delimiter, a miscounted array length. The rows are kept
  as written and the miscount is reported.
- **A failed check is a warning, never an edit.** The checks are:
  - quantity × unit price = line total;
  - column sums against a stated total row, or against a "Total …" field whose
    label shares a word with the column header;
  - GS1 SSCC, GTIN and GLN, and ISO 6346 container check digits;
  - dates labelled as dates must parse. A day/month-ambiguous date such as
    `03/04/2026` is reported as ambiguous.

  The checks run again after every correction.
- **The score is agreement, not probability.** `score` is the share of a
  value's words that the local engine also read on the same photo. It is unset
  (*Agreement not measured*) when the local engine did not run or read fewer
  than 5 words. It is not calibrated, and the model's own certainty is never
  asked for or shown. A value with zero agreement gets a
  `not_in_local_transcription` warning.
- **Unavailability is said, not hidden.** No vision tier, a failed call, an
  exhausted budget or no local transcription each produce a named warning.
  When nothing could be structured, the screen says so and shows the plain text.

### Export

`ExportStructured` exports the **saved** document (the app disables export
while edits are unsaved):

- **CSV**: one table's grid, with header rows first and a spanning cell at its
  top-left position. With no table, it exports the fields as
  `key,value,source,score,page`. A value starting with `=`, `+`, `@`, a tab or
  a non-numeric `-` gets a `'` prefix (CSV-injection guard).
- **JSON**: the whole document with its provenance and corrections, values
  verbatim.

### Storage

Documents are stored in the tenant's append-only tables
`ocr_structured_documents` and `ocr_structured_corrections` (encrypted at rest). Row keys carry the tenant, so a document id from one tenant
never resolves for another.

### Limits

- **Handwriting**: the model may read it, but the local engine mostly will not,
  so handwritten values usually show *Agreement 0%* and a
  `not_in_local_transcription` warning. Check them against the photo.
- **Rotated or skewed photos**: nothing deskews the photo. Boxes follow the
  photo as taken, and a strongly rotated page reads poorly in both engines.
  Retake the photo square to the page.
- **Multi-page documents**: one image is one page. A source naming several
  images structures only the first (`multi_page_first_only`). A PDF attached on
  Ask has its first 10 scanned pages structured, one by one; later pages are read
  for text only.
- **Tables that cross the photo's edge** are reported (`table_cut_at_edge`)
  but not joined to their continuation.
- **Long tables** can exceed the model's reply limit (4096 tokens): you get
  `output_truncated` and possibly fewer rows than declared
  (`array_count_mismatch`).
- **Small print** below about 700 px on the photo's short edge gets
  `low_resolution`.
- **Arithmetic checks** find the quantity, price and total columns by their
  header words (English, Spanish, French, Portuguese). A table with other
  headers is not checked, and is not reported as consistent either.


## Customs and electronic bills of lading (eBL)

FACE drafts a customs manifest exception document for an import entry that is held,
rejected or short of documents, and compares bill-of-lading quantities in its Over,
Short & Damaged report. It has **no** electronic bill of lading support: it does not
connect to an eBL platform, read an eBL payload or hold or transfer title. See
**Supply Chain Digital Twin & Customs / eBL Workflows**.

## Voice engine of the calling agent

The calling agent speaks through a text-to-speech engine it reaches over HTTP, by default
Orpheus served on the same private network as the agent, so the agent's speech does not
leave your deployment. The agent posts the text to an chat-completions
`/v1/audio/speech` endpoint and plays back the audio. It is configured only by
environment variables:

| Variable | Default | Meaning |
| --- | --- | --- |
| `TTS_HTTP_URL` | a local `/v1/audio/speech` endpoint on the agent's private network | The speech endpoint. |
| `TTS_VOICE` | `tara` | The voice name sent in the request. |
| `TTS_MODEL_NAME` | `orpheus` | The model name sent in the request. |
| `TTS_API_KEY` | empty | An optional bearer token, used only when no caller key file is set. |
| `TTSD_CALLER_KEY_FILE` | unset | A file holding the agent's own key for the speech service. It is read on every call, so rotating the key needs no restart. If it is set but missing or empty, the call fails before anything is sent; it never goes out anonymously. |

**Status:** the engine client is built and unit-tested. The speech service itself is
deployed outside this repository, and the cockpit has no call screen of its own; calls
come from follow-ups. See [Voice and calls](/face/user-guide/voice-and-calls).
