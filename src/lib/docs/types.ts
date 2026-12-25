export type ProductId = "tidde" | "pulse" | "face" | "luna" | "river" | "runi" | "barn";

export type GuideId = "user-guide" | "developer-guide" | "admin-guide";

export interface ProductMeta {
  id: ProductId;
  name: string;
  fullName: string;
  tagline: string;
  summary: string;
  badge: string;
  category: "product" | "open-source";
  logoUrl?: string;
  /** schema.org operatingSystem; products without one keep the site default. */
  operatingSystem?: string;
  /** Where a person installs the product (schema.org installUrl). */
  installUrl?: string;
  defaultPath: { product: ProductId; guide: GuideId; slug: string };
}

export interface GuideMeta {
  id: GuideId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface OkfFrontmatter {
  type: string;
  title: string;
  description: string;
  tags: string[];
  okfVersion: string;
  updated: string;
  product: ProductId;
  guide: GuideId;
  group?: string;
  order: number;
  resource?: string;
  related: string[];
}

export interface DocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface DocPage {
  id: string;
  product: ProductId;
  guide: GuideId;
  slug: string;
  rawMarkdown: string;
  body: string;
  frontmatter: OkfFrontmatter;
  headings: DocHeading[];
  rawPath: string;
}

export interface SearchResult {
  doc: DocPage;
  snippet: string;
  score: number;
}