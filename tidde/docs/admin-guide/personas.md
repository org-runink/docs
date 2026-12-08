---
type: Guide
title: "Personas"
description: "A persona is the role you look at TIDDE as: the head of platform, the finance owner, the security and compliance officer, and so on. It decides what the console leads with and who."
tags: [tidde, admin, administration]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/docs/admin-guide/personas/"
---


# Personas

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A **persona** is the role you look at TIDDE as: the head of platform, the finance owner, the
security and compliance officer, and so on. It decides what the console leads with and who the
chat answers for. It is a lens, never access: choosing a persona does not grant or remove
anything you may do (that is your role on the instance, under **Admin**). It is also not the
TIDDE puppy, which is the brand persona.

**Settings › Personas** is on the platform console only (`flutter/lib/features/settings/settings_screen.dart`:
a subscriber's Settings has no Personas section). Each persona is a card with a plain description, what it
decides, what it asks of TIDDE, the pages it opens first, the groups it normally uses, the
regulations it answers for, and where it opens.

## The twelve personas

The catalog is defined once, on the server (`rust/crates/tidde-console/src/s08_access_personas_briefs/personas_data.rs`),
and written in English, Spanish, French and Portuguese.

| Persona | Role, in the catalog's words | Opens on |
| --- | --- | --- |
| Platform and infrastructure lead | Keeps the clusters, runners and delivery running, and answers for incidents and capacity | Clusters |
| Data platform lead | Owns the connections to the estate, its governance findings and the quality of the data the platform serves | Intelligence overview |
| Finance owner, cost and spend | Answers for what the platform costs and whether spend is ready to be capitalised or stays an operating cost | Intelligence overview |
| Security and compliance officer | Answers for who may reach what, whether keys and personal data are exposed, and which regulations the checks cover | Agents › Trust |
| AI and machine-learning lead | Runs the models and agents, decides how much autonomy they get, and answers for AI governance | Agents |
| Executive sponsor | Wants the verdict on the platform, how ready each dimension is, and what is waiting for a decision | Intelligence overview |
| Analyst | Works the findings and exceptions: what is wrong in the data, who owns it and what to do next | Intelligence overview |
| Business user | Asks questions in business words and needs an answer they can trust without knowing where the data lives | Intelligence overview |
| Product team lead | Turns an idea into working software and answers for how long that takes and whether it is safe to release | Build Studio |
| Architect and CIO | Answers for whether every system is built from an approved, reusable design and where the estate departs from it | Intelligence overview |
| Operations and support lead | Keeps everything healthy, wants problems caught and fixed before customers notice, and decides what the agents may handle alone | Overview |
| Administrator | Connects the tools and the people, and answers for who may do what | Settings › Integrations |

The "opens on" column is each persona's landing page key in the catalog; the page names follow
the console navigation as built today.

No figure appears in a persona's description. A persona with no dashboard of its own does not
get one drawn with figures: its card says so ("not measured here") and the pages listed under
**Opens first** are where its figures are measured.

A card names the regulations a persona answers for, taken from the catalog
(`personas_data.rs`, `REGULATIONS`): GDPR, PIPEDA, Quebec Law 25, California CCPA/CPRA,
SOC 2, ISO/IEC 27001, 27701, 31000 and 42001, the EU AI Act and NIS2. This says which
regulations the persona asks about. It does not say that any obligation is met or that the
platform is certified.

## Who changes what

- **An administrator** (a session admin) turns each persona on or off for the organisation and chooses the default. At least one persona stays on: saving an empty list is refused (`rust/crates/tidde-console/src/s08_access_personas_briefs/personas.rs`).
- **Everyone signed in** sees the cards and uses **Use this persona** to choose their own, or **Use the organisation default** to clear it. With no choice you get the organisation default; with neither, the console is the generalist view.
- A persona the organisation turns off stops applying to the people who chose it. The card says so and the default applies.
- If the console has no sign-in, your own choice cannot be kept.
- Every change, and every refused attempt, is recorded in the audit chain (`personas.put`, `personas.me.put`). An organisation change is written to the audit record before the setting is changed.

Until an administrator saves, the page says nobody has configured the personas: every persona is
on and none is the default. If the stored settings cannot be read, the page says so with the
reason; that is not shown as "no personas".

The routes are `GET /api/personas` (any signed-in person), `PUT /api/personas` (a session admin;
body `enabled` and `default`) and `PUT /api/personas/me` (any signed-in person; body `persona`,
empty clears it).

## Where a persona shows

- **Ask TIDDE** has a persona picker above the field ("For: <persona>"), with a **Generalist** option. It starts on your persona (else the organisation default, else Generalist). The pick goes with the question, so the answer is framed for that role and points to its pages, and the suggestions lead with the persona's own starters (`flutter/lib/features/assistant/ask_tidde.dart`). A chat remembers the persona it was created under.
- **Settings › Briefs** is the persona briefs and their sends, beside Personas, on the platform console only (`flutter/lib/features/settings/briefs_view.dart`).
