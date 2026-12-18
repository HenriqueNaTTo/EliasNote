import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  MoreHorizontal,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAppStore } from "@/core/store";
import { useT } from "@/features/i18n/useT";
import { activeBoard } from "@/core/store/helpers";
import { boardStats } from "@/core/domain/tree";
import { DEFAULT_PANEL_COLOR, nodeLabel } from "@/core/domain/constants";
import { nodesBounds } from "@/core/domain/layout";
import { importFiles } from "@/core/media/attachments";
import { cn, sanitizeHexColor, timeAgo, truncate } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { NodeTypeIcon, nodeColorClass, stopDrag } from "./nodeUi";
import type { NodeColor } from "@/core/domain/types";
import type { NodeProps } from "./types";

const BOARD_TILE_COLORS: Record<NodeColor, string> = {
  none: "#2F6FED",
  sky: "#2F80ED",
  mint: "#0F9D6E",
  rose: "#E0473D",
  amber: "#C97C05",
  lilac: "#7C3AED",
  sand: "#B45309",
  slate: "#475569",
};

export function ColumnNode({ node }: NodeProps) {
  const t = useT();
  const board = useAppStore(activeBoard);
  const updateNode = useAppStore((state) => state.updateNode);
  const addNode = useAppStore((state) => state.addNode);
  const removeNodes = useAppStore((state) => state.removeNodes);
  const openSketch = useAppStore((state) => state.openSketch);

  const children = useMemo(
    () =>
      Object.values(board?.nodes ?? {})
        .filter((child) => child.parentId === node.id)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [board?.nodes, node.id],
  );

  const addChild = (type: Parameters<typeof addNode>[0]) => {
    const id = addNode(type, { x: node.x + 12, y: node.y + 46 }, { parentId: node.id });
    if (id && type === "drawing") openSketch(id);
  };

  return (
    <div
      className={cn(
        "group/column node-column relative flex h-full flex-col overflow-hidden border",
        nodeColorClass(node.color),
      )}
    >
      <div className="node-column-bar flex h-[46px] shrink-0 items-center gap-1.5 border-b px-1">
        <button
          type="button"
          data-no-drag
          onPointerDown={stopDrag}
          onClick={() => updateNode(node.id, { collapsed: !node.collapsed })}
          className="rounded-none p-0.5 text-muted-foreground opacity-70 hover:bg-foreground/5 hover:opacity-100"
          aria-label={node.collapsed ? t("nodes.column.expand") : t("nodes.column.collapse")}
        >
          {node.collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        <input
          data-no-drag
          value={node.title ?? ""}
          onChange={(event) => updateNode(node.id, { title: event.target.value }, { label: t("nodes.column.edit") })}
          onPointerDown={stopDrag}
          placeholder={t("domain.node.column")}
          className="node-input min-w-0 flex-1 text-[12.5px] font-semibold placeholder:opacity-40"
        />
        <span className="shrink-0 px-1 text-[10px] font-medium tabular-nums text-muted-foreground">
          {children.length}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              data-no-drag
              onPointerDown={stopDrag}
              variant="ghost"
              size="icon-xs"
              className="rounded-none text-muted-foreground opacity-60 hover:bg-foreground/5 hover:opacity-100"
              aria-label={t("nodes.column.actions")}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{t("nodes.column.addTo")}</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => addChild("note")}>
              <NodeTypeIcon type="note" /> {nodeLabel("note")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addChild("text")}>
              <NodeTypeIcon type="text" /> {nodeLabel("text")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addChild("code")}>
              <NodeTypeIcon type="code" /> {nodeLabel("code")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addChild("task")}>
              <NodeTypeIcon type="task" /> {nodeLabel("task")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addChild("checklist")}>
              <NodeTypeIcon type="checklist" /> {nodeLabel("checklist")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addChild("card")}>
              <NodeTypeIcon type="card" /> {nodeLabel("card")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addChild("drawing")}>
              <NodeTypeIcon type="drawing" /> {nodeLabel("drawing")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addChild("palette")}>
              <NodeTypeIcon type="palette" /> {nodeLabel("palette")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => addChild("table")}>
              <NodeTypeIcon type="table" /> {nodeLabel("table")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => updateNode(node.id, { collapsed: !node.collapsed })}>
              {node.collapsed ? <ChevronDown /> : <ChevronUpGlyph />}
              {node.collapsed ? t("nodes.action.expand") : t("nodes.action.collapse")}
            </DropdownMenuItem>
            <DropdownMenuItem destructive onClick={() => removeNodes([node.id])}>
              <Trash2 /> {t("nodes.column.deleteWithItems")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {node.collapsed ? (
        <div className="flex flex-1 items-start px-1 pt-1.5 text-[11px] text-muted-foreground">
          {t(children.length === 1 ? "nodes.column.hiddenItemOne" : "nodes.column.hiddenItemOther", {
            count: children.length,
          })}
        </div>
      ) : children.length === 0 ? (
        <div className="m-1 flex flex-1 flex-col items-center justify-center gap-1.5 rounded-none border border-dashed border-border px-3 text-center">
          <Plus className="h-4 w-4 text-muted-foreground/50" />
          <p className="text-[11px] leading-snug text-muted-foreground">
            {t("nodes.column.emptyHint")}
          </p>
        </div>
      ) : (
        <div className="flex-1" />
      )}
    </div>
  );
}

/** Fundo colorido independente; fica sempre atrás dos demais elementos. */
export function PanelNode({ node }: NodeProps) {
  const t = useT();
  const background = sanitizeHexColor(node.backgroundColor) ?? DEFAULT_PANEL_COLOR;
  const ink = readablePanelInk(background);
  const border = ink === "#f8fafc" ? "rgba(255, 255, 255, 0.20)" : "rgba(15, 23, 42, 0.20)";
  return (
    <div
      className="node-panel h-full w-full border"
      style={{ backgroundColor: background, borderColor: border, color: ink }}
      title={node.title?.trim() || t("nodes.panel.defaultLabel")}
      aria-label={node.title?.trim() || t("nodes.panel.defaultLabel")}
    />
  );
}

/** Contraste do texto do painel: claro em fundos escuros e escuro em fundos claros. */
function readablePanelInk(background: string): "#f8fafc" | "#1f2937" {
  const value = (sanitizeHexColor(background) ?? DEFAULT_PANEL_COLOR).slice(1);
  const full = value.length === 3 ? value.split("").map((char) => char + char).join("") : value;
  const red = Number.parseInt(full.slice(0, 2), 16);
  const green = Number.parseInt(full.slice(2, 4), 16);
  const blue = Number.parseInt(full.slice(4, 6), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.58 ? "#1f2937" : "#f8fafc";
}

function ChevronUpGlyph() {
  return <ChevronDown className="rotate-180" />;
}

export function BoardNode({ node, editing }: NodeProps) {
  const t = useT();
  const childBoard = useAppStore((state) => (node.childBoardId ? state.boards[node.childBoardId] : undefined));
  const updateNode = useAppStore((state) => state.updateNode);
  const openBoard = useAppStore((state) => state.openBoard);
  const [dropActive, setDropActive] = useState(false);
  const dropMode = useAppStore((state) =>
    node.childBoardId && state.nodeDrag?.overBoardId === node.childBoardId ? state.nodeDrag.mode : null,
  );
  const dropCount = useAppStore((state) =>
    node.childBoardId && state.nodeDrag?.overBoardId === node.childBoardId ? state.nodeDrag.nodeIds.length : 0,
  );
  const justReceived = useAppStore((state) =>
    Boolean(node.childBoardId && state.dropFlash?.boardId === node.childBoardId),
  );

  const stats = childBoard ? boardStats(childBoard) : { nodes: 0, tasks: 0, tasksDone: 0, boards: 0 };
  const elementText = t(
    stats.nodes === 1 ? "nodes.board.elementOne" : "nodes.board.elementOther",
    { count: stats.nodes },
  );
  const subboardText = t(
    stats.boards === 1 ? "nodes.board.subboardOne" : "nodes.board.subboardOther",
    { count: stats.boards },
  );
  const dropCountText = t(
    dropCount === 1 ? "nodes.board.elementOne" : "nodes.board.elementOther",
    { count: dropCount },
  );

  const attachFiles = async (files: File[]) => {
    if (!childBoard) return;
    const bounds = nodesBounds(Object.values(childBoard.nodes));
    const position = bounds
      ? { x: Math.round(bounds.x + bounds.w + 40), y: Math.round(bounds.y) }
      : { x: 140, y: 140 };
    try {
      const store = useAppStore.getState();
      store.beginTransaction(t("nodes.board.addImages"));
      let ids: string[] = [];
      try {
        ids = await importFiles(files, position, { boardId: childBoard.id });
        store.endTransaction();
      } catch (error) {
        store.cancelTransaction();
        throw error;
      }
      if (ids.length === 0) {
        toast.error(t("nodes.board.noFilesAdded"));
        return;
      }
      toast.success(
        ids.length === 1
          ? t("nodes.board.attachmentAddedOne", { board: childBoard.title })
          : t("nodes.board.attachmentAddedOther", { count: ids.length, board: childBoard.title }),
        { description: t("nodes.board.attachmentAddedDescription") },
      );
    } catch (error) {
      toast.error(t("nodes.board.addError"), {
        description: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const isFileDrag = (event: React.DragEvent<HTMLDivElement>) =>
    event.dataTransfer.types.includes("Files");

  return (
    <div
      className={cn(
        "relative flex h-full flex-col justify-between overflow-hidden rounded-none border border-black/10 p-3 text-white transition-[transform,box-shadow] duration-150 ease-out",
        dropActive && "ring-2 ring-primary ring-offset-1",
        dropMode && "scale-[1.025] shadow-floating ring-2 ring-white/90",
        justReceived && "animate-drop-pop",
      )}
      style={{ backgroundColor: BOARD_TILE_COLORS[node.color] }}
      data-drop-target="board"
      onDragOver={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = "copy";
        setDropActive(true);
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setDropActive(false);
      }}
      onDrop={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        event.stopPropagation();
        setDropActive(false);
        const files = Array.from(event.dataTransfer.files);
        if (files.length > 0) void attachFiles(files);
      }}
    >
      <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-white/80">
        <LayoutDashboard className="h-4 w-4" />
        <span>{nodeLabel("board")}</span>
        <button
          type="button"
          data-no-drag
          onPointerDown={stopDrag}
          onClick={() => node.childBoardId && openBoard(node.childBoardId)}
          className="ml-auto rounded-none border border-white/30 px-1.5 py-0.5 text-[10px] font-medium normal-case tracking-normal text-white transition-colors hover:bg-white/15"
        >
          {t("common.open")}
        </button>
      </div>

      <div className="min-w-0">
        {editing ? (
          <input
            data-no-drag
            autoFocus
            value={node.title ?? ""}
            onChange={(event) => updateNode(node.id, { title: event.target.value }, { label: t("nodes.board.edit") })}
            onPointerDown={stopDrag}
            className="node-input text-[16px] font-semibold text-white placeholder:text-white/50"
          />
        ) : (
          <h3 className="line-clamp-2 text-[16px] font-semibold leading-snug">
            {childBoard?.title ?? node.title ?? nodeLabel("board")}
          </h3>
        )}
        <p className="mt-1 text-[10.5px] text-white/75">
          {elementText} · {subboardText}
        </p>
      </div>

      {dropActive ? (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-none bg-black/20 ring-2 ring-white/70">
          <span className="rounded-none bg-white px-2 py-1 text-[10px] font-semibold text-foreground shadow">
            {t("nodes.board.dropHint")}
          </span>
        </div>
      ) : null}

      {dropMode ? (
        <div className="pointer-events-none absolute inset-0 z-30 flex animate-[node-drop-in_140ms_ease-out] flex-col items-center justify-center gap-1.5 rounded-none bg-black/45 backdrop-blur-[1px]">
          <span className="rounded-none bg-white px-2.5 py-1 text-[10.5px] font-semibold text-foreground shadow">
            {t(dropMode === "copy" ? "nodes.board.dropCopy" : "nodes.board.dropMove")} {dropCountText}
          </span>
          <span className="text-[9px] font-medium uppercase tracking-[0.16em] text-white/80">
            {t(dropMode === "copy" ? "nodes.board.dropCopySubtitle" : "nodes.board.dropMoveSubtitle")}
          </span>
        </div>
      ) : null}

      {justReceived ? (
        <span className="node-drop-flash pointer-events-none absolute inset-0 z-20 bg-white" aria-hidden />
      ) : null}
    </div>
  );
}

export function CommentNode({ node }: NodeProps) {
  const t = useT();
  const updateNode = useAppStore((state) => state.updateNode);
  const toggleResolved = useAppStore((state) => state.toggleCommentResolved);
  const addReply = useAppStore((state) => state.addCommentReply);
  const author = node.author ?? t("nodes.comment.you");

  return (
    <div
      className={cn(
        "node-surface flex h-full flex-col gap-2 overflow-hidden rounded-none border",
        nodeColorClass(node.color),
      )}
    >
      <div className="flex items-center gap-2 px-3 pt-3">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-none bg-primary/10 text-[10px] font-semibold uppercase text-primary">
          {author.slice(0, 1)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold">{author}</p>
          <p className="text-[9.5px] text-muted-foreground">{timeAgo(node.updatedAt)}</p>
        </div>
        <span
          className={cn(
            "ml-auto rounded-none px-1.5 py-0.5 text-[9px] font-medium",
            node.resolved
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
          )}
        >
          {node.resolved ? t("nodes.comment.resolved") : t("nodes.comment.open")}
        </span>
      </div>

      <textarea
        data-no-drag
        value={node.content ?? ""}
        onChange={(event) => updateNode(node.id, { content: event.target.value }, { label: t("nodes.comment.edit") })}
        onPointerDown={stopDrag}
        placeholder={t("nodes.comment.placeholder")}
        className="node-input scrollbar-thin min-h-0 flex-1 resize-none px-3 text-[12.5px] leading-relaxed placeholder:opacity-40"
      />

      <div className="scrollbar-thin max-h-24 overflow-auto px-3">
        {(node.replies ?? []).slice(-3).map((item) => (
          <div key={item.id} className="border-t border-border py-1 text-[11px] leading-snug">
            <span className="font-semibold">{item.author}:</span>{" "}
            <span className="opacity-80">{truncate(item.content, 90)}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1.5 border-t border-border px-3 py-1.5">
        <ReplyInput onSubmit={(text) => addReply(node.id, text)} />
        <button
          type="button"
          data-no-drag
          onPointerDown={stopDrag}
          onClick={() => toggleResolved(node.id)}
          className="shrink-0 rounded-none bg-foreground/5 px-2 py-1 text-[10px] font-semibold hover:bg-foreground/10"
        >
          {node.resolved ? t("nodes.comment.reopen") : t("nodes.comment.resolve")}
        </button>
      </div>
    </div>
  );
}

function ReplyInput({ onSubmit }: { onSubmit: (text: string) => void }) {
  const t = useT();
  return (
    <input
      data-no-drag
      onPointerDown={stopDrag}
      placeholder={t("nodes.comment.replyPlaceholder")}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        const value = event.currentTarget.value.trim();
        if (!value) return;
        onSubmit(value);
        event.currentTarget.value = "";
      }}
      className="node-input min-w-0 flex-1 text-[11px] placeholder:opacity-40"
    />
  );
}
