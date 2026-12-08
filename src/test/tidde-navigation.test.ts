import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { TIDDE_AREAS, getTiddeArea, getTiddePage, LEGACY_TAB_REDIRECTS } from "@/components/apps/tidde-nav";
import { getPageResources, getResourceById, simulatePolicyCheck } from "@/components/apps/tidde-sample-data";
import { routeTree } from "@/routeTree.gen";

describe("TIDDE navigation", () => {
  it("provides all eight areas and 69 approved sub-pages", () => {
    expect(TIDDE_AREAS.map((area) => area.id)).toEqual(["fleet", "intelligence", "swarm", "improve", "build", "govern", "observe", "settings"]);
    expect(TIDDE_AREAS.reduce((count, area) => count + area.pages.length, 0)).toBe(69);
    expect(getTiddePage("build", "canvas")?.page.badge).toBe("Studio");
  });
  it("routes every configured area, page, and resource", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const area of TIDDE_AREAS) {
      expect(router.matchRoutes(`/apps/tidde/${area.id}`).at(-1)?.routeId).toBe("/apps/tidde/$area/");
      for (const page of area.pages) {
        expect(getTiddePage(area.id, page.id)?.page).toBe(page);
        expect(router.matchRoutes(`/apps/tidde/${area.id}/${page.id}`).at(-1)?.routeId).toBe("/apps/tidde/$area/$page/");
        for (const row of getPageResources(area.id, page.id)) {
          expect(getResourceById(area.id, page.id, row.id)).toBeDefined();
          expect(router.matchRoutes(`/apps/tidde/${area.id}/${page.id}/${row.id}`).at(-1)?.routeId).toBe("/apps/tidde/$area/$page/$resourceId");
        }
      }
    }
  });
  it("keeps policy and compliance libraries exclusively in Govern", () => {
    const policyAreas = TIDDE_AREAS.filter((area) => area.pages.some((page) => page.id === "policies" || page.id === "compliance"));
    expect(policyAreas.map((area) => area.id)).toEqual(["govern"]);
  });
  it("rejects invalid scopes and cross-page resource lookups", () => {
    expect(getTiddeArea("unknown")).toBeUndefined();
    expect(getTiddePage("swarm", "clusters")).toBeUndefined();
    expect(getResourceById("swarm", "agents", "eu-sovereign-01")).toBeUndefined();
  });
  it("preserves legacy Studio, cluster, and policy destinations", () => {
    expect(LEGACY_TAB_REDIRECTS["studio"]).toEqual({ area: "build", page: "canvas" });
    expect(LEGACY_TAB_REDIRECTS["devex"]).toEqual({ area: "fleet", page: "clusters" });
    expect(LEGACY_TAB_REDIRECTS["dataex"]).toEqual({ area: "govern", page: "policies" });
  });
});

describe("local policy simulation", () => {
  it("requires approval for production writes", () => {
    expect(simulatePolicyCheck("Code Reviewer", "write to production")).toMatchObject({ allowed: false, verdict: "Approval required", inheritedFrom: "Workspace" });
  });
  it("denies unsigned targets", () => {
    expect(simulatePolicyCheck("Code Reviewer", "deploy unsigned image")).toMatchObject({ allowed: false, verdict: "Denied", inheritedFrom: "Organization" });
  });
  it("allows scoped inspection in the local example", () => {
    expect(simulatePolicyCheck("Code Reviewer", "inspect approved MCP")).toMatchObject({ allowed: true, verdict: "Allowed" });
  });
});