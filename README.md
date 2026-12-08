<!--
SPDX-License-Identifier: LicenseRef-Runink-Proprietary
SPDX-FileCopyrightText: 2026 Runink
-->

# docs.runink.org

The Runink product documentation: the pages themselves, and the site that serves them.

Seven books — TIDDE, PULSE, FACE, LUNA, RIVER, Runi and BARN — each with a User, Developer and
Admin guide, and a documentation assistant on every page that answers from that product's own
pages.

## What changed, and why it matters

This repository used to hold markdown on `main` and a generated site on `gh-pages`, built
elsewhere. The site that readers actually saw was produced by a third-party app builder, and its
chatbots sent every reader's question — and the surrounding documentation — to OpenAI through
that builder's AI gateway.

Both are gone. The site is in this repository and builds from it, and the assistant answers from
our own inference. Nothing about a reader's question leaves our infrastructure.

## Layout

```
src/content/docs/<product>/<guide>/<slug>.md   the documentation itself
src/routes/                                     the pages
src/lib/docs/                                   the corpus, search, OKF validation
src/components/docs/                            the reader's UI, assistant included
public/brand/                                   product logos (ours, served by us)
```

Guides are `user-guide`, `developer-guide` and `admin-guide`. A file's path is its URL:
`src/content/docs/barn/user-guide/quickstart.md` is served at `/barn/user-guide/quickstart`.

Every page is validated against OKF v0.3 by the test suite, so a malformed page fails the build
rather than reaching a reader.

## Working on it

```sh
npm install
cp .env.example .env     # then fill in the values
npm run dev              # the site, with live reload
npm test                 # corpus validation, routing, SEO, consent
npm run build            # static output in dist/client
```

The build prerenders every page to a file. There is no server: `dist/client` is what GitHub
Pages serves.

## The assistant

The browser calls [`docsagent`](https://github.com/org-runink/river-rs) directly — a static site
has no server to proxy through — using the public site key in `VITE_DOCS_SITE_KEY`. That key is
in the bundle and is not a secret; `docsagent` pins the origin and rate limits the key, which is
what actually bounds abuse. See `crates/docsagent/src/visitor.rs` in river-rs.

An agent is given its own product's pages and nothing else, so a FACE question cannot be
answered out of TIDDE's documentation.

## Analytics and consent

Google Analytics is loaded **only** after a reader accepts, and is never loaded at all if they
decline or send a Global Privacy Control signal — not loaded-and-disabled. Declining leaves the
site setting no cookie. The assistant stores nothing either way. `src/lib/analytics.ts` and
`src/lib/consent.ts` hold this; `/privacy` describes it to readers and must be kept true.

## Known issues

- 27 internal links point at pages that do not exist, inherited from the markdown sources. The
  build does not fail on them (`failOnError: false` in `vite.config.ts`) and readers get a 404,
  but each is a real defect. `npm test` lists them.
- One page, `tidde/user-guide/overview-ref`, still uses a retired product name.
- Four tests in `src/test/consent.test.ts` fail because `localStorage` is missing from the test
  environment. They fail independently of the code they test.
