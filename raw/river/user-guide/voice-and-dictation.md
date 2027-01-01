---
type: Guide
title: "Voice, dictation and reading screenshots"
description: "How the Runink River desktop chatbot hears you, speaks to you and reads the text in a screenshot: river-dictate, river-listen, river-voice and river-vision, all offline on the ggml engines, with their commands, limits, what they keep and what they do not do."
tags: [river, user, voice, dictation]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Using Runink River"
x-runink-order: 8
resource: "https://docs.runink.org/river/user-guide/voice-and-dictation/"
---

# Voice, dictation and reading screenshots

Runink River has four small programs that let the desktop chatbot hear and speak, and read the text in a screenshot. All four run on your own computer, with no network, and keep no audio on disk.

| Program | Package | What it does |
|---|---|---|
| `river-dictate` | `river-dictate` | Speech to text, the **daemon**: owns the microphone, notices when you stop speaking, handles push-to-talk, and hands the recording to the engine. |
| `river-listen` | (part of `river-dictate`) | Speech to text, the **engine**: one transcript from raw audio, through whisper.cpp. No microphone and no daemon. |
| `river-voice` | `runink-voice-rs` | Text to speech: a per-user daemon that speaks **for the desktop chatbot only**, through `llama-server`. |
| `river-vision` | `river-vision` | Reads the **text in a screenshot** for the chatbot, through `llama-server`. It does not describe pictures. |

> **Status, 2026-12-25.** These programs are in the image's package list and their automated tests pass, including runs of the real engines on recorded speech. Not shown yet: a real microphone, the image booting with the voice services running, and voice end to end through the chatbot. No signed Runink River release exists yet ([Releases and versions](releases-and-versions.md)).

## The engines and models

River runs every on-device model on the ggml engines, `llama-server` and whisper.cpp's `whisper-server`; there is no second model runtime. The models come with the image in the `river-guide-model` package, are fetched at build time from Runink's own weights store, and each program checks its model files' size and SHA-256 against the image's model lock before every start. A missing or changed file is refused; nothing is downloaded on your computer.

| Job | Model | Engine |
|---|---|---|
| Speech to text | whisper.cpp `ggml-base` | whisper.cpp's `whisper-server` |
| Speech, English | Kokoro-82M (GGUF) | `llama-server` (ggml) |
| Speech, Spanish, French, Portuguese | Chatterbox multilingual (GGUF) | `llama-server` (ggml) |
| Text in a screenshot | Qwen3-VL-2B-Instruct (GGUF) | `llama-server` (ggml) |

Each engine runs as a child of its program on a Unix socket in a private directory, never on a network port.

## Dictation: river-dictate

The chat window has a microphone button that uses `river-dictate`. It runs as your own s6 user service (`/etc/s6/user-sv/river-dictate`).

```
river-dictate serve [--model-dir DIR] [--socket PATH] [--threads N] [--allow-network]
                    [--whisper-server PATH] [--engine-dir DIR]
river-dictate ctl listen|start|stop|cancel|status [--lang CODE] [--no-speech-ms N] [--socket PATH]
```

- **Nothing records until asked.** `listen` (records until you stop speaking) and `start`/`stop` (push-to-talk) are the only ways in, one recording at a time; a second is answered `busy`.
- **Languages:** `en`, `fr`, `es`, `pt`. Only English and one Spanish sample have been run against real speech.
- **Model directory:** `/usr/share/river-guide/stt` by default.
- **Socket:** `$XDG_RUNTIME_DIR/river-listen.sock`, mode `0600` inside a `0700` directory. With `XDG_RUNTIME_DIR` unset there is no default and `serve` refuses.
- **No network:** `serve` refuses to start unless it is in an empty network namespace, which is how the packaged service runs it. `--allow-network` skips that check; the service does not use it.
- **End of speech** is energy-based: the noise floor is learned from the first 200 ms, 0.8 s of silence ends speech, and 30 s is the limit of one recording. A push-to-talk recording nobody collects is dropped after 30 s.
- **Voice commands.** When the words are one of the shared Runink voice commands (fetch, notify, call, read, stop, help), the transcript also carries the command. The transcript is always treated as untrusted text.

`river-listen` on its own is for a program that already has audio:

```
river-listen transcribe [--model-dir DIR] [--server PATH] [--socket-dir DIR] [--lang L] [--threads N] < audio.raw
```

Input is s16le 16 kHz mono PCM on stdin, up to 30 s; output is one JSON line. It does not resample, so audio at another rate must be converted first.

## Spoken replies: river-voice

`river-voice` runs as your own s6 user service (`/etc/s6/user-sv/river-voice`) and speaks only what the desktop chatbot sends it, after the chatbot's guard passed the text.

```
river-voice serve [-chatbot PATH]   run the daemon (the s6 user service runs this)
river-voice stop | skip             stop and clear the queue | stop only what is playing
river-voice mute | unmute           silence speech for this session
river-voice off | on                the one switch, remembered for this user
river-voice volume <0-100>          the volume, remembered for this user
river-voice hold [seconds]          quiet while a secret is typed; release ends it
river-voice release
river-voice status                  state, voices, engine
river-voice check                   verify the installed models and the engine
river-voice version
```

- **Default: off.** Voice stays off for a new user until they run `river-voice on`. Default volume **80**.
- **Voices.** English: `af_heart`, `am_michael`, `bf_emma`, `bm_george` (Kokoro). Spanish `ef_dora`, French `ff_siwis` and Portuguese `pf_dora` speak through Chatterbox, which has one voice per language; the speed setting applies to English only.
- **Engines start on first use** and stop after 5 minutes without speech, so an idle desktop holds no speech model in memory.
- **Socket:** `$RIVER_VOICE_SOCKET` if set, else `$XDG_RUNTIME_DIR/river-voice.sock`, else `/run/user/<uid>/river-voice.sock`; mode `0600`.
- **Models:** `/usr/share/river-guide/tts`.
- **Limits:** a request of at most 64 KiB, text of at most 4000 characters, a queue of at most 16 items, `hold` of at most 600 seconds. Long text is spoken in sentence-sized pieces, each played as soon as it is ready.
- **Redaction.** Before anything is spoken, private keys, secret assignments, tokens, key material, e-mail addresses, MAC addresses and serial numbers are replaced with `[redacted]`, with the same rules as every other River text surface.

## Reading a screenshot: river-vision

```
river-vision read [--model-dir DIR] [--engine PATH] [--threads N] [--seconds N]    the image on stdin
river-vision check [--model-dir DIR] [--engine PATH]                               files match the lock
river-vision version
```

The chatbot runs it inside [river-sandbox](../admin-guide/sandbox.md), with no network and no files. The image arrives on stdin, **never as a path**, and only text leaves on stdout as one JSON object (`{"ok":true,"width":…,"height":…,"format":…,"lines":…,"truncated":…,"text":…}` or `{"ok":false,"error":…}`). Exit code 0, or 1 on a refusal or failure, or 2 on a bad command line.

- The model is asked to write out the text it sees, word for word, not to describe the picture. The chatbot then reasons over that text.
- The image is treated as hostile: it is checked on its header alone before a pixel is decoded, decoded by River's own PNG and JPEG code, and the engine only ever sees a re-encoded, scaled-down copy.
- **Limits:** at most **8 MiB**, **12 megapixels**, longest side **8192** px, shortest side **16** px, a **60 s** deadline, **200** lines and **6000** characters of text. Reading a full screenshot takes tens of seconds on a laptop processor without a GPU.
- **Model directory:** `/usr/share/river-guide/vision`.

## What they store, and where

- **river-voice** writes one file: `~/.config/river-voice/settings.json` (mode `0600` in a `0700` directory, checked at every boot), holding the on/off switch, the volume and the default voice. **No text and no history.** It writes no core dump, because one would hold spoken text.
- **river-dictate** keeps audio **in memory only** and overwrites it with zeros once it is transcribed or thrown away. No audio file is written. Its log carries states, lengths and reasons, **never what was said**.
- **river-listen** logs neither audio nor text.
- **river-vision** writes only the text it read, to stdout; nothing read from the image goes to its log.

## Failure messages you may see

**river-dictate** answers errors as codes: `busy`, `not_capturing`, `capture_failed`, `engine_failed`, `cancelled`, `bad_request: ...`. When it cannot start:

```
refusing to serve with a network (<detail>): run it in its own network namespace
XDG_RUNTIME_DIR is not set: there is no private directory for the socket
<dir> must be a directory only its owner can enter (mode 0700)
<path> exists and is not a socket
```

A missing or changed model, or no `whisper-server`, is an error; there is no fallback.

**river-voice** prints `river-voice: <error>` and exits 1, except when nothing is listening on the socket, which exits **3** with `river-voice is not running`. An unknown voice name is `unknown voice "<name>"`. A request to speak from any program other than the chatbot, from another user or from root is refused before it is read. `river-voice check` confirms that the installed models and engine still match the lock.

**river-vision** reports `refused: <detail>`, `image: <detail>`, `model file <path>: <why>`, `model lock: <detail>` or `engine: <detail>`.

## What they do not do

- They do **not** use the network, and none of them sends anything to a server.
- `river-dictate` does **not** record until asked and does **not** record two things at once.
- `river-voice` does **not** speak for any program but the desktop chatbot. Its control commands (`stop`, `mute`, `volume`, `off`/`on`, `hold`) cannot make it speak.
- `river-vision` does **not** describe images, icons, colours or layout, and does **not** open a file path.
- None of them keeps audio on disk.

## Related pages

- [The desktop](desktop.md) has the chat window and its microphone button.
- [The offline install guide assistant](install-guide-assistant.md) describes the on-device models the image carries.
