import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { TiddeRouteError } from "@/components/apps/TiddeRouteError";
import { TiddeSubPageView } from "@/components/apps/TiddeSubPageView";
import { getTiddePage } from "@/components/apps/tidde-nav";

export const Route = createFileRoute("/apps/tidde/$area/$page/")({
  validateSearch: (search: Record<string, unknown>): { q?: string; status?: string } => ({
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["status"] === "string" ? { status: search["status"] } : {}),
  }),
  loader: ({ params }) => {
    const match = getTiddePage(params.area, params.page);
    if (!match) throw notFound();
    return match;
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.page.label} · ${loaderData.area.label} — TIDDE Console`
      : "Page — TIDDE Console";
    const desc = loaderData?.page.valueProp ?? "TIDDE Console page preview.";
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
  notFoundComponent: TiddePageNotFound,
  component: TiddeSubPageRoute,
});

function TiddeSubPageRoute() {
  const { area, page } = Route.useLoaderData();
  const { q, status } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <TiddeSubPageView area={area} page={page} query={q ?? ""} statusFilter={status ?? "all"} onFilter={(query, value) => {
    void navigate({ to: ".", replace: true, search: { ...(query ? { q: query } : {}), ...(value !== "all" ? { status: value } : {}) } });
  }} />;
}

function TiddePageNotFound() {
  const { area, page } = Route.useParams();
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-6 text-center">
      <h1 className="text-lg font-semibold text-foreground">
        Page not found: {area}/{page}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Check the sidebar for the available pages in this area.
      </p>
      <Link to="/apps/tidde" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
        Return to TIDDE Overview
      </Link>
    </div>
  );
}