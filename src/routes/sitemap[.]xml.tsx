import { createFileRoute } from "@tanstack/react-router";
import { getAllDocs, PRODUCTS } from "@/lib/docs/registry";
import { SITE_URL } from "@/lib/docs/seo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateSitemapXml(origin = SITE_URL): string {
  const base = origin.replace(/\/$/, "");
  const docs = getAllDocs();
  const urls: string[] = [];

  urls.push(
    `  <url>\n    <loc>${escapeXml(`${base}/`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    `  <url>\n    <loc>${escapeXml(`${base}/privacy`)}</loc>\n    <changefreq>yearly</changefreq>\n    <priority>0.3</priority>\n  </url>`,
  );

  for (const product of PRODUCTS) {
    urls.push(
      `  <url>\n    <loc>${escapeXml(`${base}/${product.id}`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>`,
    );
  }

  for (const doc of docs) {
    const loc = `${base}/${doc.product}/${doc.guide}/${doc.slug}`;
    const lastmod = /^\d{4}-\d{2}-\d{2}/.test(doc.frontmatter.updated)
      ? `\n    <lastmod>${escapeXml(doc.frontmatter.updated.slice(0, 10))}</lastmod>`
      : "";
    urls.push(
      `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod}\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        return new Response(generateSitemapXml(SITE_URL), {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});