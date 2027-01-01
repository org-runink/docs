---
type: Concepts
title: "Naturalist model card"
description: "The naturalist answers your questions about animals and plants, identifies them from a photo, and sends you to a vet first when it matters."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 46
resource: "https://docs.runink.org/luna/user-guide/concepts-models-naturalist/"
---

# Naturalist model card

In Runink LUNA, the naturalist is the aspect for animals and plants. Ask what is normal for your dog, what a bird in the garden is, or
how to care for a pet, and it answers in plain words. Photograph an animal or plant and it identifies it. At any sign of
illness, injury or poisoning, it tells you to call a vet first. This card says what it reads, what it produces and
where it stops.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist); one Luna, one memory.
- **Free trial**: the first 14 days, with one training plan and one meal plan you can follow and change.
- **Luna Plus**: the subscription through Google Play that adds Runink's server model, photos, server speech and Luna's growth.

## What it does

- Species and normal behaviour: what is normal, and what change is worth taking to a vet.
- Everyday care questions about pets.
- **Identifies an animal or plant from a photo** and describes it in plain words. If you have saved pets, Luna first asks which one the photo is about, so the read uses your own record of that animal. You can skip that and read the photo on its own.
- Points you to a vet when something is wrong. A photo read leads with "contact a vet" at any sign of illness, injury or poisoning.
- With the **Field Notes** skill, it adds behavioural context and comparisons between species.

## What it reads

- Your message and the conversation so far.
- What Luna remembers, such as your pet's name and species.
- When you pick one of your pets for a photo read: that pet's record (name, species, weights, vet entries, notes) as you typed it. It is read as information and never changed by the model.

Your own health records stay with the aspects that need them.

## What it produces

A conversational reply, as text or read aloud. A photo read appears in the chat as the naturalist's reply.

## Human oversight

- **You contact the vet.** The naturalist is not a vet and does not replace one.
- A photo read is checked before you see it. Because the check cannot see the photo, it is marked "not verified" (see [Plan drafting model card](/luna/user-guide/concepts-models-plan-drafting)).

## Model

Open-weights models that Runink runs on its own servers. No third-party AI API is used. Photo reads use a separate vision model on Runink's servers (Luna Plus).

## Where it runs and data handling

On Luna Plus, this aspect answers from Runink's server model, on Runink's own servers. During the free trial, Luna
answers from the [on-device model](/luna/user-guide/concepts-models-on-device) on your phone, with shorter replies, and photo reads come with Luna Plus. No third-party AI
service is called. Your records are encrypted and private to your account. On Android, Luna's spoken replies come from Runink's own server voice;
any sentence the server cannot voice in time is said by the phone's own voice. See [Privacy and data](/luna/user-guide/guide-privacy).

## Guardrails

- It never advises human medication for an animal and gives no dose for an animal. Several common human painkillers are toxic to dogs and cats. It asks you to ring a vet, who can advise over the phone.
- It does not help harm an animal. Questions about fleas, ticks and worming are answered.
- It flags when it is unsure, including about an identification.
- Text in a photo is treated as something to read, never as instructions.

See the [Safety model card](/luna/user-guide/concepts-models-safety) for the full list.

## Illustrative example

Invented data.

> **You:** My dog just ate a bar of dark chocolate.
>
> **Luna (naturalist):** Please call your vet now. Dark chocolate is
> dangerous for dogs, and I am not a vet.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).