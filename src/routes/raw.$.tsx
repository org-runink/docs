import { createFileRoute } from "@tanstack/react-router";
import { generateProductLlmsTxt, getDoc, isProductId } from "@/lib/docs/registry";

export const Route = createFileRoute("/raw/$")({
  server: {
    handlers: {
      GET: ({ params }) => {
        const rawSplat = params._splat ?? "";
        const llmsMatch = /^([^/]+)\/llms\.txt$/.exec(rawSplat);
        if (llmsMatch && llmsMatch[1] && isProductId(llmsMatch[1])) {
          return new Response(generateProductLlmsTxt(llmsMatch[1]), {
            status: 200,
            headers: {
              "Content-Type": "text/markdown; charset=utf-8",
              "Cache-Control": "public, max-age=300",
              "X-Robots-Tag": "all",
            },
          });
        }

        const splat = rawSplat.replace(/\.md$/, "");
        const parts = splat.split("/").filter(Boolean);
        const [product, guide, slug] = parts;
        if (!product || !guide || !slug) {
          return new Response("Not Found", { status: 404 });
        }
        const doc = getDoc(product, guide, slug);
        if (!doc) {
          return new Response("Not Found", { status: 404 });
        }
        return new Response(doc.rawMarkdown, {
          status: 200,
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Cache-Control": "public, max-age=300",
            "X-Robots-Tag": "all",
          },
        });
      },
    },
  },
});