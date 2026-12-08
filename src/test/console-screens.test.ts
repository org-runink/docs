import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getDoc } from "@/lib/docs/registry";

const CONSOLE_ROUTES = ["apps.tidde.tsx", "apps.pulse.tsx", "apps.face.tsx"];

function consoleSource(file: string): string {
  const source = readFileSync(join(process.cwd(), "src", "routes", file), "utf8");
  if (file !== "apps.tidde.tsx") return source;
  return source + readFileSync(join(process.cwd(), "src", "components", "apps", "tidde-nav.ts"), "utf8")
    + readFileSync(join(process.cwd(), "src", "components", "apps", "TiddeSidebarShell.tsx"), "utf8");
}

function docsPaths(source: string): { product: string; guide: string; slug: string }[] {
  const pattern =
    /docsPath:\s*\{\s*product:\s*"(\w+)",\s*guide:\s*"([\w-]+)",\s*slug:\s*"([\w-]+)"/g;
  return [...source.matchAll(pattern)].map((match) => ({
    product: match[1] as string,
    guide: match[2] as string,
    slug: match[3] as string,
  }));
}

describe("Application console screens", () => {
  for (const file of CONSOLE_ROUTES) {
    it(`${file} links every screen to a documentation page that exists`, () => {
      const paths = docsPaths(consoleSource(file));
      expect(paths.length).toBeGreaterThanOrEqual(6);
      for (const path of paths) {
        expect(
          getDoc(path.product, path.guide, path.slug),
          `${file} points at a missing page: ${path.product}/${path.guide}/${path.slug}`,
        ).toBeDefined();
      }
    });

    it(`${file} keeps its sample workspaces and activity local to the preview`, () => {
      const source = consoleSource(file);
      if (file === "apps.tidde.tsx") {
        expect(source).toContain('from "@/components/apps/tidde-data"');
        expect(source).toContain("TIDDE_WORKSPACES");
        expect(source).toContain("TIDDE_NOTIFICATIONS");
        return;
      }
      expect(source).toMatch(/workspaces=\{[A-Z][A-Z_]+WORKSPACES\}/);
      expect(source).toMatch(/notifications=\{[A-Z][A-Z_]+NOTIFICATIONS\}/);
    });

    it(`${file} never uses the retired product names`, () => {
      const source = consoleSource(file).toUpperCase();
      for (const retired of ["FORGE", "TIDE"]) {
        expect(source, `${file} still mentions ${retired}`).not.toContain(retired);
      }
    });
  }

  it("keeps internal console routes unlinked from public documentation pages", () => {
    const homeSource = readFileSync(join(process.cwd(), "src", "routes", "index.tsx"), "utf8");
    const docsShellSource = readFileSync(
      join(process.cwd(), "src", "components", "docs", "DocsShell.tsx"),
      "utf8",
    );
    expect(homeSource).not.toContain('"/apps');
    expect(docsShellSource).not.toContain('"/apps');
  });
});
