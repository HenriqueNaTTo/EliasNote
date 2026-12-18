import type { MessageKey } from "@/lib/i18n";

export type ShortcutGroup = "arquivo" | "edição" | "canvas" | "navegação" | "visualização";

export interface ShortcutDefinition {
  id: string;
  labelKey: MessageKey;
  group: ShortcutGroup;
  combo: string;
}

/** Chave de tradução do nome de cada grupo de atalhos. */
export const SHORTCUT_GROUP_KEYS: Record<ShortcutGroup, MessageKey> = {
  arquivo: "hotkeys.group.file",
  edição: "hotkeys.group.edit",
  canvas: "hotkeys.group.canvas",
  navegação: "hotkeys.group.navigation",
  visualização: "hotkeys.group.view",
};

/**
 * Combos usam `Mod` para representar Ctrl no Windows/Linux e Cmd no macOS.
 * A ordem canônica é: Mod, Alt, Shift, tecla.
 */
export const SHORTCUTS: ShortcutDefinition[] = [
  { id: "search", labelKey: "hotkeys.search", group: "navegação", combo: "Mod+K" },
  { id: "tasks", labelKey: "hotkeys.tasks", group: "navegação", combo: "Mod+Shift+P" },
  { id: "new-note", labelKey: "hotkeys.newNote", group: "edição", combo: "N" },
  { id: "new-text", labelKey: "hotkeys.newText", group: "edição", combo: "Shift+T" },
  { id: "new-code", labelKey: "hotkeys.newCode", group: "edição", combo: "Shift+C" },
  { id: "new-card", labelKey: "hotkeys.newCard", group: "edição", combo: "C" },
  { id: "new-task", labelKey: "hotkeys.newTask", group: "edição", combo: "T" },
  { id: "new-checklist", labelKey: "hotkeys.newChecklist", group: "edição", combo: "L" },
  { id: "new-column", labelKey: "hotkeys.newColumn", group: "edição", combo: "Mod+Shift+K" },
  { id: "new-board", labelKey: "hotkeys.newBoard", group: "arquivo", combo: "Mod+Shift+N" },
  { id: "new-drawing", labelKey: "hotkeys.newDrawing", group: "edição", combo: "D" },
  { id: "new-comment", labelKey: "hotkeys.newComment", group: "edição", combo: "M" },
  { id: "new-palette", labelKey: "hotkeys.newPalette", group: "edição", combo: "P" },
  { id: "new-table", labelKey: "hotkeys.newTable", group: "edição", combo: "B" },
  { id: "connector-tool", labelKey: "hotkeys.connectorTool", group: "canvas", combo: "R" },
  { id: "select-tool", labelKey: "hotkeys.selectTool", group: "canvas", combo: "V" },
  { id: "pan-tool", labelKey: "hotkeys.panTool", group: "canvas", combo: "H" },
  { id: "undo", labelKey: "hotkeys.undo", group: "edição", combo: "Mod+Z" },
  { id: "redo", labelKey: "hotkeys.redo", group: "edição", combo: "Mod+Shift+Z" },
  { id: "duplicate", labelKey: "hotkeys.duplicate", group: "edição", combo: "Mod+D" },
  { id: "delete", labelKey: "hotkeys.delete", group: "edição", combo: "Delete" },
  { id: "select-all", labelKey: "hotkeys.selectAll", group: "edição", combo: "Mod+A" },
  { id: "add-child-board", labelKey: "hotkeys.addChildBoard", group: "navegação", combo: "Mod+Enter" },
  { id: "close-tab", labelKey: "hotkeys.closeTab", group: "navegação", combo: "Mod+W" },
  { id: "next-tab", labelKey: "hotkeys.nextTab", group: "navegação", combo: "Mod+Tab" },
  { id: "zoom-in", labelKey: "hotkeys.zoomIn", group: "visualização", combo: "Mod+=" },
  { id: "zoom-out", labelKey: "hotkeys.zoomOut", group: "visualização", combo: "Mod+-" },
  { id: "zoom-reset", labelKey: "hotkeys.zoomReset", group: "visualização", combo: "Mod+0" },
  { id: "zoom-fit", labelKey: "hotkeys.zoomFit", group: "visualização", combo: "Shift+1" },
  { id: "present", labelKey: "hotkeys.present", group: "visualização", combo: "Mod+Shift+F" },
  { id: "toggle-sidebar", labelKey: "hotkeys.toggleSidebar", group: "visualização", combo: "Mod+B" },
  { id: "toggle-inspector", labelKey: "hotkeys.toggleInspector", group: "visualização", combo: "Mod+Shift+I" },
  { id: "save-now", labelKey: "hotkeys.saveNow", group: "arquivo", combo: "Mod+S" },
  { id: "export", labelKey: "hotkeys.export", group: "arquivo", combo: "Mod+Shift+E" },
  { id: "settings", labelKey: "hotkeys.settings", group: "arquivo", combo: "Mod+," },
  { id: "backups", labelKey: "hotkeys.backups", group: "arquivo", combo: "Mod+Shift+B" },
  { id: "templates", labelKey: "hotkeys.templates", group: "arquivo", combo: "Mod+Shift+T" },
  { id: "toggle-theme", labelKey: "hotkeys.toggleTheme", group: "visualização", combo: "Mod+Shift+L" },
];

export const SHORTCUT_MAP: Record<string, ShortcutDefinition> = SHORTCUTS.reduce(
  (acc, shortcut) => {
    acc[shortcut.id] = shortcut;
    return acc;
  },
  {} as Record<string, ShortcutDefinition>,
);

const IS_MAC =
  typeof navigator !== "undefined" && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);

function normalizeKey(key: string): string {
  if (key === " ") return "Space";
  if (key === "Escape") return "Esc";
  const map: Record<string, string> = {
    ArrowUp: "ArrowUp",
    ArrowDown: "ArrowDown",
    ArrowLeft: "ArrowLeft",
    ArrowRight: "ArrowRight",
    "+": "=",
    _: "-",
  };
  if (map[key]) return map[key];
  if (key.length === 1) return key.toUpperCase();
  return key;
}

/** Converte um evento de teclado no formato canônico de atalho. */
export function comboFromEvent(event: KeyboardEvent | React.KeyboardEvent): string {
  const parts: string[] = [];
  if (event.metaKey || event.ctrlKey) parts.push("Mod");
  if (event.altKey) parts.push("Alt");
  if (event.shiftKey) parts.push("Shift");
  const key = normalizeKey(event.key);
  if (key === "Control" || key === "Meta" || key === "Shift" || key === "Alt") return parts.join("+");
  parts.push(key);
  return parts.join("+");
}

export function eventMatches(event: KeyboardEvent, combo: string): boolean {
  const parts = combo.split("+");
  const key = parts[parts.length - 1];
  const needsMod = parts.includes("Mod");
  const needsShift = parts.includes("Shift");
  const needsAlt = parts.includes("Alt");
  if (needsMod !== (event.metaKey || event.ctrlKey)) return false;
  if (needsShift !== event.shiftKey) return false;
  if (needsAlt !== event.altKey) return false;
  return normalizeKey(event.key) === key;
}

export function resolveCombo(id: string, overrides: Record<string, string>): string | undefined {
  return overrides[id] ?? SHORTCUT_MAP[id]?.combo;
}

export function formatCombo(combo: string): string {
  const labels: Record<string, string> = {
    Mod: IS_MAC ? "⌘" : "Ctrl",
    Shift: IS_MAC ? "⇧" : "Shift",
    Alt: IS_MAC ? "⌥" : "Alt",
    Enter: "↵",
    Esc: "Esc",
    Delete: IS_MAC ? "⌫" : "Del",
    Backspace: "⌫",
    ArrowUp: "↑",
    ArrowDown: "↓",
    ArrowLeft: "←",
    ArrowRight: "→",
  };
  return combo
    .split("+")
    .map((part) => labels[part] ?? part)
    .join(IS_MAC ? "" : "+");
}

export function isMacPlatform(): boolean {
  return IS_MAC;
}

export function findShortcutConflicts(overrides: Record<string, string>): Record<string, string[]> {
  const byCombo = new Map<string, string[]>();
  for (const shortcut of SHORTCUTS) {
    const combo = overrides[shortcut.id] ?? shortcut.combo;
    const list = byCombo.get(combo) ?? [];
    list.push(shortcut.id);
    byCombo.set(combo, list);
  }
  const conflicts: Record<string, string[]> = {};
  for (const [combo, ids] of byCombo) {
    if (ids.length > 1) conflicts[combo] = ids;
  }
  return conflicts;
}
