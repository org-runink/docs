import type { DocPage, GuideMeta, ProductMeta } from "./types";
import { GUIDES, PRODUCTS } from "./registry";

export const SITE_URL = "https://docs.runink.org";
export const SITE_NAME = "Runink Documentation";

export function countWords(markdown: string): number {
  const stripped = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/[#*_>\-\[\]()|]/g, " ")
    .trim();
  if (!stripped) return 0;
  return stripped.split(/\s+/).length;
}

export function estimateReadingMinutes(markdown: string): number {
  const words = countWords(markdown);
  return Math.max(1, Math.round(words / 220));
}

export function formatHumanDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = months[monthIndex] ?? match[2];
  return `${monthName} ${day}, ${year}`;
}

export function buildSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Runink",
        url: "https://runink.org",
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/favicon-runink.png`,
        },
        sameAs: ["https://docs.runink.org"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description:
          "Official documentation for Runink TIDDE, PULSE, FACE, LUNA, RIVER, and Runi — guides, API references, and runbooks for humans and AI assistants.",
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };
}

export function buildHomeJsonLd(totalDocs: number) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/#webpage`,
    url: SITE_URL,
    name: SITE_NAME,
    description: `Runink Knowledge Base with ${totalDocs} documentation pages across TIDDE, PULSE, FACE, LUNA, RIVER, and Runi.`,
    inLanguage: "en",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: PRODUCTS.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "SoftwareApplication",
          name: product.fullName,
          alternateName: product.name,
          applicationCategory: product.badge,
          description: product.summary,
          url: `${SITE_URL}/${product.id}`,
        },
      })),
    },
  };
}

export function buildProductJsonLd(product: ProductMeta, docCount: number) {
  const softwareNode: Record<string, unknown> = {
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/${product.id}#software`,
    name: product.fullName,
    alternateName: product.name,
    applicationCategory: product.badge,
    description: product.summary,
    url: `${SITE_URL}/${product.id}`,
    operatingSystem: "Linux, macOS, Web",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
  if (product.logoUrl?.startsWith("https://")) {
    softwareNode["image"] = product.logoUrl;
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      softwareNode,
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/${product.id}#webpage`,
        url: `${SITE_URL}/${product.id}`,
        name: `${product.fullName} Documentation`,
        description: `${product.summary} (${docCount} documentation pages)`,
        inLanguage: "en",
        about: { "@id": `${SITE_URL}/${product.id}#software` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: GUIDES.map((guide, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: `${product.name} ${guide.label}`,
            url: `${SITE_URL}/${product.id}#${guide.id}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: product.name,
            item: `${SITE_URL}/${product.id}`,
          },
        ],
      },
    ],
  };
}

const GUIDE_AUDIENCE: Record<GuideMeta["id"], { proficiencyLevel: string; audienceType: string }> = {
  "user-guide": { proficiencyLevel: "Beginner", audienceType: "End Users" },
  "developer-guide": { proficiencyLevel: "Expert", audienceType: "Developers" },
  "admin-guide": { proficiencyLevel: "Expert", audienceType: "System Administrators" },
};

export function buildArticleJsonLd(doc: DocPage, product: ProductMeta, guide: GuideMeta) {
  const pageUrl = `${SITE_URL}/${doc.product}/${doc.guide}/${doc.slug}`;
  const readingMinutes = estimateReadingMinutes(doc.body);
  const audience = GUIDE_AUDIENCE[guide.id];
  const articleNode: Record<string, unknown> = {
    "@type": "TechArticle",
    "@id": `${pageUrl}#article`,
    headline: doc.frontmatter.title,
    description: doc.frontmatter.description,
    url: pageUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    datePublished: doc.frontmatter.updated,
    dateModified: doc.frontmatter.updated,
    inLanguage: "en",
    articleSection: `${product.name} ${guide.label}`,
    proficiencyLevel: audience.proficiencyLevel,
    audience: {
      "@type": "Audience",
      audienceType: audience.audienceType,
    },
    timeRequired: `PT${readingMinutes}M`,
    keywords: doc.frontmatter.tags.join(", "),
    wordCount: countWords(doc.body),
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: {
      "@type": "SoftwareApplication",
      name: product.fullName,
      alternateName: product.name,
      url: `${SITE_URL}/${product.id}`,
    },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    encoding: {
      "@type": "MediaObject",
      encodingFormat: "text/markdown",
      contentUrl: `${SITE_URL}${doc.rawPath}`,
    },
  };
  if (product.logoUrl?.startsWith("https://")) {
    articleNode["image"] = product.logoUrl;
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      articleNode,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: product.name,
            item: `${SITE_URL}/${product.id}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${product.name} ${guide.label}`,
            item: `${SITE_URL}/${product.id}#${guide.id}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: doc.frontmatter.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export function buildAiPromptUrls(doc: DocPage, product: ProductMeta) {
  const rawUrl = `${SITE_URL}${doc.rawPath}`;
  const prompt = `Read the Runink ${product.name} documentation at ${rawUrl} ("${doc.frontmatter.title}") and help me understand and apply it.`;
  const encoded = encodeURIComponent(prompt);
  return {
    prompt,
    chatgpt: `https://chatgpt.com/?q=${encoded}`,
    claude: `https://claude.ai/new?q=${encoded}`,
    perplexity: `https://www.perplexity.ai/search/new?q=${encoded}`,
  };
}