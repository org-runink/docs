import { describe, expect, it } from "vitest";
import { getAllDocs } from "@/lib/docs/registry";
import { extractLinkTargets, resolveDocLink } from "@/lib/docs/links";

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
});
