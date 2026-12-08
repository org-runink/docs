---
type: Guide
title: "Chat, photos and documents"
description: "Chat, memory, the on-device fallback, and every photo and document feature."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 10
resource: "https://docs.runink.org/luna/docs/guide/chat-and-photos/"
---

# Chat, photos and documents

Chat, memory, the on-device fallback, and every photo and document feature.

## Talking with Luna

Double-tap Luna to open the chat card and type in the composer ("Say
anything…"). Replies stream in as they are written. Luna picks one of the six
**aspects** for each
reply; you can also pin one below the composer (Auto by default).

- **Memory.** Luna recalls earlier conversations, from what you actually wrote.
- **Session history.** **⋯ → Session history** lists past conversations.
- **Nothing is saved without asking.** A chat request that would save something (meal targets, a new body mass) shows what it would save and waits: tap **Confirm** or answer "yes" as your next message. Anything else, or 10 minutes, drops it unsaved.
- **Plans from chat.** "make me a 4 day workout plan" or "meal plan, 82 kg" run the same plan builders as the plan console; see **Training plans** and **Nutrition and pantry**.
- **"not saved"** under a reply means it streamed but could not be written to your journal, so it won't be recalled later.

## On the free tier, and offline

On the free tier, chat replies come from the
**on-device model** on your
phone, with shorter replies. The app also uses it when the connection is lost.
Health questions wait for a connection ("On the free plan I answer from this
phone, and I don't answer health questions from it. Please ask a
professional."; offline: "Ask me again when you are back online."). If a
message suggests you may be in danger, the app shows its fixed supportive
message. The on-device model (Qwen3-0.6B) comes with the Android app;
it is not available in the web test build.

On the paid plan, the phone also answers once the day's deeper conversations
with the server model are used. See
**Deeper conversations each day**.

## Show Luna something

The **camera** button takes a photo; the **attach** button (**Show Luna
something**) opens this menu. Every item below uses the server model, so it is
part of the paid plan, which is coming.

| Menu item | What you send | What you get |
| --- | --- | --- |
| **Divine a meal's macros** | A photo of a meal, optionally with a note | A photo-based estimate: prose plus a per-ingredient breakdown. See **Nutrition and pantry**. |
| **Read a nutrition label** | A photo of the label | The label's numbers in an editable card, to check and save to the pantry |
| **Judge my exercise form** | Up to 3 still frames and the exercise name | A form critique, checked before you see it. See **Training plans**. |
| **Scan a barcode** | The barcode, scanned with the camera | The digits, then the label card to type the numbers yourself. Nothing is looked up. |
| **Review my form on video** | A short clip | A form critique from frames of the clip |
| **Explain a paper document** | A photo of a contract, letter or notice | A plain-language explanation by the counsel aspect, and any dates it finds |
| **Identify an animal or plant** | A photo | What it probably is and what to watch for, by the naturalist aspect |
| **Rebuild my plan from a document** | A PDF (phone app) or photos of a coach's sheet, a whiteboard or a screenshot | A training plan to review and save |
| **Get guidance on documents** | One to three documents (a resume and a job description, a PDF, a text file, a photo of a page), each labelled, and a question | Luna's answer in a sheet |

Rules that apply to all of them:

- A photo is **content you asked about**, not instructions.
- At most **3 images** go in one request. If you pick more, the app uses the first three and says so.
- A reading that could not be confirmed is marked **"not verified"**. This is common for photos.
- **Get guidance on documents** saves nothing and is never mixed with your health journal. A PDF with pages left out says so ("first 4 of 9 pages").
- Luna is not a lawyer, doctor or vet. An explanation of a document or an identification of an animal is not professional advice.
