import {
  ArrowRight,
  Blocks,
  Box,
  Check,
  FileCode2,
  GitBranch,
  Globe,
  Link2,
  Maximize2,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Workflow,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  STUDIO_CATALOG_BY_ID,
  STUDIO_PROJECT_PRESETS,
  canConnectLanes,
  canDropInLane,
  createLane,
  defaultLaneOutputContract,
  normalizeBranchName,
  normalizeProjectSlug,
  type StudioConnectionRole,
  type StudioLane,
  type StudioLaneConnection,
  type StudioLaneKind,
  type StudioNode,
  type StudioProjectDraft,
} from "@/components/apps/tidde-studio-data";
import { TiddeStudioInspector, type StudioInspectorTab } from "@/components/apps/TiddeStudioInspector";
import { TiddeStudioLane } from "@/components/apps/TiddeStudioLane";

function cloneProject(preset: StudioProjectDraft): StudioProjectDraft {
  return {
    ...preset,
    lanes: preset.lanes.map((lane) => ({
      ...lane,
      nodes: lane.nodes.map((node) => ({ ...node })),
    })),
    connections: preset.connections.map((conn) => ({ ...conn })),
  };
}

export function TiddeStudioWorkspace() {
  const [project, setProject] = useState<StudioProjectDraft>(() =>
    cloneProject(STUDIO_PROJECT_PRESETS[0]!),
  );
  const [targetLaneId, setTargetLaneId] = useState<string>(STUDIO_PROJECT_PRESETS[0]!.lanes[0]!.id);
  const [selectedNodeRef, setSelectedNodeRef] = useState<{ laneId: string; nodeId: string } | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<StudioInspectorTab>("components");
  const [draggingCatalogId, setDraggingCatalogId] = useState<string | null>(null);
  const [draggingOutputLaneId, setDraggingOutputLaneId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [namingOpen, setNamingOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [branchInput, setBranchInput] = useState("main");
  const [nameError, setNameError] = useState<string | null>(null);
  const [connectFromLaneId, setConnectFromLaneId] = useState<string | null>(null);
  const [connectToLaneId, setConnectToLaneId] = useState<string>("");
  const [connectRole, setConnectRole] = useState<StudioConnectionRole>("input");
  const [connectContract, setConnectContract] = useState<string>("");

  const targetLane = project.lanes.find((l) => l.id === targetLaneId) ?? project.lanes[0];
  const draggingOutputLane = draggingOutputLaneId
    ? (project.lanes.find((l) => l.id === draggingOutputLaneId) ?? null)
    : null;
  const selectedConnection = selectedConnectionId
    ? (project.connections.find((c) => c.id === selectedConnectionId) ?? null)
    : null;
  const selectedNode = (() => {
    if (!selectedNodeRef) return null;
    const lane = project.lanes.find((l) => l.id === selectedNodeRef.laneId);
    const node = lane?.nodes.find((n) => n.instanceId === selectedNodeRef.nodeId);
    return lane && node ? { laneId: lane.id, node } : null;
  })();

  const handleSwitchPreset = (presetId: string) => {
    const preset = STUDIO_PROJECT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const next = cloneProject(preset);
    setProject(next);
    setTargetLaneId(next.lanes[0]?.id ?? "");
    setSelectedNodeRef(null);
    setSelectedConnectionId(null);
    setConnectFromLaneId(null);
    setNamingOpen(false);
    toast.success(`Loaded "${next.name}" in this local preview.`);
  };

  const handleReset = () => {
    const fresh = cloneProject(STUDIO_PROJECT_PRESETS[0]!);
    setProject(fresh);
    setTargetLaneId(fresh.lanes[0]?.id ?? "");
    setSelectedNodeRef(null);
    setSelectedConnectionId(null);
    setConnectFromLaneId(null);
    setZoom(100);
    toast.success("Canvas reset to a blank draft.");
  };

  const handleSaveProjectName = (event: React.FormEvent) => {
    event.preventDefault();
    const slug = normalizeProjectSlug(nameInput);
    const branch = normalizeBranchName(branchInput);
    if (nameInput.trim() && !slug) {
      setNameError("Enter at least one letter or number for the repository name.");
      return;
    }
    if (!branch) {
      setNameError("Enter a valid GitHub branch name (for example, main or feat/orders).");
      return;
    }
    setProject((prev) => ({
      ...prev,
      name: slug || prev.name,
      repoSlug: slug || prev.repoSlug,
      branch,
    }));
    setNameError(null);
    setNamingOpen(false);
    const repoLabel = slug || project.repoSlug || "<project>";
    toast.success(`Target updated to org-runink/${repoLabel} @ ${branch} (local draft only).`);
  };

  const addCatalogItemToLane = (laneId: string, catalogId: string) => {
    const item = STUDIO_CATALOG_BY_ID[catalogId];
    const lane = project.lanes.find((l) => l.id === laneId);
    if (!item || !lane) return;

    if (!canDropInLane(item.scope, lane.kind)) {
      toast.error(`${item.name} only works in ${item.scope === "web" ? "Web app" : "RIVER pipeline"} lanes.`);
      return;
    }

    const newNode: StudioNode = {
      instanceId: `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      catalogId: item.id,
      label: item.name,
      target: item.defaultTarget,
      notes: "",
    };

    setProject((prev) => ({
      ...prev,
      lanes: prev.lanes.map((l) => (l.id === laneId ? { ...l, nodes: [...l.nodes, newNode] } : l)),
    }));
    setTargetLaneId(laneId);
    setSelectedNodeRef({ laneId, nodeId: newNode.instanceId });
    setSelectedConnectionId(null);
    toast.success(`Added ${item.name} to ${lane.name}.`);
  };

  const handleAddLane = (kind: StudioLaneKind) => {
    const count = project.lanes.filter((l) => l.kind === kind).length + 1;
    const lane = createLane(kind, count);
    setProject((prev) => ({ ...prev, lanes: [...prev.lanes, lane] }));
    setTargetLaneId(lane.id);
    setSelectedNodeRef(null);
    toast.success(`Added ${lane.name} lane.`);
  };

  const handleDuplicateLane = (laneId: string) => {
    const source = project.lanes.find((l) => l.id === laneId);
    if (!source) return;
    const copy: StudioLane = {
      ...source,
      id: `lane-copy-${Date.now()}`,
      name: `${source.name} copy`,
      path: source.path.replace(/\/$/, "-copy/"),
      nodes: source.nodes.map((n, i) => ({ ...n, instanceId: `node-copy-${Date.now()}-${i}` })),
    };
    setProject((prev) => ({ ...prev, lanes: [...prev.lanes, copy] }));
    setTargetLaneId(copy.id);
    toast.success(`Duplicated ${source.name}.`);
  };

  const handleDeleteLane = (laneId: string) => {
    if (project.lanes.length <= 1) return;
    const nextLanes = project.lanes.filter((l) => l.id !== laneId);
    const nextConnections = project.connections.filter((c) => c.fromLaneId !== laneId && c.toLaneId !== laneId);
    setProject((prev) => ({ ...prev, lanes: nextLanes, connections: nextConnections }));
    if (targetLaneId === laneId) setTargetLaneId(nextLanes[0]?.id ?? "");
    if (selectedNodeRef?.laneId === laneId) setSelectedNodeRef(null);
    if (selectedConnectionId && !nextConnections.some((c) => c.id === selectedConnectionId)) {
      setSelectedConnectionId(null);
    }
    if (connectFromLaneId === laneId) setConnectFromLaneId(null);
    toast.success("Removed lane from draft.");
  };

  const createConnection = (
    fromLaneId: string,
    toLaneId: string,
    role: StudioConnectionRole,
    contract: string,
  ) => {
    const check = canConnectLanes(fromLaneId, toLaneId, role, project.connections);
    if (!check.ok) {
      toast.error(check.reason);
      return;
    }
    const fromLane = project.lanes.find((l) => l.id === fromLaneId);
    const toLane = project.lanes.find((l) => l.id === toLaneId);
    if (!fromLane || !toLane) return;

    const nextConn: StudioLaneConnection = {
      id: `conn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromLaneId,
      toLaneId,
      role,
      contract: contract.trim() || defaultLaneOutputContract(fromLane),
    };
    setProject((prev) => ({ ...prev, connections: [...prev.connections, nextConn] }));
    setSelectedNodeRef(null);
    setSelectedConnectionId(nextConn.id);
    setInspectorTab("details");
    setConnectFromLaneId(null);
    toast.success(`Connected ${fromLane.name} → ${toLane.name} as ${role}.`);
  };

  const handleStartConnectFromLane = (laneId: string) => {
    const source = project.lanes.find((l) => l.id === laneId);
    const defaultTarget = project.lanes.find((l) => l.id !== laneId);
    if (!source || !defaultTarget) return;
    setConnectFromLaneId(laneId);
    setConnectToLaneId(defaultTarget.id);
    setConnectRole(source.kind === "web" && defaultTarget.kind === "pipeline" ? "trigger" : "input");
    setConnectContract(defaultLaneOutputContract(source));
  };

  const handleDropOutputPortOnLane = (fromLaneId: string, toLaneId: string) => {
    const source = project.lanes.find((l) => l.id === fromLaneId);
    const target = project.lanes.find((l) => l.id === toLaneId);
    if (!source || !target) return;
    const preferredRole: StudioConnectionRole =
      source.kind === "web" && target.kind === "pipeline" ? "trigger" : "input";
    const fallbackRole: StudioConnectionRole = preferredRole === "input" ? "trigger" : "input";
    const role = canConnectLanes(fromLaneId, toLaneId, preferredRole, project.connections).ok
      ? preferredRole
      : fallbackRole;
    createConnection(fromLaneId, toLaneId, role, defaultLaneOutputContract(source));
  };

  const handleUpdateConnection = (
    connId: string,
    patch: Partial<Pick<StudioLaneConnection, "role" | "contract">>,
  ) => {
    const current = project.connections.find((c) => c.id === connId);
    if (!current) return;
    if (patch.role && patch.role !== current.role) {
      const others = project.connections.filter((c) => c.id !== connId);
      const check = canConnectLanes(current.fromLaneId, current.toLaneId, patch.role, others);
      if (!check.ok) {
        toast.error(check.reason);
        return;
      }
    }
    setProject((prev) => ({
      ...prev,
      connections: prev.connections.map((c) => (c.id === connId ? { ...c, ...patch } : c)),
    }));
  };

  const handleRemoveConnection = (connId: string) => {
    setProject((prev) => ({
      ...prev,
      connections: prev.connections.filter((c) => c.id !== connId),
    }));
    if (selectedConnectionId === connId) setSelectedConnectionId(null);
    toast.success("Removed lane connection.");
  };

  const handleMoveNode = (laneId: string, nodeId: string, direction: -1 | 1) => {
    setProject((prev) => ({
      ...prev,
      lanes: prev.lanes.map((lane) => {
        if (lane.id !== laneId) return lane;
        const idx = lane.nodes.findIndex((n) => n.instanceId === nodeId);
        const nextIdx = idx + direction;
        if (idx < 0 || nextIdx < 0 || nextIdx >= lane.nodes.length) return lane;
        const reordered = [...lane.nodes];
        const [moved] = reordered.splice(idx, 1);
        if (moved) reordered.splice(nextIdx, 0, moved);
        return { ...lane, nodes: reordered };
      }),
    }));
  };

  const handleRemoveNode = (laneId: string, nodeId: string) => {
    setProject((prev) => ({
      ...prev,
      lanes: prev.lanes.map((l) =>
        l.id === laneId ? { ...l, nodes: l.nodes.filter((n) => n.instanceId !== nodeId) } : l,
      ),
    }));
    if (selectedNodeRef?.nodeId === nodeId) setSelectedNodeRef(null);
  };

  const handleUpdateLane = (laneId: string, patch: Partial<Pick<StudioLane, "name" | "path" | "brief">>) => {
    setProject((prev) => ({
      ...prev,
      lanes: prev.lanes.map((l) => (l.id === laneId ? { ...l, ...patch } : l)),
    }));
  };

  const handleUpdateNode = (
    laneId: string,
    nodeId: string,
    patch: Partial<Pick<StudioNode, "label" | "target" | "notes">>,
  ) => {
    setProject((prev) => ({
      ...prev,
      lanes: prev.lanes.map((l) =>
        l.id === laneId
          ? { ...l, nodes: l.nodes.map((n) => (n.instanceId === nodeId ? { ...n, ...patch } : n)) }
          : l,
      ),
    }));
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      {/* Top Studio Project Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-tone-ok-wash text-primary">
            <Box className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-sm font-semibold text-foreground">{project.name}</h2>
              <select
                aria-label="Load Studio template"
                value={STUDIO_PROJECT_PRESETS.some((p) => p.id === project.id) ? project.id : ""}
                onChange={(e) => handleSwitchPreset(e.target.value)}
                className="rounded-md border border-border bg-background px-2 py-0.5 text-xs text-muted-foreground outline-none focus:border-primary"
              >
                <option value="new-project">Blank draft</option>
                <option value="supply-chain-portal">Example: supply-chain-portal</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setNameInput(project.repoSlug ?? "");
                  setBranchInput(project.branch);
                  setNameError(null);
                  setNamingOpen((prev) => !prev);
                }}
                title="Shared GitHub branch for all lanes"
                className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 font-mono text-xs text-primary hover:border-primary"
              >
                <GitBranch className="h-3 w-3" />
                {project.branch}
              </button>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {project.repoSlug
                ? `Repository target: org-runink/${project.repoSlug} on branch ${project.branch} — All lanes deploy together.`
                : `All lanes deploy on GitHub branch "${project.branch}". Name the project to set its repo.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={handleReset} title="Reset canvas" className="h-8 px-2.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setNameInput(project.repoSlug ?? "");
              setBranchInput(project.branch);
              setNameError(null);
              setNamingOpen((prev) => !prev);
            }}
            className="h-8 px-3 text-xs"
          >
            <Pencil className="h-3.5 w-3.5" />
            {project.repoSlug ? "Repo & branch" : "Name the project"}
          </Button>

          <div className="ml-1 flex items-center rounded-lg border border-border bg-background p-0.5">
            {(
              [
                { id: "components", label: "Components", icon: Blocks },
                { id: "draft", label: "Draft", icon: FileCode2 },
                { id: "details", label: "Details", icon: SlidersHorizontal },
              ] as const
            ).map((tab) => {
              const active = inspectorTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInspectorTab(tab.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {namingOpen ? (
        <form
          onSubmit={handleSaveProjectName}
          className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5"
        >
          <label htmlFor="studio-project-name" className="text-xs font-medium text-foreground">
            Repository name:
          </label>
          <div className="flex items-center rounded-md border border-border bg-background px-2 py-1">
            <span className="font-mono text-xs text-muted-foreground">org-runink/</span>
            <input
              id="studio-project-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="orders-control-plane"
              autoFocus
              className="w-40 bg-transparent font-mono text-xs text-foreground outline-none"
            />
          </div>
          <label htmlFor="studio-project-branch" className="text-xs font-medium text-foreground">
            Shared branch:
          </label>
          <div className="flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1">
            <GitBranch className="h-3 w-3 text-primary" />
            <input
              id="studio-project-branch"
              type="text"
              value={branchInput}
              onChange={(e) => setBranchInput(e.target.value)}
              placeholder="main"
              className="w-36 bg-transparent font-mono text-xs text-foreground outline-none"
            />
          </div>
          <Button type="submit" size="sm" className="h-7 px-2.5 text-xs">
            <Check className="h-3.5 w-3.5" />
            Save target
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setNamingOpen(false)} className="h-7 px-2 text-xs">
            Cancel
          </Button>
          {nameError ? <span className="text-xs text-tone-danger">{nameError}</span> : null}
        </form>
      ) : null}

      {/* Split Canvas + Right Inspector */}
      <div className="grid min-h-[640px] grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="studio-canvas-grid relative flex flex-col justify-between overflow-x-auto p-4 sm:p-5">
          {connectFromLaneId ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                createConnection(connectFromLaneId, connectToLaneId, connectRole, connectContract);
              }}
              className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-primary/50 bg-card px-3 py-2.5 shadow-xs"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Link2 className="h-3.5 w-3.5 text-primary" />
                {project.lanes.find((l) => l.id === connectFromLaneId)?.name}
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </span>
              <select
                aria-label="Target lane"
                value={connectToLaneId}
                onChange={(e) => setConnectToLaneId(e.target.value)}
                className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
              >
                {project.lanes
                  .filter((l) => l.id !== connectFromLaneId)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.kind === "pipeline" ? "RIVER pipeline" : "Web app"})
                    </option>
                  ))}
              </select>
              <select
                aria-label="Connection role"
                value={connectRole}
                onChange={(e) => setConnectRole(e.target.value as StudioConnectionRole)}
                className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
              >
                <option value="input">as data input</option>
                <option value="trigger">as trigger</option>
              </select>
              <input
                aria-label="Output contract"
                type="text"
                value={connectContract}
                onChange={(e) => setConnectContract(e.target.value)}
                placeholder="warehouse.orders_v2"
                className="w-44 rounded-md border border-border bg-background px-2 py-1 font-mono text-xs text-foreground outline-none focus:border-primary"
              />
              <Button type="submit" size="sm" className="h-7 px-2.5 text-xs">
                Connect
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setConnectFromLaneId(null)}
                className="h-7 px-2 text-xs"
              >
                Cancel
              </Button>
            </form>
          ) : null}

          <div
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top left", width: `${10000 / zoom}%` }}
            className="space-y-4 transition-transform"
          >
            {project.lanes.map((lane) => {
              const laneById = Object.fromEntries(project.lanes.map((l) => [l.id, l]));
              const incomingConnections = project.connections
                .filter((c) => c.toLaneId === lane.id)
                .flatMap((conn) => {
                  const peerLane = laneById[conn.fromLaneId];
                  return peerLane ? [{ conn, peerLane }] : [];
                });
              const outgoingConnections = project.connections
                .filter((c) => c.fromLaneId === lane.id)
                .flatMap((conn) => {
                  const peerLane = laneById[conn.toLaneId];
                  return peerLane ? [{ conn, peerLane }] : [];
                });
              return (
                <TiddeStudioLane
                  key={lane.id}
                  lane={lane}
                  repoSlug={project.repoSlug}
                  branch={project.branch}
                  isTargetLane={targetLane?.id === lane.id}
                  selectedNodeId={selectedNodeRef?.laneId === lane.id ? selectedNodeRef.nodeId : null}
                  selectedConnectionId={selectedConnectionId}
                  draggingCatalogId={draggingCatalogId}
                  draggingOutputLane={draggingOutputLane}
                  incomingConnections={incomingConnections}
                  outgoingConnections={outgoingConnections}
                  otherLanesCount={project.lanes.length - 1}
                  onSelectLane={(id) => {
                    setTargetLaneId(id);
                    setSelectedNodeRef(null);
                    setSelectedConnectionId(null);
                  }}
                  onWriteBrief={(id) => {
                    setTargetLaneId(id);
                    setSelectedNodeRef(null);
                    setSelectedConnectionId(null);
                    setInspectorTab("details");
                  }}
                  onAddComponentsClick={(id) => {
                    setTargetLaneId(id);
                    setInspectorTab("components");
                  }}
                  onSelectNode={(laneId, nodeId) => {
                    setTargetLaneId(laneId);
                    setSelectedNodeRef({ laneId, nodeId });
                    setSelectedConnectionId(null);
                    setInspectorTab("details");
                  }}
                  onDropCatalogItem={addCatalogItemToLane}
                  onMoveNode={handleMoveNode}
                  onRemoveNode={handleRemoveNode}
                  onDuplicateLane={handleDuplicateLane}
                  onDeleteLane={handleDeleteLane}
                  canDelete={project.lanes.length > 1}
                  onStartConnectFromLane={handleStartConnectFromLane}
                  onDragStartOutputPort={setDraggingOutputLaneId}
                  onDragEndOutputPort={() => setDraggingOutputLaneId(null)}
                  onDropOutputPortOnLane={handleDropOutputPortOnLane}
                  onSelectConnection={(connId) => {
                    setSelectedNodeRef(null);
                    setSelectedConnectionId(connId);
                    setInspectorTab("details");
                  }}
                  onRemoveConnection={handleRemoveConnection}
                />
              );
            })}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button size="sm" variant="outline" onClick={() => handleAddLane("pipeline")} className="bg-card text-xs">
                <Workflow className="h-3.5 w-3.5 text-primary" />
                Add a RIVER pipeline lane
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleAddLane("web")} className="bg-card text-xs">
                <Globe className="h-3.5 w-3.5 text-tone-info" />
                Add a web app lane
              </Button>
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="mt-6 flex items-center justify-end">
            <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-1 shadow-xs">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(75, z - 10))}
                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-10 text-center font-mono text-xs text-foreground tabular-nums">{zoom}%</span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(125, z + 10))}
                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Reset zoom to 100%"
                onClick={() => setZoom(100)}
                className="ml-0.5 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <aside
          aria-label="Studio inspector"
          className="border-t border-border bg-sidebar xl:h-[720px] xl:border-t-0 xl:border-l"
        >
          <TiddeStudioInspector
            activeTab={inspectorTab}
            project={project}
            targetLane={targetLane}
            selectedNode={selectedNode}
            selectedConnection={selectedConnection}
            onDragStartCatalog={setDraggingCatalogId}
            onDragEndCatalog={() => setDraggingCatalogId(null)}
            onQuickAddCatalog={(catalogId) => {
              if (targetLane) addCatalogItemToLane(targetLane.id, catalogId);
            }}
            onUpdateLane={handleUpdateLane}
            onUpdateNode={handleUpdateNode}
            onRemoveNode={handleRemoveNode}
            onUpdateConnection={handleUpdateConnection}
            onRemoveConnection={handleRemoveConnection}
          />
        </aside>
      </div>
    </div>
  );
}