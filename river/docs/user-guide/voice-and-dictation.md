# The River voice crates

## What they are

River ships three crates that let the desktop chatbot hear and speak, plus one that reads text
out of an image. All four run on this computer, offline, and all four are built as plain Unix
programs rather than a service you reach over the network.

| Crate | What it is |
|---|---|
| `river-listen` | The speech-to-text **engine**: Whisper-tiny on ONNX Runtime, one-shot `transcribe` over raw PCM on stdin. No daemon, no capture. |
| `river-dictate` | The speech-to-text **daemon**: owns the microphone, end-of-speech detection and the push-to-talk state machine, and uses `river-listen` as its engine. |
| `river-voice` | Local **text-to-speech**: a per-user daemon that speaks for the desktop chatbot only (Kokoro-82M through ONNX Runtime, espeak-ng as phonemizer, audio out through PipeWire). |
| `river-vision` | Reads the **text in a screenshot** (PP-OCR on ONNX Runtime). Not voice, and not image understanding — it is listed here only because it is often grouped with them. |

All four crate names are confirmed to exist in the River workspace. There is no separate
"river-speech" or "river-tts" crate.

## When you would use them, and when you would not

Use them when you want dictation or spoken replies on a River desktop with nothing leaving the
machine. `river-dictate` is what you want for interactive dictation; `river-listen` on its own is
for a caller that already has 16 kHz mono PCM and wants one transcript.

Do not use `river-vision` to describe a picture: it finds and reads lines of text and nothing
else — a chart, a drawing or a photograph yields little or nothing, and only English letters,
digits and punctuation are recognised (the recogniser has 95 characters). Do not use `river-voice`
to make arbitrary programs talk: only the desktop chatbot may make River speak.

## Turning them on and off

### river-voice (text to speech)

```
river-voice serve [-chatbot PATH]   run the daemon (the river-voice s6 user service runs this)
river-voice stop | skip             stop and clear the queue | stop only what is playing
river-voice mute | unmute           silence speech for this session
river-voice off | on                the one switch, remembered for this user
river-voice volume <0-100>          the volume, remembered for this user
river-voice hold [seconds]          quiet while a secret is typed; release ends it
river-voice release
river-voice status                  state, voices, engine
river-voice check                   verify the installed model against the lock
river-voice version
```

- **Default: off.** Voice stays off for a new user until they turn it on (`river-voice on`), and a
  settings file that does not say `enabled` is off too. Default volume **80**.
- Socket: `$RIVER_VOICE_SOCKET` if set and non-empty, else `$XDG_RUNTIME_DIR/river-voice.sock`,
  else `/run/user/<uid>/river-voice.sock`; mode `0600`.
- Models are installed at `/usr/share/runink-voice/kokoro`.
- Protocol limits: request at most **64 KiB**, text at most **4000** characters, queue at most
  **16** items, `hold` at most **600 seconds**.
- `RIVER_VOICE_NS=1` is set by the program on its own re-executed inner process. It is not an
  operator setting; do not set it yourself.

### river-dictate (speech to text daemon)

```
river-dictate serve [--model-dir DIR] [--socket PATH] [--threads N] [--allow-network]
river-dictate ctl listen|start|stop|cancel|status [--lang CODE] [--no-speech-ms N] [--socket PATH]
```

- Model directory default: `/usr/share/river-listen/whisper-tiny`.
- Socket default: `$XDG_RUNTIME_DIR/river-listen.sock`, mode `0600` inside a `0700` directory.
  With `XDG_RUNTIME_DIR` unset there is no default and `serve` refuses.
- `serve` refuses to start unless it is in an empty network namespace. `--allow-network` skips
  that check; the packaged service does not use it.
- Languages: `en`, `fr`, `es`, `pt`.
- Nothing records until asked: `listen` and `start` are the only ways in, and one recording at a
  time — a second is `busy`.
- Non-configurable defaults of the capture/VAD state machine: 15 pre-roll frames, 10 tail frames,
  a recording under 1600 samples is not sent to the engine, an uncollected push-to-talk recording
  is dropped after **30 s**, noise floor learned from the first 200 ms, 0.8 s of silence ends
  speech, and the model's 30 s is the hard limit.
- `--threads N` and `--no-speech-ms N`: NOT DOCUMENTED - needs an owner decision (no default is
  stated in the source for either; `no_speech_ms` appears as `6000` in the protocol example only).

### river-listen (engine, standalone)

```
river-listen transcribe --model-dir DIR [--lang CODE] [--threads N] [--rate HZ] < audio.raw
```

Input is s16le 16 kHz mono PCM on stdin, up to 30 s; output is one JSON line. Exit code 0 on
success (text may be empty for silence), 1 on error, 2 on usage. There is no resampling: a caller
recording at another rate must convert first. `--model-dir` is required.

### river-vision (text in an image)

```
river-vision read [--model-dir DIR] [--threads N] [--seconds N]    the image on stdin
river-vision check [--model-dir DIR]                               models match the lock
river-vision version
```

- Model directory default: `/usr/share/river-vision/ocr`.
- Input is a PNG or JPEG on **stdin, never a path**; output is one JSON object on stdout
  (`{"ok":true,"width":…,"height":…,"format":…,"lines":…,"truncated":…,"text":…}` or
  `{"ok":false,"error":…}`). Exit 0, or 1 on refusal/failure, or 2 on a bad command line.
- Built-in refusal limits: at most **8 MiB**, **12 megapixels**, longest side **8192** px,
  shortest side **16** px, **30 s** deadline, **200** lines, **6000** characters of text.
- Built without the model feature, the crate reads nothing and answers
  `reading images is not available in this build or install`.

### Packaging

`river-dictate`, `runink-voice-rs` (which ships `river-voice` and its s6 service) and
`river-vision` are Arch-style packages listed in the River ISO profile's root package list, and
the per-user s6 services (`/etc/s6/user-sv/river-dictate`, `/etc/s6/user-sv/river-voice`) are
enabled through the profile's user-services list. `river-listen`'s own model is **not** in the
image and no package builds it yet.

## What they store, and where

- **river-voice** writes exactly one file: `$XDG_CONFIG_HOME/river-voice/settings.json` (or
  `$HOME/.config/...`), mode `0600` in a `0700` directory, holding the on/off switch, the volume
  and the default voice. **No text and no history.** It is a plain JSON file — not encrypted.
- **river-dictate** keeps audio **in memory only**, and overwrites it with zeros once transcribed
  or discarded (best effort — safe Rust cannot prove the optimiser kept the writes). No audio file
  is written. Its log carries states, lengths and reasons, **never what was said**. The package
  creates a per-user state directory `~/.local/state/river-dictate` for the service's own log.
- **river-listen** logs neither audio nor text.
- **river-vision** takes the image on stdin and writes only text to stdout; nothing read from the
  image goes to stderr.
- Before anything is spoken, `river-voice` applies the same redaction rules, in the same order, as
  every other River text surface: private keys, secret assignments, tokens, key material,
  e-mail addresses, MAC addresses and serials are replaced with `[redacted]`.

## Failure modes you will actually hit

**river-dictate** answers errors as codes: `busy`, `not_capturing`, `capture_failed`,
`engine_failed`, `cancelled`, `bad_request: ...`. Startup refusals you will see:

```
refusing to serve with a network (<detail>): run it in its own network namespace
XDG_RUNTIME_DIR is not set: there is no private directory for the socket
<dir> must be a directory only its owner can enter (mode 0700)
<path> exists and is not a socket
```

On success it prints `river-dictate: ready on <socket>` to stderr.

**river-voice** prints `river-voice: <error>` and exits 1, except that "nothing is listening on
the socket" exits **3** with:

```
river-voice is not running
```

Other messages: `unknown voice "<name>"`. A `say` from any program other than the chatbot is
refused before a byte of the request is read, as is any caller that is another user or root.
`river-voice check` is how you confirm the installed model still matches the lock.

**river-listen / river-vision** model problems: `river-vision` reports `model file <path>:
<why>`, `model lock: <detail>`, `onnxruntime: <detail>`, `image: <detail>` or `refused: <detail>`.
`Whisper::open_verified` re-hashes every model file before loading and refuses on any difference,
so a tampered or partially downloaded model fails at load rather than producing bad transcripts.

**Expected quality limits.** On the published 11-second English sample, whisper-tiny int8 with 4
threads measured 0 of 22 words wrong, 0.62 s from end of audio to text, 325 MB peak RSS. Only
English has been run against real speech; French, Spanish and Portuguese go through the same code
with no recorded sample.

## What they do NOT do

- They do **not** use the network. `river-dictate serve` refuses to start outside an empty network
  namespace; `river-voice` runs the daemon in its own network namespace with only a downed
  loopback; `river-vision` is run inside the sandbox by its caller.
- `river-listen` does **not** capture audio, does **not** run as a daemon, has **no** push-to-talk
  and **no** neural VAD, and does **not** resample. Each `transcribe` call loads the model afresh.
- `river-dictate` does **not** record until asked and does **not** record two things at once.
- `river-voice` does **not** speak for any program except the desktop chatbot. The control
  commands (`stop`, `mute`, `volume`, `off`/`on`, `hold`) cannot make it speak.
- `river-voice` does **not** keep what it said, and does **not** write a core dump (a core file
  would hold spoken text).
- `river-vision` does **not** understand images — no icons, colours or layout — and reads only
  English characters. It does **not** open a file path.
- None of them sends anything to a server, and none of them keeps audio on disk.

<!--
Sources (file:line), all read on 2026-12-13:
- river-rs/crates/ (directory listing: river-dictate, river-listen, river-voice, river-vision all
  exist; no other voice-named crate)
- river-rs/crates/river-dictate/README.md:7-10 (what it is; per-user daemon, offline, audio never
  kept), :12-15 (the two command lines), :17-30 (socket path, modes, request/reply table, error
  codes, languages), :32-45 (what it promises: nothing records until asked, busy, memory-only audio
  zeroed, 30 s abandon, log has no content, no-network refusal, VAD parameters)
- river-rs/crates/river-dictate/src/main.rs:24 (USAGE), :25 (MODEL_DIR
  /usr/share/river-listen/whisper-tiny), :71-91 (serve: network refusal text, ready line)
- river-rs/crates/river-dictate/src/server.rs:25-30 (default_socket and the XDG_RUNTIME_DIR error),
  :32-45 (bind: 0700 directory and non-socket errors)
- river-rs/crates/river-dictate/src/daemon.rs:29-55 (Settings defaults: 15 pre-roll, 10 tail,
  1600 min samples, 30 s abandon, log on)
- river-rs/crates/river-listen/README.md:7 (what it is), :11-24 (what is built and proven, incl.
  open_verified re-hashing), :26-29 (the measurement), :38-45 (what is NOT built: no daemon, no
  capture, no resampling, English only, model not in the image)
- river-rs/crates/river-listen/src/main.rs:15 (exit codes), :24 (USAGE), :25-26 (languages)
- river-rs/crates/river-voice/src/lib.rs:4-7 (what it is, chatbot only), :29-37 and :46-53
  (error values and their text: "river-voice is not running", unknown voice)
- river-rs/crates/river-voice/src/main.rs:4-8 (what it is), :26-29 (version), :31-43 (USAGE),
  :45-47 (MODEL_DIR /usr/share/runink-voice/kokoro), :58-64 (exit 3 on NoDaemon)
- river-rs/crates/river-voice/src/proto.rs:4-12 (socket, one JSON object per line), :22-44 (ops and
  the caps: 64 KiB request, 4000 runes, queue 16, hold 600 s), :277-290 (socket resolution order)
- river-rs/crates/river-voice/src/daemon/settings.rs:5-7 (settings.json, 0600 in 0700, nothing else
  written), :24-33 (off by default, volume 80), :36-51 (path resolution)
- river-rs/crates/river-voice/src/daemon/guard.rs:4-12 (no network, namespaces, low priority, no
  core dumps), :29-38 (NICE 10, IOPRIO 7, 3 GiB address space, 256 files, RIVER_VOICE_NS)
- river-rs/crates/river-voice/src/daemon/gate.rs:1-21 (chatbot may say; control may not; root and
  other users refused before a byte is read)
- river-rs/crates/river-voice/src/redact.rs:5-25 (redaction before speech, MARK "[redacted]", the
  seven rule kinds)
- river-rs/crates/river-vision/src/lib.rs:4-21 (what it does and does not; hostile-input handling),
  :38 (DEFAULT_MODEL_DIR /usr/share/river-vision/ocr)
- river-rs/crates/river-vision/src/main.rs:4-16 (commands, stdin-only, output shape, exit codes)
- river-rs/crates/river-vision/src/limits.rs:31-44 (8 MiB, 12 Mpx, 8192/16 px, 30 s, 200 lines,
  6000 chars)
- river-rs/crates/river-vision/src/error.rs:11-25 (error texts, incl. "reading images is not
  available in this build or install")
- river-rs/README.md:29 (river-voice = local TTS, Kokoro-82M via ONNX Runtime)
- river-rs/os/iso-profiles/river/Packages-Root:316-337 (river-dictate, runink-voice-rs and
  river-vision in the profile's package list; the s6 user services)
- river-rs/os/installer/lib/80-enable-s6.sh:175 (per-user services include river-dictate and
  river-voice)
- river-rs/packaging/river-dictate/PKGBUILD:16, :19, :27-28, :59-86 (what the package installs,
  the s6 service and ~/.local/state/river-dictate)
Not verified: that any of these run on a current image — nothing here was built or executed. The
referenced docs/VOICE.md does not exist in this river-rs checkout.
-->
