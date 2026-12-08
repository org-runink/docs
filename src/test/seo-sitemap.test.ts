import { describe, expect, it } from "vitest";
import { generateSitemapXml } from "@/routes/sitemap[.]xml";
import { getAllDocs, getDoc, getGuideMeta, getProductMeta, PRODUCTS } from "@/lib/docs/registry";
import { buildArticleJsonLd, buildProductJsonLd, buildSiteJsonLd, SITE_URL } from "@/lib/docs/seo";

describe("SEO sitemap", () => {
  it("uses https://docs.runink.org for every entry and excludes internal /apps routes", () => {
    const xml = generateSitemapXml(SITE_URL);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] as string);
    expect(locs.length).toBeGreaterThan(440);
    for (const loc of locs) {
      expect(loc.startsWith("https://docs.runink.org/")).toBe(true);
      expect(loc).not.toContain("/apps");
      expect(loc).not.toContain("lovable.app");
    }
  });
});

describe("SEO structured data", () => {
  it("emits rich TechArticle and distinct BreadcrumbList entries for documentation guides", () => {
    const doc = getDoc("tidde", "user-guide", "overview");
    expect(doc).toBeDefined();
    if (!doc) return;

    const jsonLd = buildArticleJsonLd(doc, getProductMeta("tidde"), getGuideMeta("user-guide"));
    const article = jsonLd["@graph"][0] as Record<string, unknown>;
    const breadcrumbs = jsonLd["@graph"][1] as {
      itemListElement: { position: number; item: string }[];
    };

    expect(article["@type"]).toBe("TechArticle");
    expect(article["datePublished"]).toBe(doc.frontmatter.updated);
    expect(article["dateModified"]).toBe(doc.frontmatter.updated);
    expect(article["proficiencyLevel"]).toBe("Beginner");
    expect(article["timeRequired"]).toMatch(/^PT\d+M$/);
    expect(article["mainEntityOfPage"]).toEqual({
      "@type": "WebPage",
      "@id": "https://docs.runink.org/tidde/user-guide/overview",
    });

    const items = breadcrumbs.itemListElement.map((entry) => entry.item);
    expect(new Set(items).size).toBe(items.length);
    expect(items[2]).toBe("https://docs.runink.org/tidde#user-guide");
  });

  it("includes organization logo and product guide list in site and product JSON-LD", () => {
    const site = buildSiteJsonLd();
    const org = site["@graph"][0] as Record<string, unknown>;
    expect(org["logo"]).toEqual({
      "@type": "ImageObject",
      url: "https://docs.runink.org/favicon-runink.png",
    });

    const productJsonLd = buildProductJsonLd(getProductMeta("tidde"), 87);
    const collection = productJsonLd["@graph"][1] as {
      mainEntity: { itemListElement: { url: string }[] };
    };
    expect(collection.mainEntity.itemListElement).toHaveLength(3);
    expect(collection.mainEntity.itemListElement[0]?.url).toBe(
      "https://docs.runink.org/tidde#user-guide",
    );
  });
});