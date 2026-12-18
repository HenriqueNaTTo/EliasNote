import { useEffect, useMemo, useState } from "react";
import {
  Database,
  Download,
  HardDrive,
  Keyboard,
  Loader2,
  Palette,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/core/store";
import { useActiveBoard } from "@/core/store/selectors";
import { openDialogs } from "@/features/shell/dialogActions";
import { persistenceService } from "@/core/persistence/persistenceService";
import { boardToMarkdown, serializeWorkspace } from "@/core/export/exporter";
import { downloadText } from "@/core/media/attachments";
import { suggestedFilename } from "@/features/export/boardExport";
import {
  SHORTCUTS,
  SHORTCUT_GROUP_KEYS,
  comboFromEvent,
  findShortcutConflicts,
  formatCombo,
  type ShortcutGroup,
} from "@/lib/hotkeys";
import { cn, formatBytes } from "@/lib/utils";
import { checkForUpdates, getUpdateState, installUpdate, resolveAppVersion, useUpdate } from "@/features/update/updateService";
import { useT } from "@/features/i18n/useT";
import { LOCALES, type MessageKey } from "@/lib/i18n";
import type { AccentColor, AppSettings, CanvasTexture, ThemeMode } from "@/core/domain/types";
import { AppMark } from "@/components/brand/AppMark";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

type Section = "geral" | "aparencia" | "canvas" | "atalhos" | "dados" | "sobre";

const SECTIONS: { id: Section; labelKey: MessageKey; icon: typeof SlidersHorizontal }[] = [
  { id: "geral", labelKey: "settings.section.general", icon: SlidersHorizontal },
  { id: "aparencia", labelKey: "settings.section.appearance", icon: Palette },
  { id: "canvas", labelKey: "settings.section.canvas", icon: Wand2 },
  { id: "atalhos", labelKey: "settings.section.shortcuts", icon: Keyboard },
  { id: "dados", labelKey: "settings.section.data", icon: Database },
  { id: "sobre", labelKey: "settings.section.about", icon: ShieldCheck },
];

const ACCENTS: { id: AccentColor; labelKey: MessageKey; color: string }[] = [
  { id: "violet", labelKey: "settings.accent.violet", color: "#7c5cff" },
  { id: "blue", labelKey: "settings.accent.blue", color: "#2f7fe0" },
  { id: "emerald", labelKey: "settings.accent.emerald", color: "#159a6a" },
  { id: "rose", labelKey: "settings.accent.rose", color: "#e0436e" },
  { id: "amber", labelKey: "settings.accent.amber", color: "#d98a0b" },
  { id: "slate", labelKey: "settings.accent.slate", color: "#5b6472" },
];

export function SettingsDialog() {
  const t = useT();
  const open = useAppStore((state) => state.dialog === "settings");
  const close = useAppStore((state) => state.closeDialog);
  const section = useAppStore((state) => state.settingsSection);
  const setSection = useAppStore((state) => state.setSettingsSection);
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const boards = useAppStore((state) => state.boards);
  const workspaces = useAppStore((state) => state.workspaces);
  const activeWorkspaceId = useAppStore((state) => state.activeWorkspaceId);
  const workspaceOrder = useAppStore((state) => state.workspaceOrder);
  const storageKind = useAppStore((state) => state.storageKind);

  const totals = useMemo(() => {
    const boardList = Object.values(boards);
    const nodes = boardList.reduce((sum, board) => sum + Object.keys(board.nodes).length, 0);
    return { boards: boardList.length, nodes, workspaces: workspaceOrder.length };
  }, [boards, workspaceOrder]);

  return (
    <Dialog open={open} onOpenChange={(value) => (value ? undefined : close())}>
      <DialogContent className="max-w-3xl gap-0 p-0">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle>{t("settings.dialog.title")}</DialogTitle>
          <DialogDescription>{t("settings.dialog.description")}</DialogDescription>
        </DialogHeader>

        <div className="flex min-h-[420px]">
          <nav className="w-40 shrink-0 border-r border-border p-2">
            {SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={cn(
                  "mb-0.5 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors",
                  section === item.id
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                {t(item.labelKey)}
              </button>
            ))}
          </nav>

          <ScrollArea className="h-[min(70vh,520px)] flex-1">
            <div className="space-y-5 p-5">
              {section === "geral" ? <GeneralSection settings={settings} update={updateSettings} /> : null}
              {section === "aparencia" ? <AppearanceSection settings={settings} update={updateSettings} /> : null}
              {section === "canvas" ? <CanvasSection settings={settings} update={updateSettings} /> : null}
              {section === "atalhos" ? <ShortcutsSection /> : null}
              {section === "dados" ? (
                <DataSection
                  storageKind={storageKind}
                  totals={totals}
                  workspaces={workspaces}
                  workspaceOrder={workspaceOrder}
                  activeWorkspaceId={activeWorkspaceId}
                  boards={boards}
                />
              ) : null}
              {section === "sobre" ? <AboutSection totals={totals} /> : null}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SettingsRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[12.5px] font-medium">{title}</p>
        {description ? <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">{description}</p> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function GeneralSection({ settings, update }: { settings: AppSettings; update: (patch: Partial<AppSettings>) => void }) {
  const t = useT();
  return (
    <>
      <div>
        <Label id="settings-language-label">{t("settings.language.title")}</Label>
        <div
          role="radiogroup"
          aria-labelledby="settings-language-label"
          className="mt-1 grid max-w-[320px] grid-cols-2 gap-1"
        >
          {LOCALES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="radio"
              aria-checked={settings.language === entry.id}
              onClick={() => update({ language: entry.id })}
              className={cn(
                "rounded-md border px-2 py-1.5 text-[11px] transition-colors",
                settings.language === entry.id
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground">{t("settings.language.description")}</p>
      </div>

      <Separator />

      <div>
        <Label htmlFor="author-name">{t("settings.general.authorName.label")}</Label>
        <Input
          id="author-name"
          value={settings.authorName}
          placeholder={t("core.node.defaultCommentAuthor")}
          onChange={(event) => update({ authorName: event.target.value })}
          className="mt-1 h-8 max-w-[240px] text-xs"
        />
        <p className="mt-1 text-[10px] text-muted-foreground">{t("settings.general.authorName.description")}</p>
      </div>

      <Separator />

      <SettingsRow
        title={t("settings.general.animations.title")}
        description={t("settings.general.animations.description")}
      >
        <Switch checked={settings.animations} onCheckedChange={(animations) => update({ animations })} />
      </SettingsRow>
      <SettingsRow
        title={t("settings.general.confirmDelete.title")}
        description={t("settings.general.confirmDelete.description")}
      >
        <Switch checked={settings.confirmDelete} onCheckedChange={(confirmDelete) => update({ confirmDelete })} />
      </SettingsRow>

      <Separator />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="autosave">{t("settings.general.autosave.label")}</Label>
          <Input
            id="autosave"
            type="number"
            min={200}
            max={5000}
            step={100}
            value={settings.autosaveDelay}
            onChange={(event) => update({ autosaveDelay: Math.max(200, Number(event.target.value) || 700) })}
            className="mt-1 h-8 text-xs"
          />
        </div>
        <div>
          <Label htmlFor="retention">{t("settings.general.retention.label")}</Label>
          <Input
            id="retention"
            type="number"
            min={1}
            max={100}
            value={settings.backupRetention}
            onChange={(event) => update({ backupRetention: Math.max(1, Number(event.target.value) || 20) })}
            className="mt-1 h-8 text-xs"
          />
        </div>
      </div>

      <div>
        <Label>{t("settings.general.backupInterval.label")}</Label>
        <div className="mt-1 flex flex-wrap gap-1">
          {[0, 10, 20, 30, 60].map((minutes) => (
            <button
              key={minutes}
              type="button"
              onClick={() => update({ backupIntervalMinutes: minutes })}
              className={cn(
                "rounded-md border px-2 py-1 text-[11px] transition-colors",
                settings.backupIntervalMinutes === minutes
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {minutes === 0 ? t("settings.general.backupInterval.off") : `${minutes} min`}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function AppearanceSection({ settings, update }: { settings: AppSettings; update: (patch: Partial<AppSettings>) => void }) {
  const t = useT();
  const themes: { id: ThemeMode; labelKey: MessageKey }[] = [
    { id: "light", labelKey: "settings.appearance.theme.light" },
    { id: "dark", labelKey: "settings.appearance.theme.dark" },
    { id: "system", labelKey: "settings.appearance.theme.system" },
  ];

  return (
    <>
      <div>
        <Label>{t("settings.appearance.theme.label")}</Label>
        <div className="mt-1 grid grid-cols-3 gap-1">
          {themes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => update({ theme: theme.id })}
              className={cn(
                "rounded-md border px-2 py-1.5 text-[11px] transition-colors",
                settings.theme === theme.id
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {t(theme.labelKey)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label>{t("settings.appearance.accent.label")}</Label>
        <div className="mt-1 flex flex-wrap gap-2">
          {ACCENTS.map((accent) => (
            <button
              key={accent.id}
              type="button"
              title={t(accent.labelKey)}
              aria-label={t(accent.labelKey)}
              onClick={() => update({ accent: accent.id })}
              className={cn(
                "h-7 w-7 rounded-full border-2 transition-transform hover:scale-105",
                settings.accent === accent.id ? "border-foreground/60 ring-2 ring-primary/40" : "border-transparent",
              )}
              style={{ backgroundColor: accent.color }}
            />
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Label>
          {t("settings.appearance.uiScale.label", { value: Math.round(settings.uiScale * 100) })}
        </Label>
        <input
          type="range"
          min={0.85}
          max={1.25}
          step={0.05}
          value={settings.uiScale}
          onChange={(event) => update({ uiScale: Number(event.target.value) })}
          className="mt-1 w-full accent-[hsl(var(--primary))]"
        />
      </div>

      <div>
        <Label>
          {t("settings.appearance.noteFontSize.label", { value: settings.noteFontSize })}
        </Label>
        <input
          type="range"
          min={12}
          max={18}
          step={1}
          value={settings.noteFontSize}
          onChange={(event) => update({ noteFontSize: Number(event.target.value) })}
          className="mt-1 w-full accent-[hsl(var(--primary))]"
        />
      </div>

      <div>
        <Label>{t("settings.appearance.density.label")}</Label>
        <div className="mt-1 grid grid-cols-2 gap-1">
          {(["comfortable", "compact"] as const).map((density) => (
            <button
              key={density}
              type="button"
              onClick={() => update({ density })}
              className={cn(
                "rounded-md border px-2 py-1.5 text-[11px] transition-colors",
                settings.density === density
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {density === "comfortable"
                ? t("settings.appearance.density.comfortable")
                : t("settings.appearance.density.compact")}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function CanvasSection({ settings, update }: { settings: AppSettings; update: (patch: Partial<AppSettings>) => void }) {
  const t = useT();
  const textures: { id: CanvasTexture; labelKey: MessageKey }[] = [
    { id: "dots", labelKey: "settings.canvas.texture.dots" },
    { id: "grid", labelKey: "settings.canvas.texture.grid" },
    { id: "plain", labelKey: "settings.canvas.texture.plain" },
  ];

  return (
    <>
      <div>
        <Label>{t("settings.canvas.texture.label")}</Label>
        <div className="mt-1 grid grid-cols-3 gap-1">
          {textures.map((texture) => (
            <button
              key={texture.id}
              type="button"
              onClick={() => update({ canvasTexture: texture.id })}
              className={cn(
                "rounded-md border px-2 py-1.5 text-[11px] transition-colors",
                settings.canvasTexture === texture.id
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {t(texture.labelKey)}
            </button>
          ))}
        </div>
      </div>

      <SettingsRow
        title={t("settings.canvas.snapToGrid.title")}
        description={t("settings.canvas.snapToGrid.description")}
      >
        <Switch checked={settings.snapToGrid} onCheckedChange={(snapToGrid) => update({ snapToGrid })} />
      </SettingsRow>
      <SettingsRow
        title={t("settings.canvas.smartGuides.title")}
        description={t("settings.canvas.smartGuides.description")}
      >
        <Switch checked={settings.smartGuides} onCheckedChange={(smartGuides) => update({ smartGuides })} />
      </SettingsRow>

      <div>
        <Label>{t("settings.canvas.gridSize.label")}</Label>
        <div className="mt-1 flex gap-1">
          {[8, 16, 24, 32].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => update({ gridSize: size })}
              className={cn(
                "rounded-md border px-2 py-1 text-[11px] transition-colors",
                settings.gridSize === size
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-accent",
              )}
            >
              {size}px
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <SettingsRow
        title={t("settings.canvas.minimap.title")}
        description={t("settings.canvas.minimap.description")}
      >
        <Switch checked={settings.showMinimap} onCheckedChange={(showMinimap) => update({ showMinimap })} />
      </SettingsRow>
      <SettingsRow
        title={t("settings.canvas.connectorLabels.title")}
        description={t("settings.canvas.connectorLabels.description")}
      >
        <Switch
          checked={settings.showConnectorLabels}
          onCheckedChange={(showConnectorLabels) => update({ showConnectorLabels })}
        />
      </SettingsRow>
      <SettingsRow
        title={t("settings.canvas.nodeShadows.title")}
        description={t("settings.canvas.nodeShadows.description")}
      >
        <Switch checked={settings.showNodeShadows} onCheckedChange={(showNodeShadows) => update({ showNodeShadows })} />
      </SettingsRow>
    </>
  );
}

function ShortcutsSection() {
  const t = useT();
  const shortcuts = useAppStore((state) => state.settings.shortcuts);
  const setShortcut = useAppStore((state) => state.setShortcut);
  const resetShortcuts = useAppStore((state) => state.resetShortcuts);
  const [capturing, setCapturing] = useState<string | null>(null);
  const conflicts = findShortcutConflicts(shortcuts);

  useEffect(() => {
    if (!capturing) return;
    const handler = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "Escape") {
        setCapturing(null);
        return;
      }
      const combo = comboFromEvent(event);
      const isModifierOnly = ["Mod", "Shift", "Alt"].includes(combo.split("+").pop() ?? "");
      if (isModifierOnly) return;
      setShortcut(capturing, combo);
      setCapturing(null);
      toast.success(t("settings.shortcuts.updated"), { description: formatCombo(combo) });
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [capturing, setShortcut, t]);

  const groups = useMemo(() => {
    const map = new Map<ShortcutGroup, typeof SHORTCUTS>();
    for (const shortcut of SHORTCUTS) {
      const list = map.get(shortcut.group) ?? [];
      list.push(shortcut);
      map.set(shortcut.group, list);
    }
    return Array.from(map.entries());
  }, []);

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12.5px] font-medium">{t("settings.shortcuts.title")}</p>
          <p className="text-[10.5px] text-muted-foreground">{t("settings.shortcuts.description")}</p>
        </div>
        <Button variant="outline" size="xs" onClick={resetShortcuts}>
          <RotateCcw className="h-3 w-3" /> {t("settings.shortcuts.resetAll")}
        </Button>
      </div>

      {Object.keys(conflicts).length > 0 ? (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-[10.5px] text-amber-700 dark:text-amber-300">
          {t("settings.shortcuts.conflicts")}
        </div>
      ) : null}

      <div className="space-y-4">
        {groups.map(([group, items]) => (
          <div key={group}>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {t(SHORTCUT_GROUP_KEYS[group])}
            </p>
            <div className="divide-y divide-border rounded-lg border border-border">
              {items.map((shortcut) => {
                const combo = shortcuts[shortcut.id] ?? shortcut.combo;
                return (
                  <div key={shortcut.id} className="flex items-center justify-between gap-3 px-2.5 py-1.5">
                    <span className="text-[11.5px]">{t(shortcut.labelKey)}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setCapturing(shortcut.id)}
                        className={cn(
                          "min-w-[54px] rounded border px-1.5 py-0.5 text-center font-mono text-[10px] transition-colors",
                          capturing === shortcut.id
                            ? "animate-pulse border-primary bg-primary/10 text-primary"
                            : "border-border bg-muted/60 text-muted-foreground hover:bg-accent",
                        )}
                      >
                        {capturing === shortcut.id ? t("settings.shortcuts.pressing") : formatCombo(combo)}
                      </button>
                      {shortcuts[shortcut.id] ? (
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => setShortcut(shortcut.id, null)}
                          aria-label={t("settings.shortcuts.resetOne")}
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function DataSection({
  storageKind,
  totals,
  workspaces,
  workspaceOrder,
  activeWorkspaceId,
  boards,
}: {
  storageKind: "sqlite" | "indexeddb" | "memory";
  totals: { boards: number; nodes: number; workspaces: number };
  workspaces: Record<string, { name: string }>;
  workspaceOrder: string[];
  activeWorkspaceId: string;
  boards: Record<string, import("@/core/domain/types").Board>;
}) {
  const t = useT();
  const [backupCount, setBackupCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const activeBoard = useActiveBoard();

  useEffect(() => {
    void persistenceService.listBackups().then((list) => setBackupCount(list.length));
  }, []);

  const storageLabel =
    storageKind === "sqlite"
      ? t("settings.data.storage.sqlite")
      : storageKind === "indexeddb"
        ? t("settings.data.storage.indexeddb")
        : t("settings.data.storage.memory");

  return (
    <>
      <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/50 p-3">
        <HardDrive className="mt-0.5 h-4 w-4 text-muted-foreground" />
        <div className="flex-1">
          <p className="text-[12.5px] font-medium">{storageLabel}</p>
          <p className="text-[10.5px] text-muted-foreground">
            {t("settings.data.totals", {
              workspaces: totals.workspaces,
              boards: totals.boards,
              nodes: totals.nodes,
            })}
          </p>
          <Badge variant="success" className="mt-1">
            {t("settings.data.localFirst")}
          </Badge>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await persistenceService.flushNow();
            toast.success(t("settings.data.toast.saved.title"), {
              description: t("settings.data.toast.saved.description"),
            });
          }}
        >
          <Save className="h-3.5 w-3.5" /> {t("settings.data.saveNow")}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const info = await persistenceService.createBackup();
              const list = await persistenceService.listBackups();
              setBackupCount(list.length);
              toast.success(t("settings.data.toast.backupCreated"), { description: info ? formatBytes(info.size) : undefined });
            } catch (error) {
              toast.error(t("settings.data.toast.backupFailed"), { description: String(error) });
            } finally {
              setBusy(false);
            }
          }}
        >
          <HardDrive className="h-3.5 w-3.5" /> {t("settings.data.createBackup")}
        </Button>
        <Button size="sm" variant="outline" onClick={() => openDialogs.backups()}>
          <Database className="h-3.5 w-3.5" /> {t("settings.data.backups")}{" "}
          {backupCount !== null ? `(${backupCount})` : ""}
        </Button>
      </div>

      <Separator />

      <div>
        <p className="text-[12.5px] font-medium">{t("settings.data.export.title")}</p>
        <p className="mb-2 text-[10.5px] text-muted-foreground">{t("settings.data.export.description")}</p>
        <div className="flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const name = workspaces[activeWorkspaceId]?.name ?? "espaco";
              downloadText(
                suggestedFilename(name, "json"),
                serializeWorkspace(boards, activeWorkspaceId, name),
                "application/json",
              );
            }}
          >
            <Download className="h-3.5 w-3.5" /> {t("settings.data.export.workspace")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (!activeBoard) return;
              downloadText(
                suggestedFilename(activeBoard.title, "md"),
                boardToMarkdown(activeBoard, boards),
                "text/markdown",
              );
            }}
          >
            <Download className="h-3.5 w-3.5" /> {t("settings.data.export.markdown")}
          </Button>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          {t("settings.data.workspaceCount", { count: workspaceOrder.length })}
        </p>
      </div>

      <Separator />

      <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-2.5">
        <Trash2 className="mt-0.5 h-3.5 w-3.5 text-destructive" />
        <p className="text-[10.5px] leading-relaxed text-muted-foreground">{t("settings.data.warning")}</p>
      </div>
    </>
  );
}

function AboutSection({ totals }: { totals: { boards: number; nodes: number; workspaces: number } }) {
  const t = useT();
  const { status, info, currentVersion } = useUpdate();
  const [version, setVersion] = useState<string | null>(currentVersion);
  const [checking, setChecking] = useState(false);
  const downloading = status === "downloading";

  useEffect(() => {
    let active = true;
    void resolveAppVersion().then((value) => {
      if (active) setVersion(value);
    });
    return () => {
      active = false;
    };
  }, []);

  const download = () => {
    void installUpdate()
      .then(() => {
        toast.success(t("settings.about.download.toast.title"), {
          description: t("settings.about.download.toast.description"),
        });
      })
      .catch((error) => {
        toast.error(t("settings.about.download.toast.error"), {
          description: error instanceof Error ? error.message : String(error),
        });
      });
  };

  const verify = async () => {
    setChecking(true);
    try {
      await checkForUpdates({ force: true });
      const next = getUpdateState();
      if (next.status === "available" && next.info) {
        toast.success(t("settings.about.available.title", { version: next.info.version }), {
          description: t("settings.about.available.description"),
          action: { label: t("settings.about.available.action"), onClick: download },
        });
      } else if (next.status === "up-to-date") {
        toast.success(t("settings.about.upToDate.title"), {
          description: `v${next.currentVersion ?? version ?? "—"}`,
        });
      } else {
        toast.error(t("settings.about.checkError.title"), {
          description: next.error ?? t("settings.about.checkError.description"),
        });
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-card text-foreground">
          <AppMark className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">EliasNote</p>
          <p className="text-[10.5px] text-muted-foreground">
            {version ? `v${version}` : "—"} · {t("settings.about.tagline")}
          </p>
        </div>
        <div className="ml-auto shrink-0">
          {info && (status === "available" || downloading) ? (
            <Button
              size="xs"
              className="gap-1.5"
              disabled={downloading}
              onClick={download}
            >
              {downloading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Download className="h-3 w-3" />
              )}
              {downloading ? t("settings.about.downloading") : t("settings.about.updateTo", { version: info.version })}
            </Button>
          ) : (
            <Button
              size="xs"
              variant="outline"
              onClick={() => void verify()}
              disabled={checking || status === "checking"}
            >
              <RotateCcw className={cn("h-3 w-3", (checking || status === "checking") && "animate-spin")} />
              {checking || status === "checking" ? t("settings.about.checking") : t("settings.about.checkNow")}
            </Button>
          )}
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">{t("settings.about.description")}</p>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-muted/60 p-2 text-center">
          <p className="text-sm font-semibold tabular-nums">{totals.workspaces}</p>
          <p className="text-[9px] uppercase tracking-wide text-muted-foreground">
            {t("settings.about.stats.workspaces")}
          </p>
        </div>
        <div className="rounded-lg bg-muted/60 p-2 text-center">
          <p className="text-sm font-semibold tabular-nums">{totals.boards}</p>
          <p className="text-[9px] uppercase tracking-wide text-muted-foreground">{t("settings.about.stats.boards")}</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-2 text-center">
          <p className="text-sm font-semibold tabular-nums">{totals.nodes}</p>
          <p className="text-[9px] uppercase tracking-wide text-muted-foreground">{t("settings.about.stats.nodes")}</p>
        </div>
      </div>

      <Separator />
      <div>
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t("settings.about.libraries.title")}
        </p>
        <ul className="space-y-0.5 text-[10.5px] text-muted-foreground">
          <li>{t("settings.about.library.nativeCanvas")}</li>
          <li>{t("settings.about.library.excalidraw")}</li>
          <li>{t("settings.about.library.codemirror")}</li>
          <li>React, TypeScript, Vite, Tailwind CSS — MIT</li>
          <li>Radix UI, Lucide, Zustand, Immer, marked, DOMPurify</li>
          <li>html-to-image, jsPDF — MIT</li>
          <li>Tauri 2, SQLite/rusqlite — MIT/Apache-2.0</li>
        </ul>
      </div>
      <p className="text-[10px] text-muted-foreground">{t("settings.about.footer")}</p>
    </>
  );
}
