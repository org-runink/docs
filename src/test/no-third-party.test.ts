import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The site must not make a request to Google (or any other font host) at page load: that sends the
// reader's IP address before a consent choice. Fonts are self-hosted from public/fonts/.
const root = path.resolve(__dirname, "../..");
const FONT_HOSTS = /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.adobe\.com|cdn\.fontawesome\.com|use\.fontawesome\.com|kit\.fontawesome\.com|fast\.fonts\.net|fonts\.bunny\.net|cdnjs\.cloudflare\.com\/ajax\/libs\/font/i;

function walk(dir: string, exts: RegExp, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "node_modules" || name === ".git") continue;
      walk(p, exts, out);
    } else if (exts.test(name)) out.push(p);
  }
  return out;
}

function offenders(files: string[]): string[] {
  const bad: string[] = [];
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    const m = FONT_HOSTS.exec(text);
    if (m) bad.push(`${path.relative(root, f)}: ${m[0]}`);
  }
  return bad;
}

describe("no third-party font host", () => {
  it("source HTML, CSS and the document head reference none", () => {
    // This test file and the scan script name the hosts on purpose.
    const files = [
      ...walk(path.join(root, "src"), /\.(css|html|tsx?)$/).filter((f) => !f.endsWith("no-third-party.test.ts")),
      ...walk(path.join(root, "public"), /\.(css|html)$/),
      ...["index.html"].map((f) => path.join(root, f)).filter(existsSync),
    ];
    console.log(`font-host scan: ${files.length} source files`);
    expect(offenders(files)).toEqual([]);
  });

  it("built HTML and CSS (dist/client, when a build exists) reference none", () => {
    const dist = path.join(root, "dist/client");
    if (!existsSync(dist)) return;
    const files = walk(dist, /\.(html|css)$/);
    console.log(`font-host scan: ${files.length} built files`);
    expect(offenders(files)).toEqual([]);
  });

  it("every @font-face url() is a local file under public/fonts and is a woff2", () => {
    const css = readFileSync(path.join(root, "src/styles.css"), "utf8");
    const urls = [...css.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/g)].map((m) => m[1] as string);
    const fontUrls = urls.filter((u) => /\.(woff2?|ttf|otf|eot)$/i.test(u));
    expect(fontUrls.length).toBeGreaterThanOrEqual(4);
    for (const u of fontUrls) {
      expect(u.startsWith("/fonts/"), `${u} must be a /fonts/ path`).toBe(true);
      const file = path.join(root, "public", u);
      expect(existsSync(file), `${u} missing`).toBe(true);
      expect(readFileSync(file).subarray(0, 4).toString("latin1")).toBe("wOF2");
    }
    expect(css).toMatch(/font-display:\s*swap/);
    expect(existsSync(path.join(root, "public/fonts/LICENSES.txt"))).toBe(true);
  });
});
