import type { DocHeading, GuideId, OkfFrontmatter, ProductId } from "./types";

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseInlineList(value: string): string[] {
  const trimmed = value.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) return [];
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  return inner
    .split(",")
    .map((item) => item.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

function unquote(value: string): string {
  const t = value.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

export interface ParsedOkf {
  rawFrontmatter: Record<string, string | string[]>;
  body: string;
}

export function parseOkfMarkdown(raw: string): ParsedOkf {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { rawFrontmatter: {}, body: normalized };
  }

  const endIndex = normalized.indexOf("\n---\n", 4);
  if (endIndex === -1) {
    return { rawFrontmatter: {}, body: normalized };
  }

  const yamlBlock = normalized.slice(4, endIndex);
  const body = normalized.slice(endIndex + 5).replace(/^\n+/, "");
  const rawFrontmatter: Record<string, string | string[]> = {};

  const lines = yamlBlock.split("\n");
  let activeListKey: string | null = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;

    if (activeListKey && /^\s+-\s+/.test(line)) {
      const item = unquote(line.replace(/^\s+-\s+/, ""));
      const existing = rawFrontmatter[activeListKey];
      if (Array.isArray(existing)) {
        existing.push(item);
      } else {
        rawFrontmatter[activeListKey] = [item];
      }
      continue;
    }

    activeListKey = null;
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;

    const key = line.slice(0, colonIdx).trim();
    const rest = line.slice(colonIdx + 1).trim();

    if (!rest) {
      rawFrontmatter[key] = [];
      activeListKey = key;
    } else if (rest.startsWith("[") && rest.endsWith("]")) {
      rawFrontmatter[key] = parseInlineList(rest);
    } else {
      rawFrontmatter[key] = unquote(rest);
    }
  }

  return { rawFrontmatter, body };
}

export function extractHeadings(body: string): DocHeading[] {
  const headings: DocHeading[] = [];
  const lines = body.split("\n");
  let inCodeFence = false;
  const seen = new Map<string, number>();

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const match = /^(#{2,3})\s+(.+)$/.exec(line);
    if (!match) continue;
    const hashes = match[1];
    const rawText = match[2];
    if (!hashes || !rawText) continue;

    const level = hashes.length as 2 | 3;
    const text = rawText.replace(/\s+#+\s*$/, "").trim();
    const baseId = slugifyHeading(text);
    const count = seen.get(baseId) ?? 0;
    seen.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;

    headings.push({ id, text, level });
  }

  return headings;
}

function strVal(map: Record<string, string | string[]>, key: string, fallback = ""): string {
  const v = map[key];
  return typeof v === "string" ? v : fallback;
}

function arrVal(map: Record<string, string | string[]>, key: string): string[] {
  const v = map[key];
  return Array.isArray(v) ? v : [];
}

export function buildOkfFrontmatter(
  map: Record<string, string | string[]>,
  fallbackProduct: ProductId,
  fallbackGuide: GuideId,
  fallbackSlug: string,
): OkfFrontmatter {
  const orderNum = Number(strVal(map, "x-runink-order", "99"));
  const resource = strVal(map, "resource");
  const group = strVal(map, "x-runink-group");
  const fm: OkfFrontmatter = {
    type: strVal(map, "type", "Guide"),
    title: strVal(map, "title", fallbackSlug),
    description: strVal(map, "description", ""),
    tags: arrVal(map, "tags"),
    okfVersion: strVal(map, "okf_version", "0.3"),
    updated: strVal(map, "updated", "2026-12-02"),
    product: (strVal(map, "x-runink-product", fallbackProduct) as ProductId) || fallbackProduct,
    guide: (strVal(map, "x-runink-guide", fallbackGuide) as GuideId) || fallbackGuide,
    order: Number.isFinite(orderNum) ? orderNum : 99,
    related: arrVal(map, "related"),
  };
  if (group) {
    fm.group = group;
  }
  if (resource) {
    fm.resource = resource;
  }
  return fm;
}

export interface OkfValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateOkfDocument(raw: string): OkfValidationResult {
  const errors: string[] = [];
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    errors.push("Missing opening YAML frontmatter delimiter (---).");
    return { valid: false, errors };
  }
  const { rawFrontmatter, body } = parseOkfMarkdown(normalized);
  const typeVal = rawFrontmatter["type"];
  if (typeof typeVal !== "string" || !typeVal.trim()) {
    errors.push("Missing required OKF 'type' frontmatter key.");
  }
  const titleVal = rawFrontmatter["title"];
  if (typeof titleVal !== "string" || !titleVal.trim()) {
    errors.push("Missing recommended 'title' frontmatter key.");
  }
  const descVal = rawFrontmatter["description"];
  if (typeof descVal !== "string" || !descVal.trim()) {
    errors.push("Missing recommended 'description' frontmatter key.");
  }
  if (!body.trim()) {
    errors.push("Document body is empty.");
  }
  return { valid: errors.length === 0, errors };
}