import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  AlignHorizontalDistributeCenter,
  AlignLeft,
  AlignRight,
  AlignVerticalDistributeCenter,
  ArrowDownToLine,
  ArrowUpToLine,
  Brain,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  ListTree,
  Lock,
  Maximize2,
  MessageCircle,
  PanelRightClose,
  PenTool,
  Plus,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import { useAppStore } from "@/core/store";
import { useActiveBoard, useBacklinks, useSelectedNodes } from "@/core/store/selectors";
import { activeBoard, locateNode } from "@/core/store/helpers";
import type {
  CanvasNode,
  Connector,
  EntityRef,
  ID,
  NodeColor,
  Priority,
} from "@/core/domain/types";
import { COLOR_OPTIONS, CONNECTOR_COLORS, DEFAULT_PANEL_COLOR, DEFAULT_SETTINGS, colorLabel, nodeLabel, nodeTexts, priorityLabel } from "@/core/domain/constants";
import { parseRef, refForBoard, refForNode } from "@/core/domain/refs";
import { boardStats } from "@/core/domain/tree";
import { expandPanelMoveIds } from "@/core/domain/layout";
import { nodeDisplayTitle } from "@/core/search/search";
import { cn, formatBytes, formatDate, sanitizeHexColor, timeAgo } from "@/lib/utils";
import { AUTO_LANGUAGE, CODE_LANGUAGES, languageLabel, resolveLanguage } from "@/lib/code";
import { toast } from "sonner";
import { openExternal } from "@/lib/platform";
import type { SketchDocument } from "@/core/domain/sketch";
import { downloadBlob, saveAttachment } from "@/core/media/attachments";
import { suggestedFilename } from "@/features/export/boardExport";
import { duplicateSelection } from "@/features/canvas/duplicateSelection";
import { sceneToPdfBlob, sceneToPngBlob, sceneToSvgString } from "@/features/drawing/drawingExport";
import { sketchToPdfBlob, sketchToPngBlob, sketchToSvg } from "@/features/drawing/native/sketchExport";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NodeTypeIcon } from "@/features/nodes/nodeUi";
import { TagEditor } from "./TagEditor";
import { PaletteControls } from "./PaletteControls";
import { TextFormatBar } from "@/features/nodes/TextFormatBar";
import { applyAutoLayout } from "@/features/canvas/autoLayoutActions";
import { TableControls } from "./TableControls";
import { openDialogs } from "@/features/shell/dialogActions";
import { useT } from "@/features/i18n/useT";

/** Largura mínima/máxima do inspector e quanto o canvas precisa manter livre. */
const INSPECTOR_MIN_WIDTH = 240;
const INSPECTOR_MAX_WIDTH = 520;
const CANVAS_MIN_WIDTH = 360;

function clampInspectorWidth(value: number, viewportWidth: number): number {
  const available = Math.max(
    INSPECTOR_MIN_WIDTH,
    Math.min(INSPECTOR_MAX_WIDTH, viewportWidth - CANVAS_MIN_WIDTH - 280),
  );
  return Math.round(Math.min(available, Math.max(INSPECTOR_MIN_WIDTH, value)));
}

export function Inspector() {
  const t = useT();
  const open = useAppStore((state) => state.settings.inspectorOpen);
  const width = useAppStore((state) => state.settings.inspectorWidth);
  const tab = useAppStore((state) => state.inspectorTab);
  const setTab = useAppStore((state) => state.setInspectorTab);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const board = useActiveBoard();
  const selectedNodes = useSelectedNodes();
  const selectedConnectors = useAppStore((state) => state.selectedConnectors);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === "undefined" ? 1440 : window.innerWidth,
  );

  // Em janelas estreitas o painel encolhe junto, mantendo o canvas utilizável.
  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!open) return null;

  const selectedConnectorObjects = board
    ? selectedConnectors
        .map((id) => board.connectors[id])
        .filter((candidate): candidate is Connector => Boolean(candidate))
    : [];
  const currentWidth = clampInspectorWidth(width || DEFAULT_SETTINGS.inspectorWidth, viewportWidth);

  return (
    <aside
      className="relative flex shrink-0 flex-col border-l border-border bg-background"
      style={{ width: currentWidth }}
    >
      <div
        role="separator"
        aria-label={t("inspector.resizeAria")}
        aria-orientation="vertical"
        className="group/resize absolute -left-1 top-0 z-20 h-full w-2 cursor-col-resize"
        onPointerDown={(event) => {
          event.preventDefault();
          const startX = event.clientX;
          const startWidth = currentWidth;
          const onMove = (moveEvent: PointerEvent) => {
            const next = clampInspectorWidth(startWidth - (moveEvent.clientX - startX), window.innerWidth);
            useAppStore.getState().updateSettings({ inspectorWidth: next });
          };
          const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
          };
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
        }}
        onDoubleClick={() => updateSettings({ inspectorWidth: DEFAULT_SETTINGS.inspectorWidth })}
        title={t("inspector.resizeTitle")}
      >
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-transparent transition-colors group-hover/resize:bg-primary/40" />
      </div>

      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-3">
        <span className="min-w-0 flex-1 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {t("inspector.title")}
        </span>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={() => updateSettings({ inspectorOpen: false })}
          aria-label={t("inspector.closeAria")}
          className="shrink-0"
        >
          <PanelRightClose className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="shrink-0 border-b border-border px-2 py-1.5">
        <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)}>
          <TabsList className="grid h-7 w-full grid-cols-3 gap-0.5 rounded-none bg-muted/60 p-0.5">
            <TabsTrigger value="props" className="min-w-0 truncate px-1 text-[10px]">
              {t("inspector.tabs.props")}
            </TabsTrigger>
            <TabsTrigger value="references" className="min-w-0 truncate px-1 text-[10px]">
              {t("inspector.tabs.refs")}
            </TabsTrigger>
            <TabsTrigger value="comments" className="min-w-0 truncate px-1 text-[10px]">
              {t("inspector.tabs.comments")}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="p-3">
          {tab === "props" ? (
            selectedConnectorObjects.length > 1 ? (
              <MultiConnectorPanel connectors={selectedConnectorObjects} />
            ) : selectedConnectorObjects.length === 1 ? (
              <ConnectorPanel connector={selectedConnectorObjects[0]} />
            ) : selectedNodes.length === 0 ? (
              <BoardPanel />
            ) : selectedNodes.length === 1 ? (
              <NodePanel node={selectedNodes[0]} />
            ) : (
              <MultiSelectionPanel nodes={selectedNodes} />
            )
          ) : tab === "references" ? (
            <ReferencesPanel node={selectedNodes.length === 1 ? selectedNodes[0] : null} />
          ) : (
            <CommentsPanel />
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1.5 mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground first:mt-0">
      {children}
    </p>
  );
}

function BoardPanel() {
  const t = useT();
  const board = useActiveBoard();
  const updateBoard = useAppStore((state) => state.updateBoard);
  const saveBoardAsTemplate = useAppStore((state) => state.saveBoardAsTemplate);
  const deleteBoard = useAppStore((state) => state.deleteBoard);
  const [description, setDescription] = useState(board?.description ?? "");
  const [templateName, setTemplateName] = useState("");
  const confirmDelete = useAppStore((state) => state.settings.confirmDelete);
  const stats = board ? boardStats(board) : { nodes: 0, tasks: 0, tasksDone: 0, boards: 0 };

  useEffect(() => {
    setDescription(board?.description ?? "");
  }, [board?.id, board?.description]);

  if (!board) return <p className="text-xs text-muted-foreground">{t("inspector.board.noneSelected")}</p>;

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
          <NodeTypeIcon type="board" className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold">{board.title}</p>
          <p className="text-[10.5px] text-muted-foreground">{t("inspector.board.current")}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5">
        <Stat label={t("inspector.board.statElements")} value={stats.nodes} />
        <Stat label={t("inspector.board.statTasks")} value={`${stats.tasksDone}/${stats.tasks}`} />
        <Stat label={t("inspector.board.statBoards")} value={stats.boards} />
      </div>

      <SectionTitle>{t("common.description")}</SectionTitle>
      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        onBlur={() => {
          if (description !== (board.description ?? "")) updateBoard(board.id, { description });
        }}
        placeholder={t("inspector.board.descriptionPlaceholder")}
        className="min-h-[74px] w-full resize-none rounded-lg border border-input bg-background px-2.5 py-2 text-xs leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
      />

      <SectionTitle>{t("inspector.board.colorTitle")}</SectionTitle>
      <ColorRow value={board.color} onChange={(color) => updateBoard(board.id, { color })} />

      <SectionTitle>{t("inspector.section.actions")}</SectionTitle>
      <div className="flex flex-col gap-1.5">
        <Button variant="outline" size="sm" className="justify-start" onClick={() => openDialogs.export()}>
          <ExternalLink className="h-3.5 w-3.5" /> {t("inspector.board.export")}
        </Button>
        <Button variant="outline" size="sm" className="justify-start" onClick={() => openDialogs.import()}>
          <Plus className="h-3.5 w-3.5" /> {t("inspector.board.import")}
        </Button>
      </div>

      <SectionTitle>{t("inspector.board.saveAsTemplate")}</SectionTitle>
      <div className="flex gap-1.5">
        <Input
          value={templateName}
          onChange={(event) => setTemplateName(event.target.value)}
          placeholder={t("inspector.board.templateNamePlaceholder")}
          className="h-8 text-xs"
        />
        <Button
          size="sm"
          className="shrink-0"
          disabled={!templateName.trim()}
          onClick={() => {
            saveBoardAsTemplate(templateName);
            setTemplateName("");
          }}
        >
          {t("common.save")}
        </Button>
      </div>

      <Separator className="my-4" />
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => {
          if (!confirmDelete || window.confirm(t("inspector.board.confirmDelete"))) deleteBoard(board.id);
        }}
      >
        <Trash2 className="h-3.5 w-3.5" /> {t("inspector.board.delete")}
      </Button>
    </div>
  );
}

function NodePanel({ node }: { node: CanvasNode }) {
  const t = useT();
  const updateNode = useAppStore((state) => state.updateNode);
  const moveNodes = useAppStore((state) => state.moveNodes);
  const removeNodes = useAppStore((state) => state.removeNodes);
  const bringToFront = useAppStore((state) => state.bringToFront);
  const sendToBack = useAppStore((state) => state.sendToBack);
  const openDrawing = useAppStore((state) => state.openDrawing);
  const openSketch = useAppStore((state) => state.openSketch);
  const openNote = useAppStore((state) => state.openNote);
  const openBoard = useAppStore((state) => state.openBoard);
  const fileRef = useRef<HTMLInputElement>(null);

  const replaceMedia = async (file: File | undefined) => {
    if (!file) return;
    const meta = await saveAttachment(file);
    updateNode(node.id, {
      attachmentId: meta.id,
      name: meta.name,
      mime: meta.mime,
      size: meta.size,
      src: undefined,
    }, { label: t("inspector.action.replaceAttachment") });
    useAppStore.getState().bumpAttachments();
  };

  const exportDrawing = async (format: "png" | "svg" | "pdf") => {
    const name = suggestedFilename(node.title || t("inspector.drawing.title"), format);
    const native = node.drawingEngine === "native" || (Boolean(node.sketch) && !node.scene);
    if (native) {
      if (!node.sketch) return;
      if (format === "png") downloadBlob(name, await sketchToPngBlob(node.sketch));
      else if (format === "pdf") downloadBlob(name, await sketchToPdfBlob(node.sketch));
      else downloadBlob(name, new Blob([sketchToSvg(node.sketch)], { type: "image/svg+xml" }));
      return;
    }
    if (!node.scene) return;
    if (format === "png") downloadBlob(name, await sceneToPngBlob(node.scene));
    else if (format === "pdf") downloadBlob(name, await sceneToPdfBlob(node.scene));
    else downloadBlob(name, new Blob([await sceneToSvgString(node.scene)], { type: "image/svg+xml" }));
  };

  const movePanelBy = (dx: number, dy: number) => {
    if (dx === 0 && dy === 0) return;
    const current = useAppStore.getState();
    const board = activeBoard(current);
    const ids = board ? expandPanelMoveIds(board.nodes, [node.id]) : [node.id];
    moveNodes(ids, { x: dx, y: dy });
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-muted text-foreground">
          <NodeTypeIcon type={node.type} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">{nodeDisplayTitle(node)}</p>
          <p className="text-[10.5px] text-muted-foreground">
            {nodeLabel(node.type)} · {node.w}×{node.h}
          </p>
        </div>
        {node.locked ? <Badge variant="outline">{t("inspector.node.lockedBadge")}</Badge> : null}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1">
        <IconAction label={t("common.duplicate")} disabled={node.locked} onClick={() => duplicateSelection([node.id])}>
          <Copy />
        </IconAction>
        {node.type !== "panel" ? (
          <>
            <IconAction label={t("inspector.action.bringToFront")} onClick={() => bringToFront([node.id])}>
              <ArrowUpToLine />
            </IconAction>
            <IconAction label={t("inspector.action.sendToBack")} onClick={() => sendToBack([node.id])}>
              <ArrowDownToLine />
            </IconAction>
          </>
        ) : null}
        <IconAction
          label={node.locked ? t("inspector.node.unlock") : t("inspector.node.lock")}
          onClick={() => updateNode(node.id, { locked: !node.locked }, { label: t("inspector.node.lock") })}
        >
          {node.locked ? <Unlock /> : <Lock />}
        </IconAction>
        <IconAction
          label={node.hidden ? t("inspector.node.show") : t("inspector.node.hide")}
          onClick={() => updateNode(node.id, { hidden: !node.hidden }, { label: t("inspector.node.hide") })}
        >
          {node.hidden ? <Eye /> : <EyeOff />}
        </IconAction>
        <IconAction label={t("common.delete")} destructive onClick={() => removeNodes([node.id])}>
          <Trash2 />
        </IconAction>
      </div>

      {node.type === "note" ? (
        <Button variant="subtle" size="sm" className="mt-2 w-full justify-start" onClick={() => openNote(node.id)}>
          <Maximize2 className="h-3.5 w-3.5" /> {t("inspector.node.openNoteModal")}
        </Button>
      ) : null}

      {node.type !== "image" &&
      node.type !== "video" &&
      node.type !== "file" &&
      node.type !== "drawing" &&
      node.type !== "text" &&
      node.type !== "panel" ? (
        <>
          {node.type !== "column" ? (
            <>
              <SectionTitle>{t("common.title")}</SectionTitle>
              <Input
                value={node.title ?? ""}
                onChange={(event) => updateNode(node.id, { title: event.target.value }, { label: t("inspector.action.editTitle") })}
                placeholder={t("common.title")}
                className="h-8 text-xs"
              />
            </>
          ) : null}
        </>
      ) : null}

      {node.type === "drawing" ? (
        node.sketch ? (
          <>
            <SectionTitle>{t("inspector.drawing.backgroundTitle")}</SectionTitle>
            <DrawingBackground node={node} sketch={node.sketch} />
          </>
        ) : null
      ) : node.type === "panel" ? null : (
        <>
          <SectionTitle>{t("inspector.section.color")}</SectionTitle>
          <ColorRow
            value={node.color}
            onChange={(color) => updateNode(node.id, { color }, { label: t("inspector.action.changeColor") })}
          />
        </>
      )}

      <NodeSpecificPanel node={node} onOpenBoard={openBoard} />

      {node.type === "image" || node.type === "video" || node.type === "file" ? (
        <>
          <SectionTitle>{t("inspector.attachment.title")}</SectionTitle>
          <div className="rounded-lg border border-border bg-card p-2.5 text-[11px]">
            <p className="truncate font-medium">{node.name ?? t("inspector.attachment.noFile")}</p>
            <p className="text-muted-foreground">
              {node.mime ?? "—"} · {formatBytes(node.size)}
            </p>
            <Button variant="subtle" size="xs" className="mt-2" onClick={() => fileRef.current?.click()}>
              {t("inspector.attachment.replaceFile")}
            </Button>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept={node.type === "image" ? "image/*" : node.type === "video" ? "video/*" : undefined}
              onChange={(event) => void replaceMedia(event.target.files?.[0])}
            />
          </div>
        </>
      ) : null}

      {node.type === "drawing" ? (
        <>
          <SectionTitle>{t("inspector.drawing.title")}</SectionTitle>
          <div className="flex flex-col gap-1.5">
            <Button
              variant="subtle"
              size="sm"
              className="justify-start"
              onClick={() => (node.sketch ? openSketch(node.id) : openDrawing(node.id))}
            >
              <PenTool className="h-3.5 w-3.5" /> {node.sketch ? t("inspector.drawing.editNative") : t("inspector.drawing.editExcalidraw")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="justify-start"
              onClick={() => (node.sketch ? openDrawing(node.id) : openSketch(node.id))}
            >
              <PenTool className="h-3.5 w-3.5" /> {node.sketch ? t("inspector.drawing.openExcalidraw") : t("inspector.drawing.openNative")}
            </Button>
            <div className="grid grid-cols-3 gap-1">
              <Button variant="outline" size="xs" onClick={() => void exportDrawing("png")}>
                PNG
              </Button>
              <Button variant="outline" size="xs" onClick={() => void exportDrawing("svg")}>
                SVG
              </Button>
              <Button variant="outline" size="xs" onClick={() => void exportDrawing("pdf")}>
                PDF
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground">
              {t("inspector.drawing.meta", {
                count: node.sketch?.elements.length ?? node.scene?.elements.length ?? 0,
                time: timeAgo(node.sketch?.updatedAt ?? node.scene?.updatedAt ?? node.updatedAt),
              })}
            </p>
          </div>
        </>
      ) : null}

      <SectionTitle>{t("inspector.position.title")}</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label="X"
          value={node.x}
          onCommit={(value) =>
            node.type === "panel"
              ? movePanelBy(value - node.x, 0)
              : updateNode(node.id, { x: value }, { label: t("inspector.action.position") })
          }
        />
        <NumberField
          label="Y"
          value={node.y}
          onCommit={(value) =>
            node.type === "panel"
              ? movePanelBy(0, value - node.y)
              : updateNode(node.id, { y: value }, { label: t("inspector.action.position") })
          }
        />
        <NumberField label={t("inspector.position.width")} value={node.w} min={80} onCommit={(value) => updateNode(node.id, { w: value }, { label: t("inspector.action.resize") })} />
        <NumberField label={t("inspector.position.height")} value={node.h} min={40} onCommit={(value) => updateNode(node.id, { h: value }, { label: t("inspector.action.resize") })} />
      </div>

      <SectionTitle>{t("inspector.section.tags")}</SectionTitle>
      <TagEditor node={node} />

      {node.type === "comment" ? <CommentControls node={node} /> : null}
    </div>
  );
}

function DrawingBackground({ node, sketch }: { node: CanvasNode; sketch: SketchDocument }) {
  const t = useT();
  const updateNode = useAppStore((state) => state.updateNode);
  return (
    <label className="flex items-center justify-between gap-2 text-[11px]">
      <span className="text-muted-foreground">{t("inspector.drawing.backgroundColor")}</span>
      <input
        type="color"
        value={sketch.background ?? "#ffffff"}
        onChange={(event) =>
          updateNode(
            node.id,
            { sketch: { ...sketch, background: event.target.value, updatedAt: Date.now() } },
            { label: t("inspector.drawing.backgroundColorAria") },
          )
        }
        aria-label={t("inspector.drawing.backgroundColorAria")}
        className="h-6 w-10 cursor-pointer rounded border border-border bg-transparent p-0"
      />
    </label>
  );
}

function NodeSpecificPanel({
  node,
  onOpenBoard,
}: {
  node: CanvasNode;
  onOpenBoard: (id: ID) => void;
}) {
  const t = useT();
  const updateNode = useAppStore((state) => state.updateNode);
  const toggleTask = useAppStore((state) => state.toggleTask);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(node.content ?? "");
      toast.success(t("inspector.code.copied"));
    } catch {
      toast.error(t("inspector.code.copyFailed"));
    }
  };

  switch (node.type) {
    case "code":
      return (
        <>
          <SectionTitle>{t("inspector.code.languageTitle")}</SectionTitle>
          <select
            value={node.language ?? AUTO_LANGUAGE}
            onChange={(event) =>
              updateNode(node.id, { language: event.target.value }, { label: t("inspector.code.language") })
            }
            className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
            aria-label={t("inspector.code.language")}
          >
            <option value={AUTO_LANGUAGE}>{t("inspector.code.autoOption")}</option>
            {CODE_LANGUAGES.map((language) => (
              <option key={language.id} value={language.id}>
                {languageLabel(language.id)}
              </option>
            ))}
          </select>

          <SectionTitle>{t("inspector.code.title")}</SectionTitle>
          <Textarea
            value={node.content ?? ""}
            onChange={(event) =>
              updateNode(node.id, { content: event.target.value }, { label: t("inspector.action.editCode") })
            }
            placeholder={t("inspector.code.placeholder")}
            spellCheck={false}
            className="min-h-[160px] font-mono text-[11px] leading-relaxed"
          />
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="text-[10px] leading-snug text-muted-foreground">
              {t("inspector.code.highlightBefore", { language: languageLabel(resolveLanguage(node)) })}
              <code>player.gd</code>
              {t("inspector.code.highlightAfter")}
            </p>
            <Button variant="outline" size="xs" className="shrink-0" onClick={() => void copyCode()}>
              <Copy className="h-3 w-3" /> {t("common.copy")}
            </Button>
          </div>
        </>
      );
    case "text":
      return (
        <>
          <SectionTitle>{t("inspector.text.title")}</SectionTitle>
          <Textarea
            value={node.content ?? ""}
            onChange={(event) =>
              updateNode(node.id, { content: event.target.value }, { label: t("inspector.action.editText") })
            }
            placeholder={t("inspector.text.placeholder")}
            style={{ fontSize: `${node.fontSize ?? 14}px` }}
            className="min-h-[96px] text-xs leading-relaxed"
          />
          <SectionTitle>{t("inspector.text.formatting")}</SectionTitle>
          <TextFormatBar node={node} variant="panel" />
          <p className="mt-1 text-[10px] text-muted-foreground">
            {t("inspector.text.hint")}
          </p>
        </>
      );
    case "task":
      return (
        <>
          <SectionTitle>{t("inspector.task.title")}</SectionTitle>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs">{t("inspector.task.done")}</span>
              <Switch checked={Boolean(node.done)} onCheckedChange={() => toggleTask(node.id)} />
            </div>
            <div>
              <Label className="text-[10px]">{t("inspector.task.priority")}</Label>
              <div className="mt-1 grid grid-cols-3 gap-1">
                {(["low", "medium", "high"] as Priority[]).map((priority) => (
                  <button
                    key={priority}
                    type="button"
                    onClick={() => updateNode(node.id, { priority }, { label: t("inspector.task.priority") })}
                    className={cn(
                      "rounded-md border px-1.5 py-1 text-[10.5px] font-medium transition-colors",
                      (node.priority ?? "medium") === priority
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-accent",
                    )}
                  >
                    {priorityLabel(priority)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-[10px]" htmlFor="due-date">
                {t("inspector.task.due")}
              </Label>
              <Input
                id="due-date"
                type="date"
                value={node.due ?? ""}
                onChange={(event) => updateNode(node.id, { due: event.target.value || undefined }, { label: t("inspector.task.due") })}
                className="mt-1 h-8 text-xs"
              />
            </div>
            {node.due ? (
              <p className="text-[10px] text-muted-foreground">
                {formatDate(new Date(`${node.due}T12:00:00`).getTime())}
              </p>
            ) : null}
          </div>
        </>
      );
    case "checklist":
      return (
        <>
          <SectionTitle>{t("inspector.checklist.title")}</SectionTitle>
          <div className="rounded-lg border border-border bg-card p-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span>
                {t("inspector.checklist.count", {
                  done: (node.items ?? []).filter((item) => item.done).length,
                  total: (node.items ?? []).length,
                })}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => useAppStore.getState().addChecklistItem(node.id, t("inspector.checklist.newItem"))}
                aria-label={t("inspector.checklist.addItem")}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{
                  width: `${((node.items ?? []).filter((item) => item.done).length / Math.max(1, (node.items ?? []).length)) * 100}%`,
                }}
              />
            </div>
          </div>
        </>
      );
    case "link":
      return (
        <>
          <SectionTitle>{t("inspector.link.title")}</SectionTitle>
          <div className="space-y-1.5">
            <Input
              value={node.url ?? ""}
              onChange={(event) => updateNode(node.id, { url: event.target.value }, { label: t("inspector.action.editLink") })}
              placeholder="https://…"
              className="h-8 text-xs"
            />
            <Input
              value={node.description ?? ""}
              onChange={(event) => updateNode(node.id, { description: event.target.value }, { label: t("inspector.action.editLink") })}
              placeholder={t("common.description")}
              className="h-8 text-xs"
            />
            <Button
              variant="outline"
              size="xs"
              className="w-full"
              onClick={() => void openExternal(node.url ?? "")}
            >
              <ExternalLink className="h-3 w-3" /> {t("inspector.link.openBrowser")}
            </Button>
          </div>
        </>
      );
    case "image":
    case "video":
      return (
        <>
          <SectionTitle>{t("inspector.media.title")}</SectionTitle>
          <div className="space-y-1.5">
            <Input
              value={node.caption ?? ""}
              onChange={(event) => updateNode(node.id, { caption: event.target.value }, { label: t("inspector.media.caption") })}
              placeholder={t("inspector.media.caption")}
              className="h-8 text-xs"
            />
            <div className="grid grid-cols-2 gap-1">
              {(["cover", "contain"] as const).map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => updateNode(node.id, { fit }, { label: t("inspector.action.mediaFit") })}
                  className={cn(
                    "rounded-md border px-1.5 py-1 text-[10.5px] capitalize transition-colors",
                    (node.fit ?? "cover") === fit
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {fit === "cover" ? t("inspector.media.fitCover") : t("inspector.media.fitContain")}
                </button>
              ))}
            </div>
          </div>
        </>
      );
    case "board":
      return (
        <>
          <SectionTitle>{t("inspector.boardChild.title")}</SectionTitle>
          <Button
            variant="subtle"
            size="sm"
            className="w-full justify-start"
            disabled={!node.childBoardId}
            onClick={() => node.childBoardId && onOpenBoard(node.childBoardId)}
          >
            <ExternalLink className="h-3.5 w-3.5" /> {t("inspector.boardChild.open")}
          </Button>
        </>
      );
    case "drawing":
      return null;
    case "column":
      return (
        <>
          <SectionTitle>{t("inspector.column.title")}</SectionTitle>
          <div className="flex items-center justify-between">
            <span className="text-xs">{t("inspector.column.collapsed")}</span>
            <Switch
              checked={Boolean(node.collapsed)}
              onCheckedChange={(collapsed) => updateNode(node.id, { collapsed }, { label: t("inspector.action.collapseColumn") })}
            />
          </div>
        </>
      );
    case "palette":
      return <PaletteControls node={node} />;
    case "table":
      return <TableControls node={node} />;
    case "panel":
      return (
        <>
          <SectionTitle>{t("inspector.panel.title")}</SectionTitle>
          <label className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-muted-foreground">{t("inspector.panel.backgroundColor")}</span>
            <input
              type="color"
              value={sanitizeHexColor(node.backgroundColor) ?? DEFAULT_PANEL_COLOR}
              onChange={(event) =>
                updateNode(node.id, { backgroundColor: event.target.value }, { label: t("inspector.action.panelColor") })
              }
              aria-label={t("inspector.panel.backgroundColorAria")}
              className="h-6 w-10 cursor-pointer rounded border border-border bg-transparent p-0"
            />
          </label>
          <p className="mt-2 text-[10px] leading-snug text-muted-foreground">
            {t("inspector.panel.hint")}
          </p>
        </>
      );
    default:
      return null;
  }
}

function CommentControls({ node }: { node: CanvasNode }) {
  const t = useT();
  const toggleResolved = useAppStore((state) => state.toggleCommentResolved);
  const addReply = useAppStore((state) => state.addCommentReply);
  const [reply, setReply] = useState("");

  return (
    <>
      <SectionTitle>{t("inspector.comment.title")}</SectionTitle>
      <div className="flex items-center justify-between">
        <span className="text-xs">{t("inspector.comment.resolved")}</span>
        <Switch checked={Boolean(node.resolved)} onCheckedChange={() => toggleResolved(node.id)} />
      </div>
      <div className="mt-2 space-y-1.5">
        {(node.replies ?? []).map((item) => (
          <div key={item.id} className="rounded-md bg-muted px-2 py-1.5 text-[11px]">
            <p className="font-semibold">{item.author}</p>
            <p className="mt-0.5 whitespace-pre-wrap text-muted-foreground">{item.content}</p>
          </div>
        ))}
        <div className="flex gap-1">
          <Input
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder={t("inspector.comment.replyPlaceholder")}
            className="h-8 text-xs"
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              addReply(node.id, reply);
              setReply("");
            }}
          />
          <Button
            size="sm"
            className="shrink-0"
            disabled={!reply.trim()}
            onClick={() => {
              addReply(node.id, reply);
              setReply("");
            }}
          >
            {t("inspector.comment.send")}
          </Button>
        </div>
      </div>
    </>
  );
}

function ColorRow({ value, onChange }: { value: NodeColor; onChange: (color: NodeColor) => void }) {
  const t = useT();
  return (
    <div className="flex flex-wrap gap-1.5">
      {COLOR_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          title={t(option.labelKey)}
          onClick={() => onChange(option.value)}
          className={cn(
            "grid h-6 w-6 place-items-center rounded-full border transition-transform hover:scale-105",
            value === option.value ? "border-primary ring-2 ring-primary/40" : "border-border",
          )}
          style={{ backgroundColor: option.hex }}
          aria-label={t(option.labelKey)}
        >
          {value === option.value ? <span className="h-1.5 w-1.5 rounded-full bg-foreground/70" /> : null}
        </button>
      ))}
    </div>
  );
}

function NumberField({
  label,
  value,
  onCommit,
  min,
}: {
  label: string;
  value: number;
  onCommit: (value: number) => void;
  min?: number;
}) {
  const [draft, setDraft] = useState(String(Math.round(value)));

  useEffect(() => {
    setDraft(String(Math.round(value)));
  }, [value]);

  const commit = () => {
    const parsed = Number(draft);
    if (!Number.isFinite(parsed)) {
      setDraft(String(Math.round(value)));
      return;
    }
    onCommit(Math.max(min ?? -100000, Math.round(parsed)));
  };

  return (
    <label className="flex items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1 text-[10px] text-muted-foreground">
      <span className="shrink-0">{label}</span>
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        className="min-w-0 flex-1 bg-transparent text-right text-[11px] font-medium tabular-nums text-foreground outline-none"
        inputMode="numeric"
      />
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="min-w-0 rounded-lg bg-muted/60 px-2 py-1.5 text-center">
      <p className="truncate text-[13px] font-semibold tabular-nums">{value}</p>
      <p className="truncate text-[9px] uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}

function IconAction({
  label,
  onClick,
  destructive,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  destructive?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn("text-muted-foreground", destructive && "hover:bg-destructive/10 hover:text-destructive")}
    >
      {children}
    </Button>
  );
}

function MultiSelectionPanel({ nodes }: { nodes: CanvasNode[] }) {
  const t = useT();
  const updateNodes = useAppStore((state) => state.updateNodes);
  const removeNodes = useAppStore((state) => state.removeNodes);
  const bringToFront = useAppStore((state) => state.bringToFront);
  const sendToBack = useAppStore((state) => state.sendToBack);
  const ids = useMemo(() => nodes.map((node) => node.id), [nodes]);

  const applyAlign = (mode: "left" | "center" | "right" | "top" | "middle" | "bottom" | "distribute-x" | "distribute-y") => {
    const state = useAppStore.getState();
    const board = activeBoard(state);
    if (!board) return;
    const selected = state.selection
      .map((id) => board.nodes[id])
      .filter((node): node is CanvasNode => Boolean(node));
    if (selected.length < 2) return;
    const patches: Record<ID, Partial<CanvasNode>> = {};
    const minX = Math.min(...selected.map((node) => node.x));
    const maxX = Math.max(...selected.map((node) => node.x + node.w));
    const minY = Math.min(...selected.map((node) => node.y));
    const maxY = Math.max(...selected.map((node) => node.y + node.h));

    if (mode === "left") selected.forEach((node) => (patches[node.id] = { x: minX }));
    if (mode === "right") selected.forEach((node) => (patches[node.id] = { x: maxX - node.w }));
    if (mode === "center") {
      const center = (minX + maxX) / 2;
      selected.forEach((node) => (patches[node.id] = { x: Math.round(center - node.w / 2) }));
    }
    if (mode === "top") selected.forEach((node) => (patches[node.id] = { y: minY }));
    if (mode === "bottom") selected.forEach((node) => (patches[node.id] = { y: maxY - node.h }));
    if (mode === "middle") {
      const center = (minY + maxY) / 2;
      selected.forEach((node) => (patches[node.id] = { y: Math.round(center - node.h / 2) }));
    }
    if (mode === "distribute-x" && selected.length > 2) {
      const sorted = [...selected].sort((a, b) => a.x - b.x);
      const gap = (maxX - minX - sorted.reduce((sum, node) => sum + node.w, 0)) / (sorted.length - 1);
      let cursor = minX;
      sorted.forEach((node) => {
        patches[node.id] = { x: Math.round(cursor) };
        cursor += node.w + gap;
      });
    }
    if (mode === "distribute-y" && selected.length > 2) {
      const sorted = [...selected].sort((a, b) => a.y - b.y);
      const gap = (maxY - minY - sorted.reduce((sum, node) => sum + node.h, 0)) / (sorted.length - 1);
      let cursor = minY;
      sorted.forEach((node) => {
        patches[node.id] = { y: Math.round(cursor) };
        cursor += node.h + gap;
      });
    }

    state.commit(t("inspector.action.alignElements"), (draft) => {
      for (const [id, patch] of Object.entries(patches)) {
        const target = draft.boards[board.id]?.nodes[id];
        if (target) {
          Object.assign(target, patch, { updatedAt: Date.now() });
        }
      }
    });
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
          <Copy className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold">
            {t("inspector.multi.elementCount", { count: nodes.length })}
          </p>
          <p className="text-[10.5px] text-muted-foreground">{t("inspector.multi.subtitle")}</p>
        </div>
      </div>

      <SectionTitle>{t("inspector.section.color")}</SectionTitle>
      <ColorRow value={nodes[0]?.color ?? "none"} onChange={(color) => updateNodes(ids, { color }, { label: t("inspector.action.changeColor") })} />

      <SectionTitle>{t("inspector.multi.alignTitle")}</SectionTitle>
      <div className="grid grid-cols-4 gap-1">
        <IconAction label={t("inspector.multi.alignLeft")} onClick={() => applyAlign("left")}>
          <AlignLeft />
        </IconAction>
        <IconAction label={t("inspector.multi.alignCenterH")} onClick={() => applyAlign("center")}>
          <AlignCenter />
        </IconAction>
        <IconAction label={t("inspector.multi.alignRight")} onClick={() => applyAlign("right")}>
          <AlignRight />
        </IconAction>
        <IconAction label={t("inspector.multi.distributeH")} onClick={() => applyAlign("distribute-x")}>
          <AlignHorizontalDistributeCenter />
        </IconAction>
        <IconAction label={t("inspector.multi.alignTop")} onClick={() => applyAlign("top")}>
          <AlignLeft className="rotate-90" />
        </IconAction>
        <IconAction label={t("inspector.multi.alignCenterV")} onClick={() => applyAlign("middle")}>
          <AlignCenter className="rotate-90" />
        </IconAction>
        <IconAction label={t("inspector.multi.alignBottom")} onClick={() => applyAlign("bottom")}>
          <AlignRight className="rotate-90" />
        </IconAction>
        <IconAction label={t("inspector.multi.distributeV")} onClick={() => applyAlign("distribute-y")}>
          <AlignVerticalDistributeCenter />
        </IconAction>
      </div>

      <SectionTitle>{t("inspector.multi.autoLayoutTitle")}</SectionTitle>
      <div className="flex flex-col gap-1.5">
        <Button
          variant="outline"
          size="sm"
          className="justify-start"
          onClick={() => applyAutoLayout("tree")}
        >
          <ListTree className="h-3.5 w-3.5" /> {t("inspector.multi.organizeTree")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="justify-start"
          onClick={() => applyAutoLayout("mindmap")}
        >
          <Brain className="h-3.5 w-3.5" /> {t("inspector.multi.organizeMindmap")}
        </Button>
      </div>
      <p className="mt-1.5 text-[10px] leading-snug text-muted-foreground">
        {t("inspector.multi.autoLayoutHint")}
      </p>

      <SectionTitle>{t("inspector.section.actions")}</SectionTitle>
      <div className="flex flex-col gap-1.5">
        <Button variant="outline" size="sm" className="justify-start" onClick={() => duplicateSelection(ids)}>
          <Copy className="h-3.5 w-3.5" /> {t("inspector.multi.duplicateSelection")}
        </Button>
        <Button variant="outline" size="sm" className="justify-start" onClick={() => bringToFront(ids)}>
          <ArrowUpToLine className="h-3.5 w-3.5" /> {t("inspector.action.bringToFront")}
        </Button>
        <Button variant="outline" size="sm" className="justify-start" onClick={() => sendToBack(ids)}>
          <ArrowDownToLine className="h-3.5 w-3.5" /> {t("inspector.action.sendToBack")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => removeNodes(ids)}
        >
          <Trash2 className="h-3.5 w-3.5" /> {t("inspector.multi.deleteSelection")}
        </Button>
      </div>
    </div>
  );
}

function ConnectorPanel({ connector }: { connector: Connector }) {
  const t = useT();
  const updateConnector = useAppStore((state) => state.updateConnector);
  const removeConnector = useAppStore((state) => state.removeConnector);

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
          <Link2 className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold">{t("inspector.connector.title")}</p>
          <p className="text-[10.5px] text-muted-foreground">
            {connector.from.nodeId ? t("inspector.connector.originLinked") : t("inspector.connector.originFree")} →{" "}
            {connector.to.nodeId ? t("inspector.connector.targetLinked") : t("inspector.connector.targetFree")}
          </p>
        </div>
      </div>

      <SectionTitle>{t("inspector.connector.labelTitle")}</SectionTitle>
      <Input
        value={connector.label ?? ""}
        onChange={(event) => updateConnector(connector.id, { label: event.target.value || undefined })}
        placeholder={t("inspector.connector.labelPlaceholder")}
        className="h-8 text-xs"
      />

      <SectionTitle>{t("inspector.connector.shapeTitle")}</SectionTitle>
      <div className="grid grid-cols-3 gap-1">
        {(["curve", "straight", "elbow"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => updateConnector(connector.id, { kind })}
            className={cn(
              "rounded-md border px-1.5 py-1 text-[10.5px] transition-colors",
              connector.kind === kind
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-accent",
            )}
          >
            {kind === "curve"
              ? t("inspector.connector.shapeCurve")
              : kind === "straight"
                ? t("inspector.connector.shapeStraight")
                : t("inspector.connector.shapeElbow")}
          </button>
        ))}
      </div>

      <SectionTitle>{t("inspector.section.color")}</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(CONNECTOR_COLORS) as NodeColor[]).map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => updateConnector(connector.id, { color })}
            className={cn(
              "h-6 w-6 rounded-full border",
              connector.color === color ? "border-primary ring-2 ring-primary/40" : "border-border",
            )}
            style={{ backgroundColor: CONNECTOR_COLORS[color] }}
            aria-label={t("inspector.connector.colorAria", { color: colorLabel(color) })}
          />
        ))}
      </div>

      <SectionTitle>{t("inspector.connector.styleTitle")}</SectionTitle>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs">{t("inspector.connector.dashed")}</span>
          <Switch checked={Boolean(connector.dashed)} onCheckedChange={(dashed) => updateConnector(connector.id, { dashed })} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs">{t("inspector.connector.arrowStart")}</span>
          <Switch
            checked={Boolean(connector.arrowStart)}
            onCheckedChange={(arrowStart) => updateConnector(connector.id, { arrowStart })}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs">{t("inspector.connector.arrowEnd")}</span>
          <Switch
            checked={connector.arrowEnd !== false}
            onCheckedChange={(arrowEnd) => updateConnector(connector.id, { arrowEnd })}
          />
        </div>
      </div>

      <Separator className="my-4" />
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => removeConnector(connector.id)}
      >
        <Trash2 className="h-3.5 w-3.5" /> {t("inspector.connector.delete")}
      </Button>
    </div>
  );
}

function MultiConnectorPanel({ connectors }: { connectors: Connector[] }) {
  const t = useT();
  const updateConnectors = useAppStore((state) => state.updateConnectors);
  const removeConnectors = useAppStore((state) => state.removeConnectors);
  const ids = useMemo(() => connectors.map((connector) => connector.id), [connectors]);
  const kinds: Connector["kind"][] = ["curve", "straight", "elbow"];
  const kindLabel = (kind: Connector["kind"]) =>
    kind === "curve"
      ? t("inspector.connector.shapeCurve")
      : kind === "straight"
        ? t("inspector.connector.shapeStraight")
        : t("inspector.connector.shapeElbow");
  const allKind = (kind: Connector["kind"]) =>
    connectors.every((connector) => connector.kind === kind);
  const allDashed = connectors.every((connector) => Boolean(connector.dashed));
  const allArrowStart = connectors.every((connector) => Boolean(connector.arrowStart));
  const allArrowEnd = connectors.every((connector) => connector.arrowEnd !== false);

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
          <Link2 className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold">
            {t("inspector.connectors.title", { count: connectors.length })}
          </p>
          <p className="text-[10.5px] text-muted-foreground">{t("inspector.connectors.subtitle")}</p>
        </div>
      </div>

      <SectionTitle>{t("inspector.connector.shapeTitle")}</SectionTitle>
      <div className="grid grid-cols-3 gap-1">
        {kinds.map((kind) => {
          const active = allKind(kind);
          return (
            <button
              key={kind}
              type="button"
              aria-pressed={active}
              onClick={() => updateConnectors(ids, { kind })}
              className={cn(
                "rounded-md border px-1.5 py-1 text-[10.5px] transition-colors",
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {kindLabel(kind)}
            </button>
          );
        })}
      </div>

      <SectionTitle>{t("inspector.section.color")}</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(CONNECTOR_COLORS) as NodeColor[]).map((color) => {
          const active = connectors.every((connector) => connector.color === color);
          return (
            <button
              key={color}
              type="button"
              aria-pressed={active}
              onClick={() => updateConnectors(ids, { color })}
              className={cn(
                "h-6 w-6 rounded-full border",
                active ? "border-primary ring-2 ring-primary/40" : "border-border",
              )}
              style={{ backgroundColor: CONNECTOR_COLORS[color] }}
              aria-label={t("inspector.connector.colorAria", { color: colorLabel(color) })}
            />
          );
        })}
      </div>

      <SectionTitle>{t("inspector.connector.styleTitle")}</SectionTitle>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs">{t("inspector.connector.dashed")}</span>
          <Switch
            checked={allDashed}
            onCheckedChange={(dashed) => updateConnectors(ids, { dashed })}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs">{t("inspector.connector.arrowStart")}</span>
          <Switch
            checked={allArrowStart}
            onCheckedChange={(arrowStart) => updateConnectors(ids, { arrowStart })}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs">{t("inspector.connector.arrowEnd")}</span>
          <Switch
            checked={allArrowEnd}
            onCheckedChange={(arrowEnd) => updateConnectors(ids, { arrowEnd })}
          />
        </div>
      </div>

      <Separator className="my-4" />
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => removeConnectors(ids)}
      >
        <Trash2 className="h-3.5 w-3.5" /> {t("inspector.connectors.delete")}
      </Button>
    </div>
  );
}

function ReferencesPanel({ node }: { node: CanvasNode | null }) {
  const t = useT();
  const board = useActiveBoard();
  const boards = useAppStore((state) => state.boards);
  const addReference = useAppStore((state) => state.addReference);
  const removeReference = useAppStore((state) => state.removeReference);
  const openBoard = useAppStore((state) => state.openBoard);
  const targetRef = node ? refForNode(node.id) : board ? refForBoard(board.id) : null;
  const backlinks = useBacklinks(targetRef);
  const references = node?.references ?? [];

  const resolveRef = (ref: EntityRef): { title: string; boardId: ID | null; exists: boolean } => {
    const parsed = parseRef(ref);
    if (!parsed) return { title: ref, boardId: null, exists: false };
    if (parsed.kind === "board") {
      const target = boards[parsed.id];
      return { title: target?.title ?? t("inspector.refs.boardRemoved"), boardId: target?.id ?? null, exists: Boolean(target) };
    }
    const located = locateNode({ boards }, parsed.id);
    return {
      title: located ? nodeDisplayTitle(located.node) : t("inspector.refs.nodeRemoved"),
      boardId: located?.board.id ?? null,
      exists: Boolean(located),
    };
  };

  if (!node && !board) return <p className="text-xs text-muted-foreground">{t("inspector.refs.selectNode")}</p>;

  return (
    <div>
      <p className="text-[11px] font-medium">
        {node ? t("inspector.refs.elementRefs") : t("inspector.refs.boardRefs")}
      </p>
      <p className="mt-0.5 text-[10px] text-muted-foreground">
        {t("inspector.refs.description")}
      </p>

      {node ? (
        <>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {references.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">{t("inspector.refs.empty")}</p>
            ) : (
              references.map((ref) => {
                const resolved = resolveRef(ref);
                return (
                  <span
                    key={ref}
                    className="flex max-w-full items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10.5px]"
                  >
                    <button
                      type="button"
                      className="truncate hover:underline"
                      onClick={() => resolved.boardId && openBoard(resolved.boardId)}
                    >
                      {resolved.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeReference(node.id, ref)}
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={t("inspector.refs.removeAria")}
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </span>
                );
              })
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="mt-2 w-full justify-start">
                <Plus className="h-3.5 w-3.5" /> {t("inspector.refs.add")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-[320px] w-[260px] overflow-auto">
              <DropdownMenuLabel>{t("inspector.refs.boardsMenu")}</DropdownMenuLabel>
              {Object.values(boards)
                .filter((candidate) => candidate.id !== node.boardId)
                .slice(0, 30)
                .map((candidate) => (
                  <DropdownMenuItem
                    key={candidate.id}
                    onClick={() => addReference(node.id, refForBoard(candidate.id))}
                  >
                    <NodeTypeIcon type="board" /> {candidate.title}
                  </DropdownMenuItem>
                ))}
              {board ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>{t("inspector.refs.nodesMenu")}</DropdownMenuLabel>
                  {Object.values(board.nodes)
                    .filter((candidate) => candidate.id !== node.id)
                    .slice(0, 40)
                    .map((candidate) => (
                      <DropdownMenuItem
                        key={candidate.id}
                        onClick={() => addReference(node.id, refForNode(candidate.id))}
                      >
                        <NodeTypeIcon type={candidate.type} /> {nodeDisplayTitle(candidate)}
                      </DropdownMenuItem>
                    ))}
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      ) : null}

      <SectionTitle>{t("inspector.refs.backlinks")}</SectionTitle>
      {backlinks.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">{t("inspector.refs.noBacklinks")}</p>
      ) : (
        <div className="space-y-1">
          {backlinks.map((source) => (
            <button
              key={`${source.board.id}:${source.node.id}`}
              type="button"
              onClick={() => {
                openBoard(source.board.id);
                useAppStore.getState().select([source.node.id]);
              }}
              className="flex w-full items-center gap-2 rounded-md border border-border bg-card px-2 py-1.5 text-left text-[11px] hover:bg-accent"
            >
              <NodeTypeIcon type={source.node.type} className="shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{nodeDisplayTitle(source.node)}</span>
              <span className="max-w-[90px] truncate text-[9.5px] text-muted-foreground">{source.board.title}</span>
            </button>
          ))}
        </div>
      )}

      {node ? (
        <>
          <SectionTitle>{t("inspector.refs.summaryTitle")}</SectionTitle>
          <p className="rounded-lg bg-muted/60 p-2 text-[10.5px] leading-relaxed text-muted-foreground">
            {nodeTexts(node).join(" ").slice(0, 240) || t("inspector.refs.noContent")}
          </p>
        </>
      ) : null}
    </div>
  );
}

function CommentsPanel() {
  const t = useT();
  const board = useActiveBoard();
  const addReply = useAppStore((state) => state.addCommentReply);
  const toggleResolved = useAppStore((state) => state.toggleCommentResolved);
  const [drafts, setDrafts] = useState<Record<ID, string>>({});

  const comments = useMemo(
    () =>
      Object.values(board?.nodes ?? {})
        .filter((node) => node.type === "comment")
        .sort((a, b) => Number(a.resolved) - Number(b.resolved) || b.updatedAt - a.updatedAt),
    [board?.nodes],
  );

  if (!board) return <p className="text-xs text-muted-foreground">{t("inspector.comments.noBoard")}</p>;

  return (
    <div>
      <p className="text-[11px] font-medium">{t("inspector.comments.title")}</p>
      <p className="mt-0.5 text-[10px] text-muted-foreground">
        {t("inspector.comments.count", {
          open: comments.filter((comment) => !comment.resolved).length,
          total: comments.length,
        })}
      </p>

      <Button
        variant="outline"
        size="sm"
        className="mt-2 w-full justify-start"
        onClick={() => {
          const state = useAppStore.getState();
          const vp = state.viewports[board.id] ?? { x: 120, y: 100, zoom: 1 };
          const world = {
            x: (state.canvasSize.width / 2 - vp.x) / vp.zoom,
            y: (state.canvasSize.height / 2 - vp.y) / vp.zoom,
          };
          state.addNode("comment", { x: Math.round(world.x - 130), y: Math.round(world.y - 80) });
        }}
      >
        <MessageCircle className="h-3.5 w-3.5" /> {t("inspector.comments.new")}
      </Button>

      <div className="mt-3 space-y-2">
        {comments.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">{t("inspector.comments.empty")}</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className={cn("rounded-lg border border-border bg-card p-2", comment.resolved && "opacity-70")}>
              <div className="flex items-center gap-1.5">
                <span className="text-[10.5px] font-semibold">{comment.author ?? t("inspector.comments.you")}</span>
                <span className="text-[9.5px] text-muted-foreground">{timeAgo(comment.updatedAt)}</span>
                {comment.resolved ? <Badge variant="success" className="ml-auto">{t("inspector.comment.resolved")}</Badge> : null}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-[11px] leading-relaxed">{comment.content}</p>
              {(comment.replies ?? []).map((reply) => (
                <div key={reply.id} className="mt-1 rounded bg-muted px-2 py-1 text-[10.5px]">
                  <span className="font-semibold">{reply.author}</span>: {reply.content}
                </div>
              ))}
              <div className="mt-1.5 flex items-center gap-1">
                <Input
                  value={drafts[comment.id] ?? ""}
                  onChange={(event) => setDrafts((current) => ({ ...current, [comment.id]: event.target.value }))}
                  placeholder={t("inspector.comment.replyPlaceholder")}
                  className="h-7 text-[11px]"
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    addReply(comment.id, drafts[comment.id] ?? "");
                    setDrafts((current) => ({ ...current, [comment.id]: "" }));
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={comment.resolved ? t("inspector.comment.reopen") : t("inspector.comment.resolve")}
                  onClick={() => toggleResolved(comment.id)}
                >
                  {comment.resolved ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
