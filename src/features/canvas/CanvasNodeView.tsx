import { memo, useRef } from "react";
import {
  ArrowDownToLine,
  ArrowRightLeft,
  ArrowUpToLine,
  Brain,
  Check,
  Copy,
  CornerDownRight,
  EyeOff,
  ListTree,
  Lock,
  Maximize2,
  PenTool,
  Trash2,
  Unlock,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import type { CanvasNode, ID, NodeColor, NodeTransferMode } from "@/core/domain/types";
import type { Point } from "@/lib/geometry";
import { snapToGrid } from "@/lib/geometry";
import { COLOR_OPTIONS, NODE_WIDTHS, colorLabel } from "@/core/domain/constants";
import {
  ALIGNMENT_SNAP_DISTANCE,
  collectAlignmentTargets,
  computeAlignmentSnap,
  computeResizeSnap,
  movingBounds,
  type AlignmentGuide,
} from "@/core/domain/alignment";
import { boardNodeAtPoint, columnAtPoint, expandPanelMoveIds } from "@/core/domain/layout";
import { visibleNodeIdsForTag } from "@/core/domain/tags";
import { isDescendantOf } from "@/core/domain/tree";
import { useAppStore } from "@/core/store";
import { activeBoard, activeBoardId } from "@/core/store/helpers";
import { NodeRenderer } from "@/features/nodes/NodeRenderer";
import { TextFormatBar } from "@/features/nodes/TextFormatBar";
import { duplicateSelection } from "@/features/canvas/duplicateSelection";
import { applyAutoLayout } from "@/features/canvas/autoLayoutActions";
import { useT } from "@/features/i18n/useT";
import { cn } from "@/lib/utils";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

interface CanvasNodeViewProps {
  node: CanvasNode;
  zoom: number;
  connectorMode: boolean;
  getWorldPoint: (clientX: number, clientY: number) => Point;
  onStartConnector: (nodeId: ID, clientX: number, clientY: number) => void;
  /** Recebe as guias inteligentes ativas durante arraste/redimensionamento. */
  onGuidesChange?: (guides: AlignmentGuide[]) => void;
  /** Modo apresentação: apenas desenha o conteúdo, sem interação. */
  readOnly?: boolean;
}

interface DragState {
  ids: ID[];
  startClient: Point;
  primaryStart: Point;
  moved: boolean;
  raised: boolean;
}

const RESIZE_HANDLES = [
  { dir: "nw", className: "left-0 top-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize" },
  { dir: "n", className: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 cursor-ns-resize" },
  { dir: "ne", className: "right-0 top-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize" },
  { dir: "e", className: "right-0 top-1/2 translate-x-1/2 -translate-y-1/2 cursor-ew-resize" },
  { dir: "se", className: "bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize" },
  { dir: "s", className: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-ns-resize" },
  { dir: "sw", className: "bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize" },
  { dir: "w", className: "left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize" },
] as const;

const CONNECTOR_HANDLES = [
  { className: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2", cursor: "cursor-crosshair" },
  { className: "right-0 top-1/2 translate-x-1/2 -translate-y-1/2", cursor: "cursor-crosshair" },
  { className: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2", cursor: "cursor-crosshair" },
  { className: "left-0 top-1/2 -translate-x-1/2 -translate-y-1/2", cursor: "cursor-crosshair" },
] as const;

export const CanvasNodeView = memo(function CanvasNodeView({
  node,
  zoom,
  connectorMode,
  getWorldPoint,
  onStartConnector,
  onGuidesChange,
  readOnly = false,
}: CanvasNodeViewProps) {
  const t = useT();
  const selected = useAppStore((state) => state.selection.includes(node.id));
  const editing = useAppStore((state) => state.editingNodeId === node.id);
  const showShadows = useAppStore((state) => state.settings.showNodeShadows);
  const dragging = useAppStore((state) => Boolean(state.nodeDrag?.nodeIds.includes(node.id)));
  const dragRef = useRef<DragState | null>(null);

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("[data-no-drag]")) return;
    if (node.locked) return;
    if (connectorMode) {
      event.stopPropagation();
      event.preventDefault();
      onStartConnector(node.id, event.clientX, event.clientY);
      return;
    }

    const state = useAppStore.getState();
    event.stopPropagation();
    if (event.shiftKey) {
      state.toggleSelect(node.id);
      return;
    }
    const wasSelected = state.selection.includes(node.id);
    if (!wasSelected) state.select([node.id]);
    if (state.editingNodeId === node.id) return;

    const board = activeBoard(state);
    if (!board) return;
    const primary = board.nodes[node.id];
    if (!primary) return;

    const ids = expandPanelMoveIds(board.nodes, wasSelected ? state.selection : [node.id]);
    const tagFilter = state.tagFilters[board.id] ?? null;
    const allowed = tagFilter ? visibleNodeIdsForTag(board, tagFilter) : null;
    const alignmentTargets = collectAlignmentTargets(board.nodes, ids, allowed);
    const movingStartBounds = movingBounds(board.nodes, ids);
    state.beginTransaction(t("canvas.node.transaction.move"));
    dragRef.current = {
      ids,
      startClient: { x: event.clientX, y: event.clientY },
      primaryStart: { x: primary.x, y: primary.y },
      moved: false,
      raised: false,
    };

    /** Quadro de destino sob o ponteiro: cartão de quadro no canvas ou linha da árvore lateral. */
    const findDropTarget = (
      clientX: number,
      clientY: number,
      altKey: boolean,
    ): { boardId: ID; mode: NodeTransferMode } | null => {
      const currentState = useAppStore.getState();
      const boardNow = activeBoard(currentState);
      const activeId = activeBoardId(currentState);
      if (!boardNow || !activeId) return null;

      const refuses = (targetBoardId: string | null | undefined): boolean => {
        if (!targetBoardId || targetBoardId === activeId || !currentState.boards[targetBoardId]) return true;
        for (const id of ids) {
          const childBoardId = boardNow.nodes[id]?.childBoardId;
          if (!childBoardId) continue;
          if (childBoardId === targetBoardId) return true;
          if (isDescendantOf(currentState.boards, targetBoardId, childBoardId)) return true;
        }
        return false;
      };

      const tile = boardNodeAtPoint(boardNow.nodes, getWorldPoint(clientX, clientY), ids);
      if (tile?.childBoardId && !refuses(tile.childBoardId)) {
        return { boardId: tile.childBoardId, mode: altKey ? "copy" : "move" };
      }

      const row =
        typeof document.elementFromPoint === "function"
          ? (document.elementFromPoint(clientX, clientY) as HTMLElement | null)?.closest<HTMLElement>(
              "[data-board-drop]",
            )
          : null;
      const rowBoardId = row?.dataset.boardDrop;
      if (rowBoardId && !refuses(rowBoardId)) {
        return { boardId: rowBoardId, mode: "move" };
      }
      return null;
    };

    const onMove = (moveEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const currentState = useAppStore.getState();
      const dx = (moveEvent.clientX - drag.startClient.x) / zoom;
      const dy = (moveEvent.clientY - drag.startClient.y) / zoom;
      let targetX = drag.primaryStart.x + dx;
      let targetY = drag.primaryStart.y + dy;
      if (currentState.settings.snapToGrid) {
        targetX = snapToGrid(targetX, currentState.settings.gridSize);
        targetY = snapToGrid(targetY, currentState.settings.gridSize);
      }
      let shiftX = targetX - drag.primaryStart.x;
      let shiftY = targetY - drag.primaryStart.y;
      let guides: AlignmentGuide[] = [];
      const guidesEnabled =
        currentState.settings.smartGuides && !(moveEvent.ctrlKey || moveEvent.metaKey);
      if (guidesEnabled && movingStartBounds && alignmentTargets.length > 0) {
        const movingRect = {
          x: movingStartBounds.x + shiftX,
          y: movingStartBounds.y + shiftY,
          w: movingStartBounds.w,
          h: movingStartBounds.h,
        };
        const snap = computeAlignmentSnap(
          movingRect,
          alignmentTargets,
          ALIGNMENT_SNAP_DISTANCE / zoom,
        );
        shiftX += snap.dx;
        shiftY += snap.dy;
        guides = snap.guides;
      }
      onGuidesChange?.(guides);
      const boardNow = activeBoard(currentState);
      const currentNode = boardNow?.nodes[node.id];
      if (!currentNode) return;
      const targetXFinal = Math.round(drag.primaryStart.x + shiftX);
      const targetYFinal = Math.round(drag.primaryStart.y + shiftY);
      const step = { x: targetXFinal - currentNode.x, y: targetYFinal - currentNode.y };
      if (step.x !== 0 || step.y !== 0) {
        drag.moved = true;
        currentState.moveNodes(drag.ids, step);
      }
      const movedEnough =
        Math.abs(moveEvent.clientX - drag.startClient.x) + Math.abs(moveEvent.clientY - drag.startClient.y) > 3;
      if (movedEnough && !drag.raised) {
        drag.raised = true;
        currentState.bringToFront(drag.ids);
      }
      if (movedEnough) drag.moved = true;
      if (!drag.moved) return;

      const target = findDropTarget(moveEvent.clientX, moveEvent.clientY, moveEvent.altKey);
      if (!currentState.nodeDrag) currentState.startNodeDrag(drag.ids);
      currentState.hoverNodeDragTarget(target?.boardId ?? null, target?.mode ?? "move");
    };

    const onUp = (upEvent: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      onGuidesChange?.([]);
      const drag = dragRef.current;
      dragRef.current = null;
      if (!drag) return;
      const currentState = useAppStore.getState();
      const boardNow = activeBoard(currentState);
      const pendingDrop = drag.moved ? currentState.nodeDrag : null;
      currentState.endNodeDrag();

      if (pendingDrop?.overBoardId) {
        // Cópia por arraste: os originais voltam para o lugar de onde saíram.
        if (pendingDrop.mode === "copy" && boardNow) {
          const primary = boardNow.nodes[node.id];
          const dx = primary ? primary.x - drag.primaryStart.x : 0;
          const dy = primary ? primary.y - drag.primaryStart.y : 0;
          if (dx !== 0 || dy !== 0) {
            currentState.moveNodes(pendingDrop.nodeIds, { x: -dx, y: -dy });
          }
        }
        const result = currentState.transferNodes(
          pendingDrop.nodeIds,
          pendingDrop.overBoardId,
          pendingDrop.mode,
        );
        currentState.endTransaction();
        if (result) {
          currentState.flashDropTarget(result.boardId);
          toast.success(
            t(
              pendingDrop.mode === "copy"
                ? "canvas.transfer.toast.copied"
                : "canvas.transfer.toast.moved",
              { title: result.title },
            ),
            {
              description: t("canvas.transfer.toast.description", {
                count: result.count,
                items: t(
                  result.count === 1
                    ? "canvas.transfer.element.one"
                    : "canvas.transfer.element.other",
                ),
              }),
              action: {
                label: t("common.open"),
                onClick: () => useAppStore.getState().openBoard(result.boardId),
              },
            },
          );
        }
        return;
      }

      if (drag.moved && drag.ids.length === 1 && node.type !== "column" && node.type !== "panel" && boardNow) {
        const point = getWorldPoint(upEvent.clientX, upEvent.clientY);
        const column = columnAtPoint(boardNow.nodes, point, [], node.id);
        const current = boardNow.nodes[node.id];
        if (column && current && current.parentId !== column.id) {
          currentState.updateNode(
            node.id,
            { parentId: column.id },
            { label: t("canvas.node.transaction.moveToColumn") },
          );
        }
      }
      currentState.endTransaction();
      if (!drag.moved && drag.ids.length > 1 && !upEvent.shiftKey) {
        currentState.select([node.id]);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const startResize = (direction: string, event: React.PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (node.locked) return;
    const state = useAppStore.getState();
    state.select([node.id]);
    state.beginTransaction(t("canvas.node.transaction.resize"));
    const startClient = { x: event.clientX, y: event.clientY };
    const startRect = { x: node.x, y: node.y, w: node.w, h: node.h };
    const min = NODE_WIDTHS[node.type];
    const board = activeBoard(state);
    const tagFilter = board ? state.tagFilters[board.id] ?? null : null;
    const allowed = board && tagFilter ? visibleNodeIdsForTag(board, tagFilter) : null;
    const resizeTargets = board ? collectAlignmentTargets(board.nodes, [node.id], allowed) : [];

    const onMove = (moveEvent: PointerEvent) => {
      const dx = (moveEvent.clientX - startClient.x) / zoom;
      const dy = (moveEvent.clientY - startClient.y) / zoom;
      let { x, y, w, h } = startRect;
      if (direction.includes("e")) w = startRect.w + dx;
      if (direction.includes("s")) h = startRect.h + dy;
      if (direction.includes("w")) w = startRect.w - dx;
      if (direction.includes("n")) h = startRect.h - dy;
      w = Math.max(min.minW, Math.round(w));
      h = Math.max(min.minH, Math.round(h));
      if (direction.includes("w")) x = Math.round(startRect.x + startRect.w - w);
      if (direction.includes("n")) y = Math.round(startRect.y + startRect.h - h);
      const currentState = useAppStore.getState();
      const guidesEnabled =
        currentState.settings.smartGuides && !(moveEvent.ctrlKey || moveEvent.metaKey);
      let guides: AlignmentGuide[] = [];
      if (guidesEnabled && resizeTargets.length > 0) {
        const snapped = computeResizeSnap(
          { x, y, w, h },
          direction,
          resizeTargets,
          ALIGNMENT_SNAP_DISTANCE / zoom,
          { w: min.minW, h: min.minH },
        );
        ({ x, y, w, h } = snapped.rect);
        guides = snapped.guides;
      }
      onGuidesChange?.(guides);
      currentState.resizeNode(node.id, {
        x: Math.round(x),
        y: Math.round(y),
        w: Math.round(w),
        h: Math.round(h),
      });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      onGuidesChange?.([]);
      useAppStore.getState().endTransaction();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const handleDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("[data-no-drag]")) return;
    event.stopPropagation();
    const state = useAppStore.getState();
    if (node.type === "board" && node.childBoardId) {
      state.openBoard(node.childBoardId);
      return;
    }
    if (node.type === "drawing") {
      if (node.drawingEngine === "excalidraw") state.openDrawing(node.id);
      else state.openSketch(node.id);
      return;
    }
    if (node.type === "column" || node.type === "panel" || node.type === "palette" || node.type === "table") return;
    state.setEditingNode(node.id);
  };

  const setColor = (color: NodeColor) => {
    useAppStore.getState().updateNode(node.id, { color }, { label: t("canvas.node.transaction.changeColor") });
  };

  if (readOnly) {
    return (
      <div
        data-node-id={node.id}
        className="node-frame presentation-readonly absolute select-none rounded-xl"
        style={{ left: node.x, top: node.y, width: node.w, height: node.h }}
      >
        <div
          className={cn(
            "h-full w-full overflow-hidden rounded-none",
            showShadows && "shadow-node",
            node.locked && "opacity-95",
          )}
        >
          <NodeRenderer node={node} editing={false} selected={false} />
        </div>
      </div>
    );
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          data-node-id={node.id}
          className={cn(
            "node-frame absolute select-none rounded-xl",
            selected && "node-selected",
            dragging && "node-dragging",
            connectorMode && "cursor-crosshair",
          )}
          style={{ left: node.x, top: node.y, width: node.w, height: node.h }}
          onPointerDown={startDrag}
          onDoubleClick={handleDoubleClick}
          onContextMenu={() => {
            const state = useAppStore.getState();
            if (!state.selection.includes(node.id)) state.select([node.id]);
          }}
        >
          <div
            className={cn(
              "h-full w-full overflow-hidden rounded-none",
              showShadows && "shadow-node",
              node.locked && "opacity-95",
            )}
          >
            <NodeRenderer node={node} editing={editing} selected={selected} />
          </div>

          {selected ? (
            <div className="pointer-events-none absolute -inset-[2px] rounded-none ring-2 ring-primary/80" />
          ) : null}

          {selected && node.type === "text" && !node.locked ? (
            <TextFormatBar node={node} className="absolute -top-9 left-0 z-20" />
          ) : null}

          {node.locked ? (
            <div className="pointer-events-none absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-none bg-card text-muted-foreground shadow ring-1 ring-border">
              <Lock className="h-3 w-3" />
            </div>
          ) : null}

          {selected && !node.locked
            ? RESIZE_HANDLES.map((handle) => (
                <button
                  key={handle.dir}
                  type="button"
                  data-no-drag
                  aria-label={t("canvas.node.resizeAria", { direction: handle.dir })}
                  onPointerDown={(event) => startResize(handle.dir, event)}
                  className={cn(
                    "resize-handle absolute h-2 w-2 rounded-none border border-primary bg-background shadow-sm",
                    handle.className,
                  )}
                />
              ))
            : null}

          {selected && !node.locked && !connectorMode
            ? CONNECTOR_HANDLES.map((handle, index) => (
                <button
                  key={index}
                  type="button"
                  data-no-drag
                  aria-label={t("canvas.node.createConnectorAria")}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onStartConnector(node.id, event.clientX, event.clientY);
                  }}
                  className={cn(
                    "absolute h-2.5 w-2.5 rounded-none border-2 border-primary bg-background opacity-0 transition-opacity hover:opacity-100 node-selected:opacity-100",
                    handle.className,
                    handle.cursor,
                  )}
                />
              ))
            : null}
        </div>
      </ContextMenuTrigger>

      <ContextMenuContent className="w-60">
        <ContextMenuLabel>
          {node.title?.trim() ||
            (node.type === "board" ? t("domain.node.board") : t("canvas.node.element"))}
        </ContextMenuLabel>
        {node.type === "board" && node.childBoardId ? (
          <ContextMenuItem onSelect={() => useAppStore.getState().openBoard(node.childBoardId as ID)}>
            <CornerDownRight /> {t("canvas.node.openBoard")}
          </ContextMenuItem>
        ) : null}
        {node.type === "drawing" ? (
          <ContextMenuItem
            onSelect={() => {
              const state = useAppStore.getState();
              if (node.drawingEngine === "excalidraw") state.openDrawing(node.id);
              else state.openSketch(node.id);
            }}
          >
            <PenTool /> {t("canvas.node.editDrawing")}
          </ContextMenuItem>
        ) : null}
        {node.type !== "panel" && node.type !== "palette" && node.type !== "table" ? (
          <ContextMenuItem onSelect={() => useAppStore.getState().setEditingNode(node.id)}>
            <Upload /> {t("canvas.node.editContent")}
          </ContextMenuItem>
        ) : null}
        {node.type === "note" ? (
          <ContextMenuItem onSelect={() => useAppStore.getState().openNote(node.id)}>
            <Maximize2 /> {t("canvas.node.openNoteModal")}
          </ContextMenuItem>
        ) : null}
        <ContextMenuItem
          disabled={node.locked}
          onSelect={() => duplicateSelection()}
        >
          <Copy /> {t("common.duplicate")}
        </ContextMenuItem>
        <ContextMenuItem
          onSelect={() =>
            useAppStore.getState().openNodeTransfer(useAppStore.getState().selection, "move")
          }
        >
          <ArrowRightLeft /> {t("canvas.node.moveToBoard")}
        </ContextMenuItem>
        <ContextMenuItem
          onSelect={() =>
            useAppStore.getState().openNodeTransfer(useAppStore.getState().selection, "copy")
          }
        >
          <Copy /> {t("canvas.node.copyToBoard")}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => applyAutoLayout("tree")}>
          <ListTree /> {t("canvas.node.arrangeTree")}
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => applyAutoLayout("mindmap")}>
          <Brain /> {t("canvas.node.arrangeMindmap")}
        </ContextMenuItem>
        <ContextMenuSeparator />
        {node.type !== "panel" ? (
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border border-border" style={{ background: colorSwatch(node.color) }} />
                {t("canvas.node.color")}
              </span>
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-44">
              {COLOR_OPTIONS.map((option) => (
                <ContextMenuItem key={option.value} onSelect={() => setColor(option.value)}>
                  <span className="h-3.5 w-3.5 rounded-full border border-border" style={{ background: option.hex }} />
                  {colorLabel(option.value)}
                  {node.color === option.value ? <Check className="ml-auto h-3.5 w-3.5" /> : null}
                </ContextMenuItem>
              ))}
            </ContextMenuSubContent>
          </ContextMenuSub>
        ) : null}
        <ContextMenuSeparator />
        {node.type !== "panel" ? (
          <>
            <ContextMenuItem onSelect={() => useAppStore.getState().bringToFront([node.id])}>
              <ArrowUpToLine /> {t("canvas.node.bringToFront")}
            </ContextMenuItem>
            <ContextMenuItem onSelect={() => useAppStore.getState().sendToBack([node.id])}>
              <ArrowDownToLine /> {t("canvas.node.sendToBack")}
            </ContextMenuItem>
          </>
        ) : null}
        <ContextMenuItem
          onSelect={() =>
            useAppStore.getState().updateNode(
              node.id,
              { locked: !node.locked },
              { label: t("canvas.node.lock") },
            )
          }
        >
          {node.locked ? <Unlock /> : <Lock />}
          {node.locked ? t("canvas.node.unlock") : t("canvas.node.lock")}
        </ContextMenuItem>
        <ContextMenuItem
          onSelect={() =>
            useAppStore.getState().updateNode(
              node.id,
              { hidden: true },
              { label: t("canvas.node.hide") },
            )
          }
        >
          <EyeOff /> {t("canvas.node.hide")}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem destructive onSelect={() => useAppStore.getState().removeNodes([node.id])}>
          <Trash2 /> {t("common.delete")}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
});

function colorSwatch(color: NodeColor): string {
  return COLOR_OPTIONS.find((option) => option.value === color)?.hex ?? "#ffffff";
}