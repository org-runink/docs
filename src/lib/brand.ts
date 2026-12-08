// SPDX-License-Identifier: LicenseRef-Runink-Proprietary
// SPDX-FileCopyrightText: 2026 Runink

/**
 * Resolves a site-absolute path against the path this site is actually served from.
 *
 * GitHub Pages serves this project from a subpath (https://org-runink.github.io/docs/), and the
 * repository has no CNAME. Three kinds of URL do NOT get rewritten for us and need this:
 *
 *   - images in `public/`, whose URL is a plain string in a `.asset.json` file -- Vite's `base`
 *     only rewrites assets it processes itself, never a string it never saw;
 *   - `<link rel="icon">` hrefs written by hand in the document head;
 *   - plain `<a href>` to our own routes, which bypass the router and so never see its basepath.
 *
 * Each of those asked for `/brand/...`, `/favicon-runink.png`, `/llms.txt` and 404'd, while the
 * stylesheet beside them loaded from `/docs/assets/` perfectly well.
 *
 * `BASE_URL` is whatever `DOCS_BASE` set in vite.config.ts and already carries its trailing
 * slash, so moving this site to a domain root is one flag and a rebuild, with nothing to keep in
 * step by hand.
 */
export const withBase = (url: string): string =>
  `${import.meta.env.BASE_URL}${url.replace(/^\//, "")}`;

/** `withBase` under the name the brand-image call sites use. Same function, clearer at the point of use. */
export const brand = withBase;
