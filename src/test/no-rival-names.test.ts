import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * No rival is named in anything a reader can see (owner order 2026-12-10).
 *
 * The list is kept as SHA-256 digests of lower-case tokens, so this file does not spell the
 * names it forbids. A page is split into tokens ([a-z0-9] with inner dots), each token is hashed,
 * and a match fails the test. Crawler tokens in public/robots.txt are protocol names and are not
 * scanned; the `CLAUDE.md` file name is one token (`claude.md`) and is not on the list.
 */
const FORBIDDEN = new Set<string>([
  "60965168ce762e949600281ba6d01fee136e5b6e8257b1f216f9025ed324474c",
  "7d3194f79e645c42e4396dda38be04766810ec6a00d00aced3ffc2a0a1f1a9ef",
  "5d72436256ada53828b51895a94bb8489e9f1ac4fe937a8024ef1594e7045ff6",
  "45d780f82c9247fc1142f8b60c12b6c6cd3d9f23dd836cfa6e84c498d2f83292",
  "2f9cb7cda5222087ae8774bc7a30bd0ac7de094e8aa354059072eece2217bbf8",
  "3ea125d0bff386e6754b3782b300016fc79a9cf8f8669c0a5c3db64467ddb681",
  "76e3c7bfe641ea125c0c2e1c5f89349e17b352ed128d528de2443794e7acf870",
  "ec8207a3dde607f7867f8f5390915018488b877761306ffd4ef099f9b3ee16a1",
  "150dc86746a90bad4fc2c3334aeb9b5887b3adad3cc1459446717638605348ef",
  "f3f2184b56f946c6275818ac52ec46744944aa53a6bc8b65d6c796db83529fee",
  "2086d0f715be4a4ddc952562fd2ebf4b87103aa1c20577746b92f887d343f716",
  "5eff7368305ca5d5feaff3c7378129f4e6f0366c29575b705502ff477cf0f4d6",
  "29e1a488361f12d3c5f16307d797dfa0d52a82ff362bc8f68e648cfdf6b3019b",
  "e853b4e183ed08708fa41b2f88448464fcfd3b5e1b60d5ab5be260189df707b0",
  "4b5a26eb3d347cd4f5705f5251111aa0572c8b64d776a9632cd1391e181ac7aa",
  "175bcf622bff2236f846ab4db364865cf071f3c5ed9fca89fdd2bc545711d8e7",
  "5ffdc8c7e252fc2893c10408d011555bcf5ebc17ecad8ac6d5c317466401af7e",
  "042fb4828e27b477361a16d6850efc91715f95e2f04175e52ce8a31ccb4b3278",
  "241aea31bec139f38a76cf7883dffa641937ac3d2f64a8b85046f338d6e2d820",
  "c857d09db23e6822e3600bc06ad8d58f92ed62bc8efd81c753f77048662cb97d",
  "c70eca6b0f88f44d81a41311647e50fda1ac454ec04ffd442b0eb4743a993131",
  "6f7ac1823da81d2e52d1a1549ee69c85bbf8bb56d06682849e7c09da2785ce3b",
  "d931372ba7f836a0bf8405601b0a293927ba20bf368f12b2cf3affc384c8a9da",
  "20fe945b1d4a1481d5e9a994f4ee3ca3a2849e30e7345b5d4f09587083002c3b",
  "bb56ce64d6ccc4a63259f8e7aba6351fd11e8657241180054efffd3e771c2939",
  "50b7110eceb6157fbb15dcef7c2a2fa7fdf4ef79a3b70cac16819adda5b09547",
  "cace491b69555e8d0f77747d47ae54e31ce4cc322fe51a7bdcf64402f3676ebf",
  "4d8bd97f03109ac1ffd4f20894ed216d86476ec97220a3ae5a8a5b3078892139",
  "1c6cda31110c57fa525ac0e19775c6f9ce863cb3eeefbaafae957d3d90138964",
  "b1f74b4e2bd0de0c9f90bdffe4e5813483801661cae223a566d9dede855c7a79",
  "101e21bef69a3df68f36ca31deb6616f10cc70e4bae8eed9ce83a9effb1fd5cb",
  "9e1d80b47a177fc629bef2b616263ad035670e7c896886bddbd8ca45782be97d",
]);

const ROOT = join(__dirname, "..", "..");
const PRODUCTS = ["barn", "face", "luna", "pulse", "river", "runi", "tidde"];

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const digest = (t: string) => createHash("sha256").update(t).digest("hex");
const offending = (text: string) =>
  new Set((text.toLowerCase().match(/[a-z0-9]+(?:\.[a-z0-9]+)*/g) ?? []).filter((t) => FORBIDDEN.has(digest(t)))).size;

const files = [
  ...PRODUCTS.flatMap((p) => walk(join(ROOT, p, "docs")).filter((f) => f.endsWith(".md"))),
  ...walk(join(ROOT, "src")).filter(
    (f) => /\.(ts|tsx)$/.test(f) && !/[\\/](test|ui)[\\/]|\.test\./.test(relative(ROOT, f)),
  ),
  join(ROOT, "public", "llms.txt"),
].filter((f) => existsSync(f));

describe("no rival is named in reader-facing source", () => {
  it("scans the documentation and the site", () => {
    expect(files.length).toBeGreaterThan(300);
  });
  it.each(files.map((f) => [relative(ROOT, f), f]))("%s", (_rel, f) => {
    expect(offending(readFileSync(f as string, "utf8"))).toBe(0);
  });
  it("a listed token is caught and an ordinary sentence is not", () => {
    expect(FORBIDDEN.has(digest("abc"))).toBe(false);
    expect(offending("An ordinary sentence about leads.")).toBe(0);
  });
});
