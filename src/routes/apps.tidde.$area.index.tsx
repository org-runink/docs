import { TiddeRouteError } from "@/components/apps/TiddeRouteError";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { TiddeAreaLanding } from "@/components/apps/TiddeAreaLanding";
import { getTiddeArea } from "@/components/apps/tidde-nav";

export const Route = createFileRoute("/apps/tidde/$area/")({
  loader: ({ params }) => {
    const area = getTiddeArea(params.area);
    if (!area) throw notFound();
    return { area };
  },
  head: ({ loaderData }) => {
    const label = loaderData?.area.label ?? "Area";
    const desc = loaderData?.area.valueProp ?? "TIDDE Console area preview.";
    return {
      meta: [
        { title: `${label} — TIDDE Console` },
        { name: "description", content: desc },
        { property: "og:title", content: `${label} — TIDDE Console` },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex, nofollow" },
      ],
    };
  },
  errorComponent: TiddeRouteError,
  notFoundComponent: TiddeAreaNotFound,
  component: TiddeAreaRoute,
});

function TiddeAreaRoute() {
  const { area } = Route.useLoaderData();
  return <TiddeAreaLanding area={area} />;
}

function TiddeAreaNotFound() {
  const { area } = Route.useParams();
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-6 text-center">
      <h1 className="text-lg font-semibold text-foreground">Unknown TIDDE area: {area}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        This section does not exist in the TIDDE console navigation.
      </p>
      <Link to="/apps/tidde" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
        Return to TIDDE Overview
      </Link>
    </div>
  );
}