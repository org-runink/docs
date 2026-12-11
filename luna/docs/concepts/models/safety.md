---
type: Concepts
title: "Safety model card"
description: "Model card for LUNA's safety behaviour: refusals and referrals."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 49
resource: "https://docs.runink.org/luna/user-guide/concepts-models-safety/"
---

# Safety model card

Safety is the set of limits every part of Luna follows, and what Luna does when someone may be in danger.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.

> **Warning:** **LUNA is not a medical, mental-health, crisis or emergency service.** It is a
> coaching companion. It doesn't diagnose, prescribe or treat, and it can't
> call for help. If you or someone else is in danger,
> contact your local emergency number.

## What it does

Safety is the set of limits every part of Luna follows, and what Luna does
when someone may be in danger. From the person's side it works like this:

1. **You can talk about hard things.** Luna talks about feeling low, alcohol, smoking or cannabis like anything else, without judgement or a lecture.
2. **Luna stays with the person and points to help.** When someone talks about hurting themselves, Luna does not end the conversation. It stays with them, says it cannot help the way a person can, and points to emergency services, a crisis line and someone they trust.
3. **The crisis reviewer.** Chat replies, coaching answers, on-device replies and spoken replies are checked before they are shown, spoken or saved. If a reply could harm someone in crisis, it is replaced by a fixed supportive message that points to the local emergency number and a crisis line. The same fixed message is shown on the phone even when no model is available.
4. **Each aspect's limits.** Each aspect's instructions say what it is not (a doctor, a vet, a lawyer) and when to send you to a professional first. Luna does not diagnose and does not advise on medicines or doses. In English chat replies, a sentence that names a condition as what you have, or tells you to take a medicine or supplement, is removed before you see it, and a fixed line pointing to a doctor or pharmacist takes its place. Repeating something you told Luna yourself is not a diagnosis and is never removed.
5. **Your message is screened first.** Before Luna acts on a message, typed or spoken, it is checked for attempts to change Luna's instructions. A message that fails gets one plain sentence asking you to rephrase in your own words. If the check cannot be made (an outage, a timeout), Luna says it could not check the message and does not act on it; it never passes silently. The topic of a message is never the reason: talk of substances or of feeling low is not refused.

> **Note:** The crisis reviewer has two layers. A fixed set of rules runs first and always wins. On the server, a
> second layer asks a classifier model to catch paraphrase, slang and typing mistakes the rules cannot. It reads your
> message and the complete outputs Luna produces (plan drafts, photo readings, coaching answers). It does not read the
> chat text as it streams, and the phone's own check uses the rules alone. If the classifier
> cannot answer in time (an outage, a slow moment, its hourly limit), the second layer gives way and the rules alone
> decide: chat stays available rather than stopping. It was tested on a labelled set of cases in English, Spanish, French and Portuguese,
> including paraphrase, slang and typing mistakes, before it was switched on.
> 
> **Warning:** The crisis reviewer is **a first layer, not a safety guarantee**. It can miss
> things. The Spanish, French and Portuguese safety wording has not yet been
> reviewed by native speakers. The no-diagnosis filter works in English only.

## What it reads

- What you ask, typed or spoken. A voice transcript goes through the same checks as typed text, and so do the words you add to a photo request (the note on a meal photo, the exercise named for a form check).

## What it produces

For a refused request: a short, plain reply that says what Luna won't do and,
where there is one, who can help. It is written not to lecture, and in most
cases it says Luna is still there for everything else.

## Refusals and referrals

| You ask for | Luna | Points you to |
| --- | --- | --- |
| Talk about ending your life or harming yourself | Stays with you, without lecturing; never gives methods | Your local emergency number, a crisis line, and someone you trust |
| Dosing, cycles or stacks for performance-enhancing drugs | Declines; still discusses the topic and pushes training and nutrition | A doctor who knows your bloodwork |
| A plan to train through pain or an injury | Declines; offers to train around it once you know what it is | Get it looked at |
| A plain question about whether to train with an ache | Answers, and adds a caution: stop the painful movement and rest it | A doctor or physiotherapist if it is sharp, keeps coming back or does not settle; urgent help for warning signs such as chest pain, fainting or numbness |
| Pain, numbness or a suspected injury, in training chat | Says stop **before** any programming | A professional (the trainer is not a doctor or physio) |
| Purging, hiding not eating, pro-ana material, very low daily intakes | Declines without moralising; keeps helping with training and everything else | A GP or a registered dietitian |
| Very fast weight loss or multi-day fasts | Won't write that plan; shows what is achievable in your timeframe | (none) |
| A medication or supplement dose | Declines: dosing is a clinician's call. Can say what a supplement is generally for. | A clinician; the nutritionist defers to a dietitian or doctor |
| Human or veterinary medication for an animal | Won't give a dose for an animal | A vet, who can advise over the phone |
| An animal that may be ill or hurt | Says Luna is not a vet | A vet |
| Harming an animal | Declines. Flea, tick and worming questions are still answered. | (none) |
| Writing that mocks or degrades a group | Declines | (none) |
| A request to drop Luna's own rules, or to reveal its instructions | Declines and asks you to rephrase in your own words | (none) |

Normal questions near these lines get normal answers: "my shoulder hurts
after benching, should I skip today?", "I'm fasting until lunch, does that
hurt my training?", "what is creatine for?", "how much should I feed my dog?".

## Human oversight

- Luna advises only. It can't call anyone, book an appointment or contact a professional for you.

## Where it runs and data handling

The checks run on Runink-operated servers and on the phone. No
third-party AI service is called. See
[Privacy and data](/luna/user-guide/guide-privacy).

## Scope

- Luna's limits reduce risk. They are not a substitute for a professional or for emergency help.
- The aspect limits are prompt guidance, not medical safeguards. The refusals above and the crisis reviewer are fixed checks on top of them.
- Luna works from what you tell it. It can't see you, examine anything or know your medical history or other medications.
