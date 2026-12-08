import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    // GitHub Pages serves this project from a subpath (/docs/), and the repository has no CNAME.
    // Without a basepath the router builds every link at the domain root, so the assets would
    // load and the first in-page navigation would leave the site and 404. BASE_URL is whatever
    // vite.config.ts set, so the router and the assets cannot drift apart; TanStack wants it
    // without the trailing slash, and "/" when the site is served at the root.
    basepath: import.meta.env.BASE_URL.replace(/\/+$/, "") || "/",
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
