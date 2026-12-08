import { describe, expect, it } from "vitest";
import { validateOkfDocument } from "@/lib/docs/okf";
import {
  generateProductLlmsTxt,
  getAllDocs,
  getDoc,
  getDocsByGuide,
  getGuideMeta,
  getProductMeta,
  GUIDES,
  PRODUCTS,
  searchDocs,
} from "@/lib/docs/registry";
import { buildAiPromptUrls, buildArticleJsonLd, estimateReadingMinutes } from "@/lib/docs/seo";
import { generateSitemapXml } from "@/routes/sitemap[.]xml";

describe("OKF v0.3 documentation corpus", () => {
  it("includes all seven official Runink books (TIDDE, PULSE, FACE, LUNA, RIVER, Runi, BARN) with no Platform section", () => {
    expect(PRODUCTS.map((p) => p.id)).toEqual(["tidde", "pulse", "face", "luna", "river", "runi", "barn"]);
  });

  it("validates every documentation page as conformant OKF v0.3 Markdown", () => {
    const docs = getAllDocs();
    expect(docs.length).toBeGreaterThanOrEqual(445);
    for (const doc of docs) {
      const result = validateOkfDocument(doc.rawMarkdown);
      expect(result.valid, `${doc.id}: ${result.errors.join("; ")}`).toBe(true);
      expect(doc.frontmatter.okfVersion).toBe("0.3");
      expect(/\{\{[<%]/.test(doc.body), `Hugo shortcode in ${doc.id}`).toBe(false);
    }
  });

  it("attaches tool mascot logos for all seven Runink books, served by us", () => {
    // The path matters as much as the presence: these used to be fetched from the site
    // generator's asset CDN, which a static build of ours cannot reach. They are our files now.
    for (const id of ["tidde", "pulse", "face", "luna", "river", "runi", "barn"] as const) {
      const meta = PRODUCTS.find((p) => p.id === id);
      expect(meta?.logoUrl, `missing logoUrl for ${id}`).toMatch(/^\/brand\//);
    }
  });

  it("provides User, Developer, and Admin guides for every product (User + Developer for Runi and BARN)", () => {
    for (const product of PRODUCTS) {
      for (const guide of GUIDES) {
        if ((product.id === "runi" || product.id === "barn") && guide.id === "admin-guide") continue;
        const pages = getDocsByGuide(product.id, guide.id);
        expect(pages.length, `${product.id}/${guide.id} should have pages`).toBeGreaterThan(0);
      }
    }
  });

  it("finds product-specific technical references via search", () => {
    const mqttHits = searchDocs("sparkplug-b", "face");
    expect(mqttHits.length).toBeGreaterThan(0);
    expect(mqttHits.every((r) => r.doc.product === "face")).toBe(true);

    const faceAdminHits = searchDocs("postgres", "face", "admin-guide");
    expect(faceAdminHits.length).toBeGreaterThan(0);
    expect(faceAdminHits.every((r) => r.doc.product === "face" && r.doc.guide === "admin-guide")).toBe(true);

    const s6Hits = searchDocs("s6-rc", "river");
    expect(s6Hits.length).toBeGreaterThan(0);
    expect(s6Hits.every((r) => r.doc.product === "river")).toBe(true);
  });

  it("uses TIDDE consistently with no legacy FORGE, TIDE, or Runink Core product references", () => {
    const forbidden = /\b(FORGE|TIDE|Runink Core|Ask Core|Core \+)\b/;
    for (const product of PRODUCTS) {
      expect(forbidden.test(product.summary), `product ${product.id} summary`).toBe(false);
      expect(forbidden.test(product.badge), `product ${product.id} badge`).toBe(false);
    }
    // The console's studio section is labelled FORGE in the rail and TIDE-ENROL-nnn are error codes in
    // the enrolment crate; both are in the sources on main and are not the retired product names.
    const retiredInPages = /\b(TIDE|Runink Core|Ask Core|Core \+)\b/;
    for (const doc of getAllDocs()) {
      const text = doc.rawMarkdown.replace(/TIDE-ENROL-\d+/g, "");
      expect(retiredInPages.test(text), `legacy name in ${doc.id}`).toBe(false);
    }
  });

  it("generates SEO/GEO/AEO/AIO artifacts: sitemap.xml, per-product llms.txt, TechArticle JSON-LD, and AI deep links", () => {
    const sitemap = generateSitemapXml();
    expect(sitemap).toContain("<urlset");
    expect(sitemap).toContain("<loc>https://docs.runink.org/</loc>");
    expect(sitemap).toContain("<loc>https://docs.runink.org/tidde</loc>");
    expect(sitemap).toContain("<loc>https://docs.runink.org/tidde/user-guide/overview</loc>");

    const tiddeLlms = generateProductLlmsTxt("tidde");
    expect(tiddeLlms).toContain("# Runink TIDDE Documentation");
    expect(tiddeLlms).toContain("https://docs.runink.org/raw/tidde/user-guide/overview.md");

    const doc = getDoc("tidde", "user-guide", "overview");
    expect(doc).toBeDefined();
    const articleLd = buildArticleJsonLd(
      doc!,
      getProductMeta("tidde"),
      getGuideMeta("user-guide"),
    );
    const types = articleLd["@graph"].map((node) => node["@type"]);
    expect(types).toEqual(["TechArticle", "BreadcrumbList"]);
    expect(estimateReadingMinutes(doc!.body)).toBeGreaterThanOrEqual(1);

    const aiUrls = buildAiPromptUrls(doc!, getProductMeta("tidde"));
    expect(aiUrls.prompt).toContain("https://docs.runink.org/raw/tidde/user-guide/overview.md");
    // The docs never link a reader out to another vendor's assistant.
    expect(Object.keys(aiUrls)).toEqual(["prompt"]);
  });
});