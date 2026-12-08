import { describe, expect, it } from "vitest";
import {
  STUDIO_COMPONENT_CATALOG,
  STUDIO_PROJECT_PRESETS,
  buildKustomizeDeploymentYaml,
  buildLaneManifestYaml,
  canConnectLanes,
  canDropInLane,
  normalizeBranchName,
  normalizeProjectSlug,
} from "@/components/apps/tidde-studio-data";

describe("TIDDE Studio rules", () => {
  it("enforces lane compatibility for web-only, pipeline-only, and shared components", () => {
    expect(canDropInLane("both", "pipeline")).toBe(true);
    expect(canDropInLane("both", "web")).toBe(true);
    expect(canDropInLane("pipeline", "pipeline")).toBe(true);
    expect(canDropInLane("pipeline", "web")).toBe(false);
    expect(canDropInLane("web", "web")).toBe(true);
    expect(canDropInLane("web", "pipeline")).toBe(false);
  });

  it("normalizes repository slugs and rejects empty input", () => {
    expect(normalizeProjectSlug("  Orders Control Plane! ")).toBe("orders-control-plane");
    expect(normalizeProjectSlug("///")).toBe("");
  });

  it("normalizes shared GitHub branch names and rejects invalid input", () => {
    expect(normalizeBranchName(" feat/orders v2 ")).toBe("feat/orders-v2");
    expect(normalizeBranchName("...///")).toBe("");
  });

  it("allows bidirectional lane connections and blocks self or duplicate connections", () => {
    const existing = [
      { id: "c1", fromLaneId: "pipe-1", toLaneId: "web-1", role: "input" as const, contract: "warehouse.orders_v2" },
    ];
    // Reverse direction (web output triggering pipeline) is allowed
    expect(canConnectLanes("web-1", "pipe-1", "trigger", existing)).toEqual({ ok: true });
    // Same pair with different role (trigger in addition to input) is allowed
    expect(canConnectLanes("pipe-1", "web-1", "trigger", existing)).toEqual({ ok: true });
    // Self-connection is rejected
    expect(canConnectLanes("pipe-1", "pipe-1", "input", existing).ok).toBe(false);
    // Exact duplicate is rejected
    expect(canConnectLanes("pipe-1", "web-1", "input", existing).ok).toBe(false);
  });

  it("records PLANNED components as requirements and never capabilities", () => {
    const preset = STUDIO_PROJECT_PRESETS[0]!;
    const draft = {
      ...preset,
      name: "demo-app",
      repoSlug: "demo-app",
      branch: "feat/unified-deploy",
      lanes: [
        {
          id: "l1",
          kind: "web" as const,
          name: "Web app",
          path: "apps/web-app/",
          brief: "Internal portal",
          nodes: [
            { instanceId: "n1", catalogId: "studio-brief", label: "Studio brief", target: "studio/brief", notes: "" },
            { instanceId: "n2", catalogId: "app-webhook", label: "Webhook into a Studio app", target: "/api/webhook", notes: "" },
          ],
        },
      ],
      connections: [],
    };

    const kustomize = buildKustomizeDeploymentYaml(draft);
    const laneManifest = buildLaneManifestYaml(draft, draft.lanes[0]!);

    expect(kustomize).toContain("GIT_REPO=org-runink/demo-app");
    expect(kustomize).toContain("GIT_BRANCH=feat/unified-deploy");
    expect(kustomize).toContain("Recorded requirements (not provisioned by Kustomize yet):");
    expect(kustomize).toContain("Webhook into a Studio app");
    expect(laneManifest).toContain("kind: Deployment");
    expect(laneManifest).toContain("studio-brief");
    expect(laneManifest).toContain("Requirements (PLANNED — recorded as requirements, never capabilities):");
    expect(laneManifest).toContain("app-webhook");
  });

  it("generates a Kustomize deployment covering all lanes, the shared branch, and lane links", () => {
    const preset = STUDIO_PROJECT_PRESETS[1]!;
    const kustomize = buildKustomizeDeploymentYaml({ ...preset, branch: "feat/orders-unified" });
    expect(kustomize).toContain("apiVersion: kustomize.config.k8s.io/v1beta1");
    expect(kustomize).toContain("kind: Kustomization");
    expect(kustomize).toContain("namespace: tidde-supply-chain-portal");
    expect(kustomize).toContain("- ./pipelines/orders-ingest/manifest.yaml");
    expect(kustomize).toContain("- ./apps/supply-portal/manifest.yaml");
    expect(kustomize).toContain("GIT_BRANCH=feat/orders-unified");
    expect(kustomize).toContain("LANE_LINK_1=pipelines/orders-ingest/->apps/supply-portal/[input:warehouse.orders_v2]");

    const pipeManifest = buildLaneManifestYaml(preset, preset.lanes[0]!);
    expect(pipeManifest).toContain("kind: RiverPipeline");
    expect(pipeManifest).toContain("-> apps/supply-portal/ [input] warehouse.orders_v2");
  });

  it("never uses forbidden legacy product names (FORGE, TIDE, CORE) in Studio catalog or draft", () => {
    const forbidden = /\b(forge|forged|tide|core)\b/i;
    for (const item of STUDIO_COMPONENT_CATALOG) {
      expect(item.name).not.toMatch(forbidden);
      expect(item.description).not.toMatch(forbidden);
      expect(item.defaultTarget).not.toMatch(forbidden);
    }
    for (const preset of STUDIO_PROJECT_PRESETS) {
      expect(buildKustomizeDeploymentYaml(preset)).not.toMatch(forbidden);
      for (const lane of preset.lanes) {
        expect(buildLaneManifestYaml(preset, lane)).not.toMatch(forbidden);
      }
    }
  });
});