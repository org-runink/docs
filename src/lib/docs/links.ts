// SPDX-License-Identifier: LicenseRef-Runink-Proprietary
// SPDX-FileCopyrightText: 2026 Runink
//
// One rule for every internal link in the documentation, used by the page renderer and by the
// link-check test, so a link that passes the build is a link that works for a reader.
//
// The sources are written in several styles. All of them resolve here:
//   /<product>/<guide>/<slug>        a staged page's own URL
//   /<product>/docs/<path>           a source path: <product>/docs/<path>(.md), also a folder's index
//   ./x.md, ../x/, ../../p/docs/x/   relative to the SOURCE file; also relative to the page's URL
//                                    (the form a folder-style site uses), and when that climbs out
//                                    of the product folder, the <product>/docs/<path> it names
// External links, mailto: and in-page anchors are not internal and are never reported.
//
// The manifest is written by scripts/stage-content.sh: product, guide, slug, source path.
import manifestRaw from "@/content/docs/_manifest.tsv?raw";
import assetsRaw from "@/content/docs/_assets.tsv?raw";

interface Row {
  id: string;
  source: string; // <product>/docs/<path>.md
}

const rows: Row[] = manifestRaw
  .split("\n")
  .filter(Boolean)
  .map((line) => {
    const [product, guide, slug, source] = line.split("\t");
    return { id: `${product}/${guide}/${slug}`, source: source ?? "" };
  });

const idBySource = new Map(rows.map((r) => [r.source.replace(/\.md$/, ""), r.id]));
const sourceById = new Map(rows.map((r) => [r.id, r.source]));

// Images staged from <product>/_brand: repository path -> public path (no base; see withBase).
const publicBySource = new Map(
  assetsRaw
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split("\t") as [string, string]),
);

export type LinkTarget =
  | { kind: "external" }
  | { kind: "anchor" }
  | { kind: "doc"; id: string; hash: string }
  | { kind: "broken" };

function normalize(path: string): string {
  const out: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (out.length && out[out.length - 1] !== "..") out.pop();
      else out.push("..");
    } else out.push(part);
  }
  return out.join("/");
}

function bySource(path: string): string | undefined {
  const p = path.replace(/\.md$/, "");
  return idBySource.get(p) ?? idBySource.get(`${p}/_index`) ?? idBySource.get(`${p}/index`);
}

const SITE_PAGES = /^\/?(?:(?:llms(?:-full)?\.txt|sitemap\.xml|privacy)|(?:tidde|pulse|face|luna|river|runi|barn)|raw\/.+)?$/;

export function resolveDocLink(href: string, fromId: string): LinkTarget {
  // Our own origin written in full is checked like a site-root path.
  href = href.replace(/^https:\/\/docs\.runink\.org(?=\/|$)/, "") || "/";
  if (/^(https?:|mailto:|tel:|\/\/)/i.test(href)) return { kind: "external" };
  if (href.startsWith("#")) return { kind: "anchor" };
  const hashAt = href.indexOf("#");
  const hash = hashAt >= 0 ? href.slice(hashAt) : "";
  const path = (hashAt >= 0 ? href.slice(0, hashAt) : href).split("?", 1)[0] ?? "";
  const found = (id: string | undefined): LinkTarget =>
    id && sourceById.has(id) ? { kind: "doc", id, hash } : { kind: "broken" };

  if (path.startsWith("/")) {
    const clean = normalize(path);
    if (SITE_PAGES.test(clean)) return { kind: "anchor" };
    if (sourceById.has(clean)) return found(clean);
    if (/^[^/]+\/docs\//.test(clean)) return found(bySource(clean));
    return { kind: "broken" };
  }

  const from = sourceById.get(fromId);
  const fromDir = from ? from.replace(/[^/]*$/, "") : "";
  if (from) {
    const hit = bySource(normalize(`${fromDir}${path}`));
    if (hit) return found(hit);
  }
  const [product, guide, slug] = fromId.split("/");
  const urlStyle = normalize(`${product}/${guide}/${slug}/${path}`);
  if (sourceById.has(urlStyle)) return found(urlStyle);
  // Climbed out of the product folder: what is left after the leading ../ is a repository path.
  const stripped = normalize(`${fromDir}${path}`).replace(/^(\.\.\/)+/, "");
  if (/^[^/]+\/docs\//.test(stripped)) return found(bySource(stripped));
  return { kind: "broken" };
}

/** Every inline link target in a page body, code excluded. Images are not links. */
export function extractLinkTargets(body: string): string[] {
  const text = body.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  const out: string[] = [];
  for (const m of text.matchAll(/(!?)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    if (m[1] === "!" || !m[2]) continue;
    out.push(m[2]);
  }
  return out;
}

/** Every image target in a page body, code excluded. */
export function extractImageTargets(body: string): string[] {
  const text = body.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  const out: string[] = [];
  for (const m of text.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) if (m[1]) out.push(m[1]);
  return out;
}

/**
 * The public path (no base) of an image written in a page, or undefined when its file was not
 * staged. Remote images are not allowed: a page must not make a reader's browser call another host.
 * Relative targets resolve against the SOURCE file, so `../_brand/x.png` in barn/docs/index.md is
 * barn/_brand/x.png.
 */
export function resolveImage(src: string, fromId: string): string | undefined {
  if (/^(https?:|\/\/|data:)/i.test(src)) return undefined;
  const from = sourceById.get(fromId);
  const fromDir = from ? from.replace(/[^/]*$/, "") : "";
  return publicBySource.get(normalize(src.startsWith("/") ? src : `${fromDir}${src}`));
}
