import { TiddeRouteError } from "@/components/apps/TiddeRouteError";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { TiddeResourceDetail } from "@/components/apps/TiddeResourceDetail";
import {
  TIDDE_DETAIL_TABS,
  getTiddePage,
  type TiddeDetailTabId,
} from "@/components/apps/tidde-nav";
import { getResourceById } from "@/components/apps/tidde-sample-data";

const VALID_TABS = new Set<string>(TIDDE_DETAIL_TABS.map((t) => t.id));

export const Route = createFileRoute("/apps/tidde/$area/$page/$resourceId")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => {
    const raw = typeof search["tab"] === "string" ? search["tab"] : undefined;
    return raw ? { tab: raw } : {};
  },
  loader: ({ params }) => {
    const match = getTiddePage(params.area, params.page);
    if (!match) throw notFound();
    const resource = getResourceById(params.area, params.page, params.resourceId);
    if (!resource) throw notFound();
    return { ...match, resource };
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.resource.name} · ${loaderData.page.label} — TIDDE Console`
      : "Resource — TIDDE Console";
    const desc = loaderData?.resource.summary ?? "TIDDE Console resource detail preview.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex, nofollow" },
      ],
    };
  },
  errorComponent: TiddeRouteError,
  notFoundComponent: TiddeResourceNotFound,
  component: TiddeResourceDetailRoute,
});

function TiddeResourceDetailRoute() {
  const { area, page, resource } = Route.useLoaderData();
  const { tab } = Route.useSearch();
  const activeTab: TiddeDetailTabId =
    tab && VALID_TABS.has(tab) ? (tab as TiddeDetailTabId) : "overview";

  return (
    <TiddeResourceDetail
      area={area}
      page={page}
      resource={resource}
      activeTab={activeTab}
    />
  );
}

function TiddeResourceNotFound() {
  const { area, page, resourceId } = Route.useParams();
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-6 text-center">
      <h1 className="text-lg font-semibold text-foreground">
        Resource not found: {resourceId}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        This resource is not present in {area}/{page}.
      </p>
      <Link to="/apps/tidde" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
        Return to TIDDE Overview
      </Link>
    </div>
  );
}