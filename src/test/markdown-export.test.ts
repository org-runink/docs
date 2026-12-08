import { describe, expect, it } from "vitest";
import { createMarkdownExport } from "@/lib/docs/export";
import { getAllDocs } from "@/lib/docs/registry";

describe("offline Markdown exports", () => {
  it("exports the complete OKF source of every documentation page without truncation", async () => {
    const docs = getAllDocs();
    expect(docs.length).toBeGreaterThanOrEqual(445);
    for (const doc of docs) {
      const { blob } = createMarkdownExport(doc);
      expect(blob.type).toBe("text/markdown;charset=utf-8");
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsText(blob);
      });
      expect(content, doc.id).toBe(doc.rawMarkdown);
    }
  });

  it("uses unique application and guide-qualified .md filenames", () => {
    const filenames = getAllDocs().map((doc) => createMarkdownExport(doc).filename);
    expect(new Set(filenames).size).toBe(filenames.length);
    expect(filenames).toContain("tidde-user-guide-overview.md");
  });
});