import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Copy,
  Database,
  FileEdit,
  GitBranch,
  GripHorizontal,
  Layers,
  Link2,
  MoreVertical,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StatusPill, type ConsoleTone } from "@/components/apps/ui";
import {
  STUDIO_CATALOG_BY_ID,
  canDropInLane,
  type StudioCapabilityGrade,
  type StudioComponentCategory,
  type StudioLane,
  type StudioLaneConnection,
  type StudioNode,
} from "@/components/apps/tidde-studio-data";

export interface LaneConnectionItem {
  conn: StudioLaneConnection;
  peerLane: StudioLane;
}

interface TiddeStudioLaneProps {
  lane: StudioLane;
  repoSlug: string | null;
  branch: string;
  isTargetLane: boolean;
  selectedNodeId: string | null;
  selectedConnectionId: string | null;
  draggingCatalogId: string | null;
  draggingOutputLane: StudioLane | null;
  incomingConnections: LaneConnectionItem[];
  outgoingConnections: LaneConnectionItem[];
  otherLanesCount: number;
  onSelectLane: (laneId: string) => void;
  onWriteBrief: (laneId: string) => void;
  onAddComponentsClick: (laneId: string) => void;
  onSelectNode: (laneId: string, nodeId: string) => void;
  onDropCatalogItem: (laneId: string, catalogId: string) => void;
  onMoveNode: (laneId: string, nodeId: string, direction: -1 | 1) => void;
  onRemoveNode: (laneId: string, nodeId: string) => void;
  onDuplicateLane: (laneId: string) => void;
  onDeleteLane: (laneId: string) => void;
  canDelete: boolean;
  onStartConnectFromLane: (laneId: string) => void;
  onDragStartOutputPort: (laneId: string) => void;
  onDragEndOutputPort: () => void;
  onDropOutputPortOnLane: (fromLaneId: string, toLaneId: string) => void;
  onSelectConnection: (connId: string) => void;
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
      return <Zap className="h-3.5 w-3.5 text-primary" />;
    case "sources":
      return <Database className="h-3.5 w-3.5 text-tone-info" />;
    case "transforms":
      return <ShieldCheck className="h-3.5 w-3.5 text-tone-ok" />;
    case "outputs":
      return <Send className="h-3.5 w-3.5 text-tone-warn" />;
  }
}

export function TiddeStudioLane({
  lane,
  repoSlug,
  branch,
  isTargetLane,
  selectedNodeId,
  selectedConnectionId,
  draggingCatalogId,
  draggingOutputLane,
  incomingConnections,
  outgoingConnections,
  otherLanesCount,
  onSelectLane,
  onWriteBrief,
  onAddComponentsClick,
  onSelectNode,
  onDropCatalogItem,
  onMoveNode,
  onRemoveNode,
  onDuplicateLane,
  onDeleteLane,
  canDelete,
  onStartConnectFromLane,
  onDragStartOutputPort,
  onDragEndOutputPort,
  onDropOutputPortOnLane,
  onSelectConnection,
  onRemoveConnection,
}: TiddeStudioLaneProps) {
  const [dragOver, setDragOver] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const draggingItem = draggingCatalogId ? STUDIO_CATALOG_BY_ID[draggingCatalogId] : undefined;
  const isDraggingOutput = Boolean(draggingOutputLane);
  const dragCompatible = isDraggingOutput
    ? draggingOutputLane?.id !== lane.id
    : draggingItem
      ? canDropInLane(draggingItem.scope, lane.kind)
      : true;
  const briefReady = lane.brief.trim().length > 0;
  const repoDisplay = repoSlug ? `org-runink/${repoSlug}/${lane.path}` : `org-runink/<project>/${lane.path}`;

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = dragCompatible ? (isDraggingOutput ? "link" : "copy") : "none";
    if (!dragOver) setDragOver(true);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    const fromLaneId = event.dataTransfer.getData("application/x-tidde-lane-output") || draggingOutputLane?.id;
    if (fromLaneId) {
      onDropOutputPortOnLane(fromLaneId, lane.id);
      return;
    }
    const catalogId = event.dataTransfer.getData("application/x-tidde-component") || draggingCatalogId;
    if (catalogId) onDropCatalogItem(lane.id, catalogId);
  };

  const borderState = dragOver
    ? dragCompatible
      ? "border-primary ring-2 ring-primary/30"
      : "border-tone-danger ring-2 ring-tone-danger/30"
    : isTargetLane
      ? "border-primary/60"
      : "border-border";

  return (
    <section
      aria-label={`${lane.name} lane`}
      onClick={() => onSelectLane(lane.id)}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`rounded-xl border bg-card/90 backdrop-blur-[1px] transition-all ${borderState}`}
    >
      <div className="border-b border-border px-4 py-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">{lane.name}</h3>
              <span className="rounded-md border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                {lane.kind === "pipeline" ? "RIVER pipeline" : "Web app"}
              </span>
              <span className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                {lane.path}
              </span>
              <StatusPill tone={briefReady ? "ok" : "neutral"}>{briefReady ? "BRIEF READY" : "DRAFT"}</StatusPill>
            </div>
            <p className="text-xs text-muted-foreground">
              {lane.kind === "pipeline"
                ? "Maps your source data into governed RIVER tables: sources, transforms, quality checks, sinks."
                : "Screens and APIs on top of the project's data, served behind your TIDDE sign-in."}{" "}
              <span className="inline-flex flex-wrap items-center gap-1 font-mono text-[11px] text-foreground/80">
                <span>Deploys to {repoDisplay}</span>
                <span className="inline-flex items-center gap-0.5 rounded border border-border bg-background px-1.5 py-0 text-[10px] text-primary">
                  <GitBranch className="h-2.5 w-2.5" />
                  {branch}
                </span>
              </span>
            </p>
          </div>

          <div className="relative flex shrink-0 items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <Button size="sm" onClick={() => onWriteBrief(lane.id)} className="h-7 px-2.5 text-xs">
              <FileEdit className="h-3.5 w-3.5" />
              {briefReady ? "Edit brief" : "Write its brief"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => onAddComponentsClick(lane.id)} className="h-7 px-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add components
            </Button>
            <button
              type="button"
              aria-label={`More actions for ${lane.name}`}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="rounded-md border border-border p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>
            {menuOpen ? (
              <div className="absolute right-0 top-8 z-20 w-44 rounded-lg border border-border bg-popover p-1 shadow-md">
                <button
                  type="button"
                  onClick={() => {
                    onDuplicateLane(lane.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-foreground hover:bg-muted"
                >
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                  Duplicate lane
                </button>
                {canDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteLane(lane.id);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-tone-danger hover:bg-tone-danger-wash"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove lane
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <StatusPill tone={briefReady ? "ok" : "neutral"}>Brief · {briefReady ? "READY" : "WAITING"}</StatusPill>
          <StatusPill tone="neutral">Coding agent · WAITING</StatusPill>
          <StatusPill tone="neutral">Verification · WAITING</StatusPill>
          <StatusPill tone="neutral">{lane.kind === "pipeline" ? "Run on RIVER · LATER" : "Go online · LATER"}</StatusPill>
        </div>
      </div>

      <div className="min-h-36 p-4">
        {dragOver && isDraggingOutput && draggingOutputLane ? (
          <div
            className={`mb-3 rounded-lg border px-3 py-2 text-xs ${
              dragCompatible
                ? "border-primary/40 bg-tone-ok-wash text-foreground"
                : "border-tone-danger/40 bg-tone-danger-wash text-tone-danger"
            }`}
          >
            {dragCompatible
              ? `Drop here to connect output from ${draggingOutputLane.name} into ${lane.name}.`
              : "A lane cannot connect its output to itself."}
          </div>
        ) : dragOver && !dragCompatible && draggingItem ? (
          <div className="mb-3 rounded-lg border border-tone-danger/40 bg-tone-danger-wash px-3 py-2 text-xs text-tone-danger">
            <strong>{draggingItem.name}</strong> only applies to{" "}
            {draggingItem.scope === "web" ? "Web app" : "RIVER pipeline"} lanes.
          </div>
        ) : null}

        {lane.brief.trim() ? (
          <div className="mb-3 rounded-lg border border-border bg-background/80 px-3 py-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Brief:</span> {lane.brief}
          </div>
        ) : null}

        {lane.nodes.length === 0 ? (
          <div className="flex min-h-28 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/40 px-4 py-6 text-center">
            <Layers className="mb-1.5 h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-medium text-foreground">
              Draft — not filed yet — Its folder is created with the project, on your first approval.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Drag components from the right palette into this lane, or click a component’s + button.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {lane.nodes.map((node, idx) => (
              <NodeChip
                key={node.instanceId}
                node={node}
                index={idx}
                total={lane.nodes.length}
                selected={node.instanceId === selectedNodeId}
                onSelect={() => onSelectNode(lane.id, node.instanceId)}
                onMove={(dir) => onMoveNode(lane.id, node.instanceId, dir)}
                onRemove={() => onRemoveNode(lane.id, node.instanceId)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Lane I/O Interconnection Footer */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background/50 px-4 py-2.5 text-xs"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-muted-foreground">Inputs:</span>
          {incomingConnections.length === 0 ? (
            <span className="text-[11px] text-muted-foreground/80">None</span>
          ) : (
            incomingConnections.map(({ conn, peerLane }) => (
              <span
                key={conn.id}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${
                  selectedConnectionId === conn.id
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card text-foreground"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectConnection(conn.id)}
                  className="inline-flex items-center gap-1 text-left hover:text-primary"
                >
                  <span className="font-medium">← {peerLane.name}</span>
                  <span className="rounded bg-muted px-1 text-[10px] uppercase text-muted-foreground">{conn.role}</span>
                  <span className="max-w-36 truncate font-mono text-[10px] text-muted-foreground">{conn.contract}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Remove input from ${peerLane.name}`}
                  onClick={() => onRemoveConnection(conn.id)}
                  className="rounded-full p-0.5 text-muted-foreground hover:bg-tone-danger-wash hover:text-tone-danger"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {outgoingConnections.map(({ conn, peerLane }) => (
            <span
              key={conn.id}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${
                selectedConnectionId === conn.id
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-card text-foreground"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectConnection(conn.id)}
                className="inline-flex items-center gap-1 text-left hover:text-primary"
              >
                <span className="font-medium">→ {peerLane.name}</span>
                <span className="rounded bg-muted px-1 text-[10px] uppercase text-muted-foreground">{conn.role}</span>
              </button>
              <button
                type="button"
                aria-label={`Remove output to ${peerLane.name}`}
                onClick={() => onRemoveConnection(conn.id)}
                className="rounded-full p-0.5 text-muted-foreground hover:bg-tone-danger-wash hover:text-tone-danger"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}

          {otherLanesCount > 0 ? (
            <>
              <div
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData("application/x-tidde-lane-output", lane.id);
                  event.dataTransfer.effectAllowed = "link";
                  onDragStartOutputPort(lane.id);
                }}
                onDragEnd={onDragEndOutputPort}
                title="Drag this output port onto another lane to connect them"
                className="inline-flex cursor-grab items-center gap-1 rounded-md border border-dashed border-primary/50 bg-card px-2 py-1 text-[11px] font-medium text-primary hover:bg-primary/10 active:cursor-grabbing"
              >
                <GripHorizontal className="h-3 w-3" />
                Drag output
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onStartConnectFromLane(lane.id)}
                className="h-6 px-2 text-[11px]"
              >
                <Link2 className="h-3 w-3" />
                Connect output
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function NodeChip({
  node,
  index,
  total,
  selected,
  onSelect,
  onMove,
  onRemove,
}: {
  node: StudioNode;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  const item = STUDIO_CATALOG_BY_ID[node.catalogId];
  const grade = item?.grade ?? "BUILT";

  return (
    <div className="flex items-center gap-2">
      <div
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            onSelect();
          }
        }}
        className={`group w-56 rounded-lg border bg-background p-2.5 text-left transition-colors ${
          selected ? "border-primary ring-2 ring-primary/25" : "border-border hover:border-primary/50"
        }`}
      >
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            {item ? categoryIcon(item.category) : <GitBranch className="h-3.5 w-3.5 text-muted-foreground" />}
            <span className="truncate text-xs font-semibold text-foreground">{node.label}</span>
          </div>
          <div className="flex shrink-0 items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
            {index > 0 ? (
              <button
                type="button"
                aria-label={`Move ${node.label} left`}
                onClick={() => onMove(-1)}
                className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ArrowLeft className="h-3 w-3" />
              </button>
            ) : null}
            {index < total - 1 ? (
              <button
                type="button"
                aria-label={`Move ${node.label} right`}
                onClick={() => onMove(1)}
                className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ArrowRight className="h-3 w-3" />
              </button>
            ) : null}
            <button
              type="button"
              aria-label={`Remove ${node.label}`}
              onClick={onRemove}
              className="rounded p-0.5 text-muted-foreground hover:bg-tone-danger-wash hover:text-tone-danger"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-1.5">
          <span className="truncate font-mono text-[11px] text-muted-foreground">{node.target}</span>
          <StatusPill tone={gradeTone(grade)} className="px-1.5 py-0 text-[10px]">
            {grade}
          </StatusPill>
        </div>
        {grade === "PLANNED" ? (
          <p className="mt-1.5 text-[10px] leading-snug text-tone-warn">Recorded as requirement</p>
        ) : null}
      </div>
      {index < total - 1 ? <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" /> : null}
    </div>
  );
}