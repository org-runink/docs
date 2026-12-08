import { createFileRoute } from "@tanstack/react-router";
import { TiddeOverview } from "@/components/apps/TiddeOverview";

export const Route = createFileRoute("/apps/tidde/")({
  head: () => ({
    meta: [
      { title: "Overview — TIDDE Console" },
      {
        name: "description",
        content: "Executive overview, domain scorecards, and self-improving loop for TIDDE Console.",
      },
      { property: "og:title", content: "Overview — TIDDE Console" },
      {
        property: "og:description",
        content: "Executive overview, domain scorecards, and self-improving loop for TIDDE Console.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: TiddeOverview,
});