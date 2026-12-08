---
type: Guide
title: "Body, activity and weather"
description: "Profile, body composition, wearable days, tracked activities, inner context."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 18
resource: "https://docs.runink.org/luna/docs/guide/body-and-activity/"
---

# Body, activity and weather

Everything Luna knows about your body, your movement and the weather comes through the profile page and the connections you switch on.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Inner context**: three lists you write yourself (baseline, stressors, strategies) that change what Luna suggests.

Everything Luna knows about your body comes through the profile page
(**⋯ → Profile & connections**) and a handful of profile records. It
is all health data. Only the trainer and nutritionist aspects may have it put
into their prompts (see [The companion](/luna/user-guide/the-companion)).

## Your profile

**What Luna knows** holds the facts coaching is built on:

| Field | Notes |
| --- | --- |
| Weight (body mass), goal weight, height | Every meal target is anchored to body mass, and Luna will not let it be emptied. "No goal" is a valid state, and Luna never invents one from your direction. |
| Direction | lose, maintain or gain |
| Units | kilograms or pounds, **display only**. Everything is kept in metric. |
| Birth year, sex | Optional. Sex is never inferred or defaulted. |
| Dietary preferences, equipment, constraints | Fed to the plan generators. Plans are built from your equipment list. |
| Barbell and plate sizes | Optional. With a bar and plates stated, barbell loads are rounded to weights your rack can actually make. |
| Profession, current focus, routine environment | Context for the model only ("train in the evening" is wrong advice if your evenings are taken). None of these change a calorie target. They go into the prompt as you wrote them, so they are length-capped. |

Updates **merge**: only the fields you change are sent, so telling Luna
"I'm 82kg now" doesn't erase your height. The server rejects implausible
values with messages like "*N* cm is not a plausible height".

## Data connections

| Connection | Source | Platform |
| --- | --- | --- |
| Steps | Health Connect (Android), Google Fit (web test build) | Android and the web test build. See [Habits and streaks](/luna/user-guide/habits-and-streaks). |
| Body composition | Health Connect | Android |
| Sleep and heart rate | Health Connect ("Last night from your ring") | Android |
| Local weather | Open-Meteo, fetched by the app, opt-in | Phone app and the web test build. See [The companion](/luna/user-guide/the-companion). |
| Check products on the web | Optional web check of a nutrition label you confirmed, off by default | Phone app. See [Nutrition and pantry](/luna/user-guide/nutrition-and-pantry). |
| Gentle reminders | Local notifications, off by default | Phone app. See [Reminders, tone and languages](/luna/user-guide/reminders-tone-and-languages). |

Luna only **reads** from Health Connect. It requests no write permission.

### Body composition

Each reading records when it was **taken**, weight,
body-fat %, BMI, fat-free mass, and whatever else the scale reports. **Zero
means "not reported"** on every field, so the app shows a missing reading as
missing rather than as 0%. A measured **BMR** is used in your meal plan, and the
plan says so.

Every number carries where it came from, and the app shows it: **typed**,
**read from a photo**, **from Health Connect**, or **calculated** (for numbers
Luna works out itself, such as fat-free mass). Luna does not interpret these
numbers: it does not call a reading healthy or risky.

### Tape measure

The profile page has a **Tape measure** form with six boxes: waist, hip,
chest, neck, thigh and upper arm, in centimetres. All are optional. A blank
box means "not measured" and is never guessed. Saving records one reading.

Two ratios, **waist-to-height** and **waist-to-hip**, are calculated by the
server, and only when every number they need is real (no height on your
profile, or no hip measurement, means no ratio). A tape-only reading never
replaces your latest scale reading, so a typed waist cannot erase a measured
BMR.

### Reading numbers from a photo

Two buttons read numbers off a picture. They use the server model, so they are part of the paid plan, Luna Plus, which is not on sale yet. Both only **copy what is printed**, and
neither saves anything until you confirm.

- **Read from a photo of the tape**: you pick the body part first (the picture never decides it), then take or choose a photo. Luna proposes one number, for example "Waist: 84 cm". Check it against the tape, then **Save this measurement** or **Discard**. If it cannot read one plain number, nothing is proposed.
- **Read from a photo of the scale or ring screen**: up to 3 photos or screenshots of a smart-scale or smart-ring app. Luna copies only numbers printed with a label and a unit, and lists each one with a tick for you to check. Scores such as sleep, readiness or health are not measurements and are left out. Labels Luna does not recognise, and figures whose number or unit did not look right, are left out and counted. **Save the ticked figures** stores them, marked as read from a photo.

The photo is never stored. Luna never estimates body fat or a measurement
from how a body looks.

### Last night

A wearable day groups sleep, activity and stress reports for
**your local day**, so a sleep that starts at 23:10 belongs to the night you'd
call it. **Sync now** under "Sleep and heart rate" reads sleep and heart rate
from Health Connect. The short "insights" text is never generated by a model.
Any note the device itself supplied is kept verbatim, credited to the device,
and never presented as Luna's words.

The wearable's step count is used as context only. It is **never** counted
toward your streak, so the same walk is never counted twice.

### On the plan screen

**⋯ → Training plan → Overview** draws what you have recorded: **weekly volume**,
a **weight trend** (it needs at least two readings, and says so when it has
fewer), **Last night**, and **Sleep this week**. The weight trend reports the
weekly rate from your own readings and the span they cover. It does not judge
it.

## Tracked activities

**⋯ → Track an activity** records a GPS walk, run or ride. It needs location
permission ("Luna needs location permission to track a route."). You can pause
and resume. When you save, two things are written:

1. A **workout** habit event, so the day counts toward the training streak.
2. An **activity** summary with the kind, start time, distance, and both **moving time** and **elapsed time**. The app says which one a pace uses.

The two writes can fail independently, and the app tells you which one
failed. A track shorter than about 50 metres is not saved.

**The route never leaves your phone.** Only the summary is stored. The map
under the live track is drawn from OpenStreetMap tiles, which means
OpenStreetMap sees the tile requests. Past activities are listed under
the Tracked activities section above.

## Local weather

**Local weather** is an opt-in connection on the profile page. Nothing runs until
you tap **Connect**, which is also when the location permission is asked. When
it is on, the backdrop mirrors the real sky (clear, cloud, fog, rain, snow or
storm). The app fetches it itself from Open-Meteo with your location rounded
to about 1 km, refreshes every 30 minutes, and never sends the location to the
LUNA backend. If the location is denied or the service cannot be reached, the
app says so and the backdrop stays as it is. **Disconnect** turns it off.

## Your own account of how you run

**Inner context** is three lists **you** write, stored verbatim:

- **Baseline**: how you work when things are normal.
- **Stressors**: what is costing you right now, unranked.
- **Strategies**: what you already know helps.

It exists so coaching stops ignoring the person receiving it. For example, it
keeps a hard evening session out of a week you have flagged as bad.

- Luna **never writes, infers or edits** it.
- It is not a diagnosis, score or trend. There is no severity and no history.
- It changes *what Luna suggests*, not what Luna talks about. The prompt tells Luna never to quote it back or raise it unprompted.
- Only counsel, trainer and nutritionist may read it. It has its own scope, separate from the health journal.
- To clear it, save it empty (an empty message). Each update replaces the whole record, and from then on nothing reads the old text. Earlier versions may remain until they are deleted on request (see [Privacy and data](/luna/user-guide/privacy-and-data)).
