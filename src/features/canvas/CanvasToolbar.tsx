import { useState } from "react";
import {
  CheckSquare,
  Code2,
  Columns3,
  Copy,
  Hand,
  ImagePlus,
  LayoutDashboard,
  Link2,
  ListChecks,
  MessageCircle,
  MousePointer2,
  MoveUpRight,
  Palette,
  PanelsTopLeft,
  PenTool,
  Redo2,
  Square,
  StickyNote,
  Table2,
  Type,
  Undo2,
} from "lucide-react";
import { useAppStore } from "@/core/store";
import { useActiveBoard } from "@/core/store/selectors";
import { useCanRedo, useCanUndo } from "@/core/store/selectors";
import { cn } from "@/lib/utils";
import type { MessageKey } from "@/lib/i18n";
import { normalizeUrl } from "@/lib/platform";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DEFAULT_PANEL_COLOR, PANEL_COLORS } from "@/core/domain/constants";
import type { ToolId } from "@/core/domain/types";
import { useT } from "@/features/i18n/useT";
import { duplicateSelection } from "./duplicateSelection";
import { viewportCenter } from "./viewportActions";

const TOOLS: { id: ToolId; labelKey: MessageKey; shortcut?: string; icon: typeof StickyNote }[] = [
  { id: "select", labelKey: "canvas.tool.select", shortcut: "V", icon: MousePointer2 },
  { id: "pan", labelKey: "canvas.tool.pan", shortcut: "H", icon: Hand },
  { id: "note", labelKey: "domain.node.note", shortcut: "N", icon: StickyNote },
  { id: "text", labelKey: "domain.node.text", shortcut: "⇧T", icon: Type },
  { id: "code", labelKey: "domain.node.code", shortcut: "⇧C", icon: Code2 },
  { id: "card", labelKey: "domain.node.card", shortcut: "C", icon: Square },
  { id: "task", labelKey: "domain.node.task", shortcut: "T", icon: CheckSquare },
  { id: "checklist", labelKey: "domain.node.checklist", shortcut: "L", icon: ListChecks },
  { id: "column", labelKey: "domain.node.column", shortcut: "⇧K", icon: Columns3 },
  { id: "drawing", labelKey: "domain.node.drawing", shortcut: "D", icon: PenTool },
  { id: "comment", labelKey: "domain.node.comment", shortcut: "M", icon: MessageCircle },
  { id: "palette", labelKey: "domain.node.palette", shortcut: "P", icon: Palette },
  { id: "table", labelKey: "domain.node.table", shortcut: "B", icon: Table2 },
  { id: "connector", labelKey: "canvas.tool.connector", shortcut: "R", icon: MoveUpRight },
];

export function CanvasToolbar() {
  const t = useT();
  const activeTool = useAppStore((state) => state.activeTool);
  const setTool = useAppStore((state) => state.setTool);
  const selection = useAppStore((state) => state.selection);
  const board = useActiveBoard();
  const undo = useAppStore((state) => state.undo);
  const redo = useAppStore((state) => state.redo);
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const addBoardNode = useAppStore((state) => state.addBoardNode);
  const addNode = useAppStore((state) => state.addNode);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelColor, setPanelColor] = useState(DEFAULT_PANEL_COLOR);

  const createNestedBoard = () => {
    if (!board) return;
    const center = viewportCenter();
    addBoardNode(board.id, { x: Math.round(center.x - 150), y: Math.round(center.y - 100) });
  };

  const openMediaPicker = () => {
    document.getElementById("canvas-file-input")?.click();
  };

  const submitLink = () => {
    if (!board) return;
    const center = viewportCenter();
    const url = normalizeUrl(linkUrl);
    addNode("link", { x: Math.round(center.x - 150), y: Math.round(center.y - 70) }, {
      title: linkTitle.trim() || url,
      url,
    });
    setLinkOpen(false);
    setLinkTitle("");
    setLinkUrl("");
  };

  const createPanel = () => {
    if (!board) return;
    const center = viewportCenter();
    addNode(
      "panel",
      { x: Math.round(center.x - 180), y: Math.round(center.y - 210) },
      {
        title: t("domain.node.panel"),
        w: 360,
        h: 420,
        fields: { backgroundColor: panelColor, z: 0 },
      },
    );
    setPanelOpen(false);
    setPanelColor(DEFAULT_PANEL_COLOR);
  };

  return (
    <>
      <div
        data-canvas-ui
        className="absolute bottom-4 left-1/2 z-20 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-none border border-border bg-popover/95 p-1 backdrop-blur shadow-floating scrollbar-thin"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-0.5">
          <ToolbarAction label={t("hotkeys.undo")} shortcut="Ctrl+Z" onClick={undo} disabled={!canUndo}>
            <Undo2 className="h-4 w-4" />
          </ToolbarAction>
          <ToolbarAction label={t("hotkeys.redo")} shortcut="Ctrl+Shift+Z" onClick={redo} disabled={!canRedo}>
            <Redo2 className="h-4 w-4" />
          </ToolbarAction>
          <ToolbarAction
            label={t("hotkeys.duplicate")}
            shortcut="Ctrl+D"
            onClick={() => duplicateSelection(selection)}
            disabled={selection.length === 0}
          >
            <Copy className="h-4 w-4" />
          </ToolbarAction>
        </div>
        <span className="mx-0.5 h-6 w-px shrink-0 bg-border" />
        <div className="flex items-center gap-0.5">
          {TOOLS.map((tool) => (
            <ToolbarAction
              key={tool.id}
              label={t(tool.labelKey)}
              shortcut={tool.shortcut}
              active={activeTool === tool.id}
              onClick={() => setTool(tool.id)}
            >
              <tool.icon className="h-4 w-4" />
            </ToolbarAction>
          ))}
        </div>
        <span className="mx-0.5 h-6 w-px shrink-0 bg-border" />
        <div className="flex items-center gap-0.5">
          <ToolbarAction label={t("canvas.toolbar.colorPanel")} onClick={() => setPanelOpen(true)}>
            <PanelsTopLeft className="h-4 w-4" />
          </ToolbarAction>
          <ToolbarAction label={t("canvas.toolbar.nestedBoard")} onClick={createNestedBoard}>
            <LayoutDashboard className="h-4 w-4" />
          </ToolbarAction>
          <ToolbarAction label={t("canvas.toolbar.media")} onClick={openMediaPicker}>
            <ImagePlus className="h-4 w-4" />
          </ToolbarAction>
          <ToolbarAction label={t("domain.node.link")} onClick={() => setLinkOpen(true)}>
            <Link2 className="h-4 w-4" />
          </ToolbarAction>
        </div>
      </div>

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("canvas.link.title")}</DialogTitle>
            <DialogDescription>{t("canvas.link.description")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="link-title">
                {t("common.title")}
              </label>
              <Input
                id="link-title"
                value={linkTitle}
                onChange={(event) => setLinkTitle(event.target.value)}
                placeholder={t("canvas.link.namePlaceholder")}
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="link-url">
                {t("canvas.link.address")}
              </label>
              <Input
                id="link-url"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder="https://…"
                onKeyDown={(event) => {
                  if (event.key === "Enter") submitLink();
                }}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("canvas.link.note")}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setLinkOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={submitLink} disabled={!linkUrl.trim()}>
              {t("common.add")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={panelOpen}
        onOpenChange={(open) => {
          setPanelOpen(open);
          if (open) {
            setPanelColor(DEFAULT_PANEL_COLOR);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("canvas.panel.title")}</DialogTitle>
            <DialogDescription>{t("canvas.panel.description")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                {t("canvas.panel.background")}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {PANEL_COLORS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-label={t("canvas.panel.colorAria", { color: t(option.labelKey) })}
                    aria-pressed={panelColor === option.value}
                    title={t(option.labelKey)}
                    onClick={() => setPanelColor(option.value)}
                    className={cn(
                      "h-8 w-8 rounded-full border-2 shadow-sm transition-transform hover:scale-105",
                      panelColor === option.value
                        ? "border-foreground ring-2 ring-ring/30"
                        : "border-transparent",
                    )}
                    style={{ backgroundColor: option.value }}
                  />
                ))}
              </div>
              <label className="flex items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground">
                <span>{t("canvas.panel.customColor")}</span>
                <input
                  type="color"
                  value={panelColor}
                  onChange={(event) => setPanelColor(event.target.value)}
                  aria-label={t("canvas.panel.customColorAria")}
                  className="h-6 w-10 cursor-pointer rounded border border-border bg-transparent p-0"
                />
              </label>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {t("canvas.panel.note")}
            </p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPanelOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={createPanel} disabled={!board}>
              {t("canvas.panel.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ToolbarAction({
  label,
  shortcut,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={active ? "default" : "ghost"}
          size="icon-sm"
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "h-8 w-8 shrink-0 rounded-lg",
            active ? "shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {label}
        {shortcut ? <span className="ml-1.5 opacity-60">{shortcut}</span> : null}
      </TooltipContent>
    </Tooltip>
  );
}
