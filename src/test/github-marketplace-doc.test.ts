import { describe, expect, it } from "vitest";
import { getDoc, generateProductLlmsTxt, getDocsByGuide, searchDocs } from "@/lib/docs/registry";
import { validateOkfDocument } from "@/lib/docs/okf";
import { createMarkdownExport } from "@/lib/docs/export";
import { generateSitemapXml } from "@/routes/sitemap[.]xml";

describe("TIDDE GitHub Marketplace guide discovery", () => {
  const slug = "github-marketplace-configuration";
  const path = `/tidde/admin-guide/${slug}`;

  it("registers the missing guide as valid OKF in TIDDE administration", () => {
    const doc = getDoc("tidde", "admin-guide", slug);
    expect(doc).toBeDefined();
    if (!doc) throw new Error("GitHub Marketplace guide is missing");
    expect(validateOkfDocument(doc.rawMarkdown)).toEqual({ valid: true, errors: [] });
    expect(getDocsByGuide("tidde", "admin-guide").map((page) => page.id)).toContain(doc.id);
  });

  it("makes the guide discoverable in TIDDE search and AI indexes", () => {
    const results = searchDocs("github marketplace", "tidde", "admin-guide");
    expect(results[0]?.doc.slug).toBe(slug);
    expect(generateProductLlmsTxt("tidde")).toContain(`https://docs.runink.org/raw${path}.md`);
    expect(generateSitemapXml()).toContain(`<loc>https://docs.runink.org${path}</loc>`);
  });

  it("exports the complete guide as an offline Markdown file", async () => {
    const doc = getDoc("tidde", "admin-guide", slug);
    if (!doc) throw new Error("GitHub Marketplace guide is missing");
    const { blob, filename } = createMarkdownExport(doc);
    expect(filename).toBe("tidde-admin-guide-github-marketplace-configuration.md");
    const content = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blob);
    });
    expect(content).toBe(doc.rawMarkdown);
  });
});