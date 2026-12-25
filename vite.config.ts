// SPDX-License-Identifier: LicenseRef-Runink-Proprietary
// SPDX-FileCopyrightText: 2026 Runink
//
// The build, composed from the plugins themselves.
//
// This replaces the generated build preset, which bundled these plugins and defaulted the
// output to a Cloudflare Worker. We publish static files, so the preset it chose was the one
// thing we could not keep -- and a build config we cannot read is a poor place for that decision
// to live. Everything it did is below, in the open.
//
// Plugin order matters: tanstackStart before viteReact, and tsConfigPaths first so the `@` alias
// resolves for every plugin after it.

import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

// GitHub Pages serves this project at https://org-runink.github.io/docs/, a SUBPATH, and the
// repository has no CNAME. A site built for "/" puts its assets at /assets/... which is not where
// they live under a subpath, so every one of them 404s and the page renders unstyled or blank.
//
// DOCS_BASE carries it so the decision is not welded into the build: set DOCS_BASE=/ and rebuild
// the day a custom domain (docs.runink.org) serves this at the root. src/router.tsx reads the
// same value back through import.meta.env.BASE_URL, so the router and the assets cannot disagree.
const BASE = process.env.DOCS_BASE ?? "/docs/";

export default defineConfig({
  base: BASE,
  plugins: [
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart({
      // src/server.ts is our SSR error wrapper; the bundled server entry is redirected to it.
      server: { entry: "server" },
      // Static output: every documentation page is rendered at build time and served as a file,
      // because GitHub Pages runs no server. The assistant does not need one -- the browser
      // calls docsagent directly.
      // Broken internal links are caught before this step by `npm run check-links` (part of
      // `npm run build`), so a missing page is not left to the prerender crawl to discover.
      prerender: { enabled: true, crawlLinks: true, failOnError: false },
      // The sitemap is linked from robots.txt only, which the crawl does not follow, so it is
      // named here; without it docs.runink.org/sitemap.xml was a 404 on the static host.
      pages: [{ path: "/sitemap.xml", prerender: { enabled: true } }],
      spa: { enabled: true },
    }),
    viteReact(),
  ],
  resolve: {
    // React and the router must be single copies, or hooks fail at runtime in the built app.
    dedupe: ["react", "react-dom", "@tanstack/react-router"],
  },
});
