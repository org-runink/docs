import { createFileRoute } from "@tanstack/react-router";
import { generateFullCorpusMarkdown } from "@/lib/docs/registry";

export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: {
      GET: () => {
        return new Response(generateFullCorpusMarkdown(), {
          status: 200,
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});