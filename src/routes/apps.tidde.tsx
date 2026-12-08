import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { TiddeSidebarShell } from "@/components/apps/TiddeSidebarShell";
import { LEGACY_TAB_REDIRECTS } from "@/components/apps/tidde-nav";

export const Route = createFileRoute("/apps/tidde")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => {
    const tab = typeof search["tab"] === "string" ? search["tab"] : undefined;
    return tab ? { tab } : {};
  },
  beforeLoad: ({ search, location }) => {
    if (!search.tab) return;
    if (location.pathname !== "/apps/tidde" && location.pathname !== "/apps/tidde/") return;
    const target = LEGACY_TAB_REDIRECTS[search.tab];
    if (!target) return;
    if (target.area && target.page) {
      throw redirect({
        to: "/apps/tidde/$area/$page",
        params: { area: target.area, page: target.page },
        replace: true,
      });
    }
    if (target.area) {
      throw redirect({
        to: "/apps/tidde/$area",
        params: { area: target.area },
        replace: true,
      });
    }
    throw redirect({ to: "/apps/tidde", replace: true });
  },
  head: () => ({
    meta: [
      { title: "TIDDE Console — Runink Applications" },
      {
        name: "description",
        content:
          "Runink TIDDE Console preview: Fleet, Intelligence, Swarm, Improve, Build, Govern, Observe, and Settings.",
      },
      { property: "og:title", content: "TIDDE Console — Runink Applications" },
      {
        property: "og:description",
        content:
          "Self-improving control plane for Runink TIDDE clusters, data intelligence, AI agent swarm, Build canvas, governance, and FinOps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: TiddeLayout,
});

function TiddeLayout() {
  return (
    <TiddeSidebarShell>
      <Outlet />
    </TiddeSidebarShell>
  );
}
