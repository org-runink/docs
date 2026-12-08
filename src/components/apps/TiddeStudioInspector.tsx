import {
  ArrowRight,
  Check,
  Copy,
  Database,
  FileCode2,
  FolderGit2,
  GitBranch,
  GripVertical,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusPill, type ConsoleTone } from "@/components/apps/ui";
import {
  STUDIO_CATALOG_BY_ID,
  STUDIO_CATEGORY_META,
  STUDIO_COMPONENT_CATALOG,
  buildKustomizeDeploymentYaml,
  buildLaneManifestYaml,
  canDropInLane,
  scopeLabel,
  type StudioCapabilityGrade,
  type StudioCatalogItem,
  type StudioComponentCategory,
  type StudioConnectionRole,
  type StudioLane,
  type StudioLaneConnection,
  type StudioNode,
  type StudioProjectDraft,
} from "@/components/apps/tidde-studio-data";

export type StudioInspectorTab = "components" | "draft" | "details";

interface TiddeStudioInspectorProps {
  activeTab: StudioInspectorTab;
  project: StudioProjectDraft;
  targetLane: StudioLane | undefined;
  selectedNode: { laneId: string; node: StudioNode } | null;
  selectedConnection: StudioLaneConnection | null;
  onDragStartCatalog: (catalogId: string) => void;
  onDragEndCatalog: () => void;
  onQuickAddCatalog: (catalogId: string) => void;
  onUpdateLane: (laneId: string, patch: Partial<Pick<StudioLane, "name" | "path" | "brief">>) => void;
  onUpdateNode: (laneId: string, nodeId: string, patch: Partial<Pick<StudioNode, "label" | "target" | "notes">>) => void;
  onRemoveNode: (laneId: string, nodeId: string) => void;
  onUpdateConnection: (connId: string, patch: Partial<Pick<StudioLaneConnection, "role" | "contract">>) => void;
  onRemoveConnection: (connId: string) => void;
}

function gradeTone(grade: StudioCapabilityGrade): ConsoleTone {
  if (grade.startsWith("LIVE")) return "ok";
  if (grade.startsWith("BUILT")) return "info";
  return "warn";
}

function categoryIcon(category: StudioComponentCategory) {
  switch (category) {
    case "triggers":
      return <Zap className="h-3.5 w-3.5 shrink-0 text-primary" />;
    case "sources":
      return <Database className="h-3.5 w-3.5 shrink-0 text-tone-info" />;
    case "transforms":
      return <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-tone-ok" />;
    case "outputs":
      return <Send className="h-3.5 w-3.5 shrink-0 text-tone-warn" />;
  }
}

export function TiddeStudioInspector({
  activeTab,
  project,
  targetLane,
  selectedNode,
  selectedConnection,
  onDragStartCatalog,
  onDragEndCatalog,
  onQuickAddCatalog,
  onUpdateLane,
  onUpdateNode,
  onRemoveNode,
  onUpdateConnection,
  onRemoveConnection,
}: TiddeStudioInspectorProps) {
  const [query, setQuery] = useState("");
  const [copiedYaml, setCopiedYaml] = useState(false);
  const [selectedManifestId, setSelectedManifestId] = useState<string>("kustomization");

  if (activeTab === "components") {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? STUDIO_COMPONENT_CATALOG.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.grade.toLowerCase().includes(q),
        )
      : STUDIO_COMPONENT_CATALOG;

    return (
      <div className="flex h-full flex-col">
        <div className="border-b border-border p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search components"
              aria-label="Search studio components"
              className="w-full rounded-md border border-border bg-background py-1.5 pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
          <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
            Grades from the evidence inventory. PLANNED is a requirement, never a capability.
          </p>
          {targetLane ? (
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Adding to: <span className="font-medium text-foreground">{targetLane.name}</span>
            </p>
          ) : null}
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-3">
          {STUDIO_CATEGORY_META.map((cat) => {
            const items = filtered.filter((item) => item.category === cat.id);
            if (items.length === 0) return null;
            return (
              <div key={cat.id}>
                <div className="mb-2">
                  <h3 className="text-xs font-semibold text-foreground">{cat.title}</h3>
                  <p className="text-[11px] text-muted-foreground">{cat.subtitle}</p>
                </div>
                <ul className="space-y-1.5">
                  {items.map((item) => (
                    <CatalogItemRow
                      key={item.id}
                      item={item}
                      compatible={targetLane ? canDropInLane(item.scope, targetLane.kind) : true}
                      onDragStart={() => onDragStartCatalog(item.id)}
                      onDragEnd={onDragEndCatalog}
                      onQuickAdd={() => onQuickAddCatalog(item.id)}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No component matches “{query}”.
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  if (activeTab === "draft") {
    const selectedLane = project.lanes.find((l) => l.id === selectedManifestId);
    const yaml = selectedLane ? buildLaneManifestYaml(project, selectedLane) : buildKustomizeDeploymentYaml(project);
    const activeFileName = selectedLane
      ? `${selectedLane.path.replace(/^\/+|\/+$/g, "")}/manifest.yaml`
      : "kustomization.yaml";
    const repoName = project.repoSlug ? `org-runink/${project.repoSlug}` : "org-runink/<project>";
    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(yaml);
        setCopiedYaml(true);
        toast.success(`Copied ${activeFileName}.`);
        window.setTimeout(() => setCopiedYaml(false), 1800);
      } catch {
        toast.error("Could not copy to clipboard.");
      }
    };

    return (
      <div className="flex h-full flex-col overflow-y-auto p-3.5">
        <div className="rounded-lg border border-border bg-background p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <FolderGit2 className="h-4 w-4 text-primary" />
            <span className="truncate font-mono">{repoName}/</span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded border border-border bg-card px-1.5 py-0.5 font-mono text-primary">
              <GitBranch className="h-3 w-3" />
              {project.branch}
            </span>
            <span>All lanes deploy together on this branch</span>
          </div>
          <ul className="mt-2 space-y-1 font-mono text-[11px]">
            <li>
              <button
                type="button"
                onClick={() => setSelectedManifestId("kustomization")}
                aria-pressed={!selectedLane}
                className={`w-full truncate rounded px-2 py-1 text-left transition-colors ${
                  !selectedLane
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                kustomization.yaml
              </button>
            </li>
            {project.lanes.map((lane) => {
              const active = selectedLane?.id === lane.id;
              const cleanPath = lane.path.replace(/^\/+|\/+$/g, "");
              return (
                <li key={lane.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedManifestId(lane.id)}
                    aria-pressed={active}
                    className={`w-full truncate rounded px-2 py-1 text-left transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {cleanPath}/manifest.yaml ({lane.nodes.length})
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {project.connections.length} lane interconnection{project.connections.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-foreground">
            <FileCode2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate font-mono">{activeFileName}</span>
          </div>
          <Button size="sm" variant="outline" onClick={handleCopy} className="h-7 px-2 text-xs">
            {copiedYaml ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedYaml ? "Copied" : "Copy YAML"}
          </Button>
        </div>
        <pre className="mt-2 flex-1 overflow-x-auto rounded-lg border border-border bg-code-bg p-3 font-mono text-[11px] leading-relaxed text-code-fg">
          {yaml}
        </pre>
        <p className="mt-3 text-[11px] text-muted-foreground">
          Local preview only — nothing is filed or provisioned until approved in a connected workspace.
        </p>
      </div>
    );
  }

  // Details tab
  if (selectedConnection) {
    const fromLane = project.lanes.find((l) => l.id === selectedConnection.fromLaneId);
    const toLane = project.lanes.find((l) => l.id === selectedConnection.toLaneId);
    return (
      <div className="flex h-full flex-col overflow-y-auto p-3.5">
        <div className="border-b border-border pb-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Lane connection</p>
          <h3 className="mt-1 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-foreground">
            <span>{fromLane?.name ?? "Source"}</span>
            <ArrowRight className="h-3.5 w-3.5 text-primary" />
            <span>{toLane?.name ?? "Target"}</span>
          </h3>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <span className="block text-xs font-medium text-foreground">Target role</span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "input", label: "Data input" },
                  { id: "trigger", label: "Trigger" },
                ] as const satisfies readonly { id: StudioConnectionRole; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateConnection(selectedConnection.id, { role: opt.id })}
                  aria-pressed={selectedConnection.role === opt.id}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    selectedConnection.role === opt.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="connection-contract" className="block text-xs font-medium text-foreground">
              Output contract / channel
            </label>
            <input
              id="connection-contract"
              type="text"
              value={selectedConnection.contract}
              onChange={(e) => onUpdateConnection(selectedConnection.id, { contract: e.target.value })}
              placeholder="warehouse.orders_v2 or /api/v1/events"
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground outline-none focus:border-primary"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Table, API endpoint, or event emitted by {fromLane?.name ?? "the source lane"} and consumed by{" "}
              {toLane?.name ?? "the target lane"}.
            </p>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onRemoveConnection(selectedConnection.id)}
            className="w-full text-tone-danger hover:bg-tone-danger-wash hover:text-tone-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove connection
          </Button>
        </div>
      </div>
    );
  }

  if (selectedNode) {
    const { laneId, node } = selectedNode;
    const item = STUDIO_CATALOG_BY_ID[node.catalogId];
    return (
      <div className="flex h-full flex-col overflow-y-auto p-3.5">
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Component</p>
            <h3 className="truncate text-sm font-semibold text-foreground">{item?.name ?? node.label}</h3>
          </div>
          {item ? <StatusPill tone={gradeTone(item.grade)}>{item.grade}</StatusPill> : null}
        </div>

        {item?.plannedNote ? (
          <div className="mt-3 rounded-lg border border-tone-warn/40 bg-tone-warn-wash px-3 py-2 text-xs text-tone-warn">
            {item.plannedNote}
          </div>
        ) : null}

        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="node-label" className="block text-xs font-medium text-foreground">
              Display label
            </label>
            <input
              id="node-label"
              type="text"
              value={node.label}
              onChange={(e) => onUpdateNode(laneId, node.instanceId, { label: e.target.value })}
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="node-target" className="block text-xs font-medium text-foreground">
              Resource / target
            </label>
            <input
              id="node-target"
              type="text"
              value={node.target}
              onChange={(e) => onUpdateNode(laneId, node.instanceId, { target: e.target.value })}
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="node-notes" className="block text-xs font-medium text-foreground">
              Agent instructions & notes
            </label>
            <textarea
              id="node-notes"
              rows={4}
              value={node.notes}
              onChange={(e) => onUpdateNode(laneId, node.instanceId, { notes: e.target.value })}
              placeholder="Describe constraints, filters, or governance rules for this component..."
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="mt-auto pt-4">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onRemoveNode(laneId, node.instanceId)}
            className="w-full text-tone-danger hover:bg-tone-danger-wash hover:text-tone-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove component from lane
          </Button>
        </div>
      </div>
    );
  }

  if (targetLane) {
    return (
      <div className="flex h-full flex-col overflow-y-auto p-3.5">
        <div className="border-b border-border pb-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Lane brief & settings</p>
          <h3 className="text-sm font-semibold text-foreground">{targetLane.name}</h3>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="lane-name" className="block text-xs font-medium text-foreground">
              Lane name
            </label>
            <input
              id="lane-name"
              type="text"
              value={targetLane.name}
              onChange={(e) => onUpdateLane(targetLane.id, { name: e.target.value })}
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="lane-path" className="block text-xs font-medium text-foreground">
              Repository folder
            </label>
            <input
              id="lane-path"
              type="text"
              value={targetLane.path}
              onChange={(e) => onUpdateLane(targetLane.id, { path: e.target.value })}
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="lane-brief" className="block text-xs font-medium text-foreground">
              Lane brief
            </label>
            <textarea
              id="lane-brief"
              rows={6}
              value={targetLane.brief}
              onChange={(e) => onUpdateLane(targetLane.id, { brief: e.target.value })}
              placeholder={
                targetLane.kind === "pipeline"
                  ? "Describe source tables, DataEx masking rules, and target governed RIVER tables..."
                  : "Describe screens, user roles behind TIDDE sign-in, and API endpoints..."
              }
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Adding a brief marks this lane’s Brief stage as READY.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 text-xs text-muted-foreground">
      Select a lane or dropped component on the canvas to inspect and configure it.
    </div>
  );
}

function CatalogItemRow({
  item,
  compatible,
  onDragStart,
  onDragEnd,
  onQuickAdd,
}: {
  item: StudioCatalogItem;
  compatible: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onQuickAdd: () => void;
}) {
  return (
    <li
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("application/x-tidde-component", item.id);
        event.dataTransfer.effectAllowed = "copy";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className={`group rounded-lg border bg-background p-2.5 transition-colors ${
        compatible
          ? "cursor-grab border-border hover:border-primary/60 active:cursor-grabbing"
          : "cursor-not-allowed border-border/60 opacity-65"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <GripVertical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {categoryIcon(item.category)}
              <span className="text-xs font-semibold text-foreground">{item.name}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1">
              <StatusPill tone={gradeTone(item.grade)} className="px-1.5 py-0 text-[10px]">
                {item.grade}
              </StatusPill>
              <span className="rounded border border-border bg-card px-1.5 py-0 text-[10px] text-muted-foreground">
                {scopeLabel(item.scope)}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{item.description}</p>
            {item.plannedNote ? (
              <p className="mt-1 text-[10px] leading-snug text-tone-warn">{item.plannedNote}</p>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          disabled={!compatible}
          onClick={onQuickAdd}
          aria-label={`Add ${item.name} to selected lane`}
          title={compatible ? `Add ${item.name} to selected lane` : `Only for ${scopeLabel(item.scope)} lanes`}
          className="shrink-0 rounded-md border border-border p-1 text-muted-foreground transition-colors hover:border-primary hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}