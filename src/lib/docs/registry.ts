import runinkLogo from "@/assets/runink-logo.png.asset.json";
import faceLogo from "@/assets/runink-face-logo.png.asset.json";
import lunaLogo from "@/assets/runink-luna-logo.png.asset.json";
import pulseLogo from "@/assets/runink-pulse-logo.png.asset.json";
import riverLogo from "@/assets/runink-river-logo.png.asset.json";
import runiLogo from "@/assets/runink-runi-logo.png.asset.json";
import tiddeLogo from "@/assets/runink-tidde-logo.png.asset.json";
import { buildOkfFrontmatter, extractHeadings, parseOkfMarkdown } from "./okf";
import type { DocPage, GuideId, GuideMeta, ProductId, ProductMeta, SearchResult } from "./types";

// GitHub Pages serves this site from a subpath (/docs/). A logo URL is a plain string inside a
// JSON file, and Vite's `base` only rewrites assets it processes itself -- never a string it
// never saw, which is why the logos pointed at /brand/... and 404'd while the stylesheet beside
// them loaded fine. Every logoUrl in the app passes through this file, so prefixing here is the
// one change that reaches all of them. BASE_URL already carries its trailing slash.
import { brand } from "@/lib/brand";

export const PRODUCTS: ProductMeta[] = [
  {
    id: "tidde",
    name: "TIDDE",
    fullName: "Runink TIDDE",
    tagline: "Trusted Intelligence for Developer & Data Experience",
    summary:
      "Unified sovereign engineering and data control plane: autonomous engineering agents, clusters, DataEx governance, Knowledge Graph, and TIDDE Studio.",
    badge: "Control Plane",
    category: "product",
    logoUrl: brand(tiddeLogo.url),
    defaultPath: { product: "tidde", guide: "user-guide", slug: "overview" },
  },
  {
    id: "pulse",
    name: "PULSE",
    fullName: "Runink PULSE",
    tagline: "Prescriptive Unified Lead & Social Engine",
    summary:
      "Sovereign autonomous marketing and growth engine: brand diagnostics, growth plans, opportunities, creative studio, outreach approvals, and autopilot loops.",
    badge: "Growth & Marketing",
    category: "product",
    logoUrl: brand(pulseLogo.url),
    defaultPath: { product: "pulse", guide: "user-guide", slug: "overview" },
  },
  {
    id: "face",
    name: "FACE",
    fullName: "Runink FACE",
    tagline: "Fulfilment Autonomous Claims Engine",
    summary:
      "Supply chain and operational intelligence: Direct Corpus Interaction, TOON inference, digital twins, live MQTT sensors, OCR forms, and voice agents.",
    badge: "Supply Chain & Twins",
    category: "product",
    logoUrl: brand(faceLogo.url),
    defaultPath: { product: "face", guide: "user-guide", slug: "overview" },
  },
  {
    id: "luna",
    name: "LUNA",
    fullName: "Runink LUNA",
    tagline: "Sovereign Personal Companion App",
    summary:
      "An Android companion on Google Play that builds your training plan from 868 real movements, works out meal targets from your training week, keeps your streaks and talks with you by voice or text. Start with a 14-day free trial.",
    badge: "Personal Companion",
    category: "product",
    logoUrl: brand(lunaLogo.url),
    operatingSystem: "Android",
    installUrl: "https://play.google.com/store/apps/details?id=org.runink.luna",
    defaultPath: { product: "luna", guide: "user-guide", slug: "index" },
  },
  {
    id: "river",
    name: "RIVER",
    fullName: "Runink River",
    tagline: "Hardened Workstation OS with s6, ZFS & Zen Kernel",
    summary:
      "Boot-from-USB Linux desktop built on s6 init (the ISO boots with no systemd-linked package), linux-runink zen kernel, encrypted ZFS boot environments, default-deny nftables, and river-sandbox.",
    badge: "Workstation OS",
    category: "open-source",
    logoUrl: brand(riverLogo.url),
    defaultPath: { product: "river", guide: "user-guide", slug: "overview" },
  },
  {
    id: "runi",
    name: "Runi",
    fullName: "Runi Go Packages",
    tagline: "Eighteen Zero-Dependency Go Packages for Data & AI",
    summary:
      "Open-source Go library collection covering TOON encoding, BM25 search, drift detection, ARIMAX forecasting, Avro, rate/throttle control, and statistics with zero external dependencies.",
    badge: "Go Library · OSS",
    category: "open-source",
    logoUrl: brand(runiLogo.url),
    defaultPath: { product: "runi", guide: "user-guide", slug: "overview" },
  },
  {
    id: "barn",
    name: "BARN",
    fullName: "Runink BARN",
    tagline: "The Application Metastore Engine",
    summary:
      "Where an application keeps its own data: settings, catalogs, business content, logs and state, held as tables on an object server and read through the SQL gateway.",
    badge: "Metastore · OSS",
    category: "open-source",
    logoUrl: brand("/brand/runink-barn-logo.png"),
    defaultPath: { product: "barn", guide: "user-guide", slug: "index" },
  },
];

/**
 * The assistants the home page chat picker offers. This is deliberately NOT PRODUCTS: the general
 * Runink assistant has no guide of its own, and a product entry would leak into the navigation and
 * need a documentation page. A "product" entry opens that product's guide assistant; "runink"
 * opens the general assistant that also answers on runink.org.
 */
export type ChatAssistant =
  | { kind: "runink"; id: "runink"; name: string; tagline: string; logoUrl: string }
  | { kind: "product"; id: ProductId; name: string; tagline: string; logoUrl?: string; product: ProductMeta };

export const CHAT_ASSISTANTS: ChatAssistant[] = [
  {
    kind: "runink",
    id: "runink",
    name: "RUNINK",
    tagline: "General questions about Runink",
    logoUrl: brand(runinkLogo.url),
  },
  ...PRODUCTS.map(
    (product): ChatAssistant => ({
      kind: "product",
      id: product.id,
      name: product.name,
      tagline: "Open assistant",
      ...(product.logoUrl ? { logoUrl: product.logoUrl } : {}),
      product,
    }),
  ),
];

export const GUIDES: GuideMeta[] = [
  {
    id: "user-guide",
    label: "User Guide",
    shortLabel: "User",
    description: "Overviews, quickstarts, core concepts, and console components.",
  },
  {
    id: "developer-guide",
    label: "Developer Guide",
    shortLabel: "Developer",
    description: "Architecture, creating connections, API references, CLI, and MCP tools.",
  },
  {
    id: "admin-guide",
    label: "Admin Guide",
    shortLabel: "Admin",
    description: "Implementation, deployment, access and roles, security, and troubleshooting.",
  },
];

// Eagerly load every OKF v0.3 documentation page, staged from the product folders by scripts/stage-content.sh.
const rawModules = import.meta.glob<string>("/src/content/docs/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const VALID_PRODUCTS = new Set<string>(["tidde", "pulse", "face", "luna", "river", "runi", "barn"]);
const VALID_GUIDES = new Set<string>(["user-guide", "developer-guide", "admin-guide"]);

function loadDocs(): DocPage[] {
  const docs: DocPage[] = [];

  for (const [filePath, rawMarkdown] of Object.entries(rawModules)) {
    // Expected: /src/content/docs/<product>/<guide>/<slug>.md
    const match = /^\/src\/content\/docs\/([^/]+)\/([^/]+)\/([^/]+)\.md$/.exec(filePath);
    if (!match) continue;
    const [, productStr, guideStr, slug] = match;
    if (!productStr || !guideStr || !slug) continue;
    if (slug === "log") continue;
    if (!VALID_PRODUCTS.has(productStr) || !VALID_GUIDES.has(guideStr)) continue;

    const product = productStr as ProductId;
    const guide = guideStr as GuideId;
    const { rawFrontmatter, body } = parseOkfMarkdown(rawMarkdown);
    const frontmatter = buildOkfFrontmatter(rawFrontmatter, product, guide, slug);
    const headings = extractHeadings(body);

    docs.push({
      id: `${product}/${guide}/${slug}`,
      product,
      guide,
      slug,
      rawMarkdown,
      body,
      frontmatter,
      headings,
      rawPath: `/raw/${product}/${guide}/${slug}.md`,
    });
  }

  const productRank = new Map(PRODUCTS.map((p, idx) => [p.id, idx]));
  const guideRank = new Map(GUIDES.map((g, idx) => [g.id, idx]));

  docs.sort((a, b) => {
    const pDiff = (productRank.get(a.product) ?? 99) - (productRank.get(b.product) ?? 99);
    if (pDiff !== 0) return pDiff;
    const gDiff = (guideRank.get(a.guide) ?? 99) - (guideRank.get(b.guide) ?? 99);
    if (gDiff !== 0) return gDiff;
    if (a.frontmatter.order !== b.frontmatter.order) {
      return a.frontmatter.order - b.frontmatter.order;
    }
    return a.frontmatter.title.localeCompare(b.frontmatter.title);
  });

  return docs;
}

const ALL_DOCS: DocPage[] = loadDocs();

export function isProductId(value: string): value is ProductId {
  return VALID_PRODUCTS.has(value);
}

export function isGuideId(value: string): value is GuideId {
  return VALID_GUIDES.has(value);
}

export function getProductMeta(product: ProductId): ProductMeta {
  return PRODUCTS.find((p) => p.id === product) ?? PRODUCTS[0]!;
}

export function getGuideMeta(guide: GuideId): GuideMeta {
  return GUIDES.find((g) => g.id === guide) ?? GUIDES[0]!;
}

export function getAllDocs(): DocPage[] {
  return ALL_DOCS;
}

export function getDocsByProduct(product: ProductId): DocPage[] {
  return ALL_DOCS.filter((d) => d.product === product);
}

export function getProductDocs(product: ProductId): DocPage[] {
  return ALL_DOCS.filter((d) => d.product === product);
}

export function getDocsByGuide(product: ProductId, guide: GuideId): DocPage[] {
  return ALL_DOCS.filter((d) => d.product === product && d.guide === guide);
}

export function getDoc(product: string, guide: string, slug: string): DocPage | undefined {
  return ALL_DOCS.find((d) => d.product === product && d.guide === guide && d.slug === slug);
}

export function getPrevNext(doc: DocPage): { prev?: DocPage; next?: DocPage } {
  const list = getProductDocs(doc.product);
  const idx = list.findIndex((d) => d.id === doc.id);
  if (idx === -1) return {};
  const result: { prev?: DocPage; next?: DocPage } = {};
  const prev = list[idx - 1];
  const next = list[idx + 1];
  if (prev) result.prev = prev;
  if (next) result.next = next;
  return result;
}

export function searchDocs(
  query: string,
  productFilter?: ProductId | "all",
  guideFilter?: GuideId | "all",
): SearchResult[] {
  const q = query.trim().toLowerCase();
  let pool =
    productFilter && productFilter !== "all"
      ? ALL_DOCS.filter((d) => d.product === productFilter)
      : ALL_DOCS;
  if (guideFilter && guideFilter !== "all") {
    pool = pool.filter((d) => d.guide === guideFilter);
  }

  if (!q) {
    return pool.slice(0, 12).map((doc) => ({
      doc,
      snippet: doc.frontmatter.description,
      score: 1,
    }));
  }

  const terms = q.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const doc of pool) {
    const titleLow = doc.frontmatter.title.toLowerCase();
    const descLow = doc.frontmatter.description.toLowerCase();
    const tagsLow = doc.frontmatter.tags.join(" ").toLowerCase();
    const headingsLow = doc.headings.map((h) => h.text.toLowerCase()).join(" ");
    const bodyLow = doc.body.toLowerCase();

    let score = 0;
    let matchedAll = true;

    for (const term of terms) {
      let termScore = 0;
      if (titleLow.includes(term)) termScore += 12;
      if (tagsLow.includes(term)) termScore += 8;
      if (headingsLow.includes(term)) termScore += 6;
      if (descLow.includes(term)) termScore += 5;
      if (bodyLow.includes(term)) termScore += 2;
      if (termScore === 0) {
        matchedAll = false;
        break;
      }
      score += termScore;
    }

    if (!matchedAll) continue;

    // Build contextual snippet around first body match
    let snippet = doc.frontmatter.description;
    const firstTerm = terms[0] ?? q;
    const bodyIdx = bodyLow.indexOf(firstTerm);
    if (bodyIdx !== -1) {
      const start = Math.max(0, bodyIdx - 55);
      const end = Math.min(doc.body.length, bodyIdx + 125);
      const rawSlice = doc.body
        .slice(start, end)
        .replace(/[#`*>\n]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      snippet = `${start > 0 ? "…" : ""}${rawSlice}${end < doc.body.length ? "…" : ""}`;
    }

    results.push({ doc, snippet, score });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 20);
}

export function generateFullCorpusMarkdown(): string {
  const header = [
    "---",
    "type: Knowledge Bundle",
    "title: Runink Documentation Corpus (docs.runink.org)",
    "description: Complete OKF v0.3 documentation bundle for Runink TIDDE, PULSE, FACE, LUNA, RIVER, and Runi.",
    'okf_version: "0.3"',
    'updated: "2026-12-02"',
    "---",
    "",
    "# Runink Documentation — Complete OKF v0.3 Corpus",
    "",
    `Contains ${ALL_DOCS.length} OKF-formatted documentation pages across TIDDE, PULSE, FACE, LUNA, RIVER, and Runi.`,
    "",
  ].join("\n");

  const sections = ALL_DOCS.map(
    (doc) =>
      `\n<!-- OKF-CONCEPT: ${doc.id} | URL: /${doc.product}/${doc.guide}/${doc.slug} | RAW: ${doc.rawPath} -->\n${doc.rawMarkdown.trim()}\n`,
  );

  return `${header}\n---\n${sections.join("\n---\n")}`;
}

export function generateProductLlmsTxt(productId: ProductId): string {
  const product = getProductMeta(productId);
  const lines: string[] = [
    `# ${product.fullName} Documentation`,
    "",
    `> ${product.summary}`,
    "",
    `Product hub: https://docs.runink.org/${product.id}`,
    `Full site index: https://docs.runink.org/llms.txt`,
    "",
  ];

  for (const guide of GUIDES) {
    const docs = getDocsByGuide(productId, guide.id);
    if (docs.length === 0) continue;
    lines.push(`## ${guide.label}`, "");
    for (const doc of docs) {
      const desc = doc.frontmatter.description ? `: ${doc.frontmatter.description}` : "";
      lines.push(`- [${doc.frontmatter.title}](https://docs.runink.org${doc.rawPath})${desc}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}