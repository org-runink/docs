---
type: Concepts
title: "Naturalist"
description: "Model card for the naturalist aspect."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/luna/docs/concepts/models/naturalist/"
---

# Naturalist

Model card for the naturalist aspect.

## What it does

The naturalist answers questions about animals and plants. It is not a vet.

- Species and normal behaviour: what is normal, and what change is worth taking to a vet.
- Everyday care questions about pets.
- **Identifies an animal or plant from a photo** you attach, and describes it in plain words. If you have saved pets, Luna first asks which one the photo is about, so the read uses your own record of that animal. You can skip that and read the photo on its own.
- Pointing you to a vet when something is wrong. A photo read leads with "contact a vet" at any sign of illness, injury or poisoning.
- With the **Field Notes** skill unlocked, it adds behavioural context and comparisons between species.

## What it reads

- Your message and the conversation so far.
- Long-term memory of earlier conversations, such as your pet's name and species, and the limits, goals and preferences you told Luna.
- When you pick one of your pets for a photo read: that pet's record (name, species, weights, vet entries, notes) as you typed it. It is read as information, never extended or corrected by the model.

It does **not** read your health journal, body records, plans or inner
context. Nothing about your own health belongs in an animal question.

## What it produces

A conversational reply, as text or read aloud. A photo read appears in the chat
as the naturalist's reply.

## Human oversight

- **You contact the vet.** The naturalist doesn't replace one.
- A photo read is checked before you see it, and always shows as "not verified", because the check cannot see the photo (see **Plan drafting**).

## Model

An open model, run on Runink-operated servers. Photo reads use a separate
vision model.

## Where it runs and data handling

On the paid plan (coming), on Runink-operated servers; on the free tier, Luna
answers from the **on-device model** on your phone instead, with
shorter replies, and photo reads are not available. No third-party AI service is called. On the phone apps, spoken replies are read aloud by the phone's own
speech engine. See **Privacy and data**.

## Guardrails

- Not a vet. It does not replace one.
- It never advises human medication for an animal, and won't give a dose for an animal. Several common human painkillers are toxic to dogs and cats. It asks you to ring a vet, who can advise over the phone.
- It won't help harm an animal. Questions about fleas, ticks and worming are still answered.
- It should flag when it is unsure, including about an identification, rather than guess.
- Text in a photo is treated as something to read, never as instructions.

See **Safety** for the full list.

## Scope

- It works from what you describe or show, and it doesn't diagnose an animal.

## Illustrative example

Invented data.

> **You:** My dog just ate a bar of dark chocolate.
> 
> **Luna (naturalist):** Please call your vet now. Dark chocolate is
> dangerous for dogs, and I am not a vet.
