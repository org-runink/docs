import { describe, expect, it } from "vitest";
import { getAllDocs } from "@/lib/docs/registry";
import { extractImageTargets, extractLinkTargets, resolveDocLink, resolveImage } from "@/lib/docs/links";

describe("internal links", () => {
  it("resolve to a staged page from every documentation page", () => {
    const broken: string[] = [];
    let internal = 0;
    for (const doc of getAllDocs()) {
      for (const href of extractLinkTargets(doc.body)) {
        const target = resolveDocLink(href, doc.id);
        if (target.kind === "external" || target.kind === "anchor") continue;
        internal++;
        if (target.kind === "broken") broken.push(`${doc.id} -> ${href}`);
      }
    }
    console.log(`internal links checked: ${internal}, unresolved: ${broken.length}`);
    expect(broken).toEqual([]);
  });

  it("resolve every image to a staged file (an image whose source is missing fails the build)", () => {
    const broken: string[] = [];
    let images = 0;
    for (const doc of getAllDocs()) {
      for (const src of extractImageTargets(doc.body)) {
        images++;
        if (!resolveImage(src, doc.id)) broken.push(`${doc.id} -> ${src}`);
      }
    }
    console.log(`images checked: ${images}, unresolved: ${broken.length}`);
    expect(broken).toEqual([]);
    expect(images).toBeGreaterThan(0);
  });

  it("serves the BARN home page logo from its _brand folder", () => {
    expect(resolveImage("../_brand/runink_BARN.png", "barn/user-guide/index")).toBe("_brand/barn/runink_BARN.png");
    expect(resolveImage("../_brand/missing.png", "barn/user-guide/index")).toBeUndefined();
    expect(resolveImage("https://example.com/x.png", "barn/user-guide/index")).toBeUndefined();
  });
});
