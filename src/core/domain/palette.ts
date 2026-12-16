import { uid } from "@/lib/utils";
import type { PaletteColor } from "./types";

/** Limite de cores por paleta. */
export const PALETTE_MAX_COLORS = 24;

/** Paleta inicial de uma nova paleta (mesma do quadro de exemplo do site). */
export const DEFAULT_PALETTE_COLORS: readonly { color: string; name: string }[] = [
  { color: "#ffbf00", name: "Manhã" },
  { color: "#d42511", name: "Coral" },
  { color: "#257ef4", name: "Cobalto" },
];

const PALETTE_SUGGESTIONS: readonly { color: string; name: string }[] = [
  ...DEFAULT_PALETTE_COLORS,
  { color: "#1f2328", name: "Grafite" },
  { color: "#f5a524", name: "Âmbar" },
  { color: "#30a46c", name: "Verde" },
  { color: "#8a63e8", name: "Violeta" },
  { color: "#e0648a", name: "Rosa" },
  { color: "#6b7280", name: "Cinza" },
  { color: "#e5484d", name: "Vermelho" },
  { color: "#0ea5e9", name: "Céu" },
  { color: "#14b8a6", name: "Turquesa" },
  { color: "#f97316", name: "Laranja" },
  { color: "#a855f7", name: "Púrpura" },
  { color: "#eab308", name: "Amarelo" },
  { color: "#64748b", name: "Ardósia" },
  { color: "#f3c6d0", name: "Rosa claro" },
  { color: "#c7e3f7", name: "Azul claro" },
  { color: "#c5ecd9", name: "Verde claro" },
  { color: "#ded1f8", name: "Lilás" },
  { color: "#f0d8c0", name: "Areia" },
  { color: "#111827", name: "Preto" },
  { color: "#f8fafc", name: "Branco" },
];

/** Normaliza um hexadecimal (#rgb, #rrggbb, com ou sem #) para `#rrggbb` minúsculo. */
export function normalizePaletteHex(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  let hex = match[1].toLowerCase();
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }
  return `#${hex}`;
}

export function createPaletteSwatch(color = "#3d8fd6", name = ""): PaletteColor {
  const normalized = normalizePaletteHex(color) ?? "#3d8fd6";
  const trimmed = name.trim().slice(0, 48);
  return { id: uid("swatch"), color: normalized, ...(trimmed ? { name: trimmed } : {}) };
}

export function createDefaultPalette(): PaletteColor[] {
  return DEFAULT_PALETTE_COLORS.map((entry) => createPaletteSwatch(entry.color, entry.name));
}

/** Valida e normaliza cores lidas do disco, importação ou templates. */
export function sanitizePaletteColors(raw: unknown): PaletteColor[] {
  if (!Array.isArray(raw)) return [];
  const colors: PaletteColor[] = [];
  for (const item of raw) {
    if (colors.length >= PALETTE_MAX_COLORS) break;
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const color = normalizePaletteHex(record.color);
    if (!color) continue;
    const id = typeof record.id === "string" && record.id.trim() ? record.id : uid("swatch");
    const name = typeof record.name === "string" ? record.name.trim().slice(0, 48) : "";
    colors.push({ id, color, ...(name ? { name } : {}) });
  }
  return colors;
}

/** Clona as cores gerando novos IDs (duplicação de nó, templates). */
export function clonePaletteColors(colors: readonly PaletteColor[] | undefined): PaletteColor[] | undefined {
  if (!colors) return undefined;
  return colors.map((swatch) => ({
    ...swatch,
    id: uid("swatch"),
    ...(swatch.name ? { name: swatch.name } : {}),
  }));
}

/** Próxima cor sugerida para adicionar à paleta, evitando repetir as existentes. */
export function suggestPaletteColor(existing: readonly PaletteColor[]): { color: string; name: string } {
  const used = new Set(existing.map((swatch) => swatch.color.toLowerCase()));
  const available = PALETTE_SUGGESTIONS.find((entry) => !used.has(entry.color));
  if (available) return { ...available };
  const fallback = PALETTE_SUGGESTIONS[existing.length % PALETTE_SUGGESTIONS.length];
  return { ...fallback };
}

/** Lista de hexadecimais em linhas, usada ao copiar a paleta inteira. */
export function paletteToText(colors: readonly PaletteColor[]): string {
  return colors.map((swatch) => swatch.color.toUpperCase()).join("\n");
}

/** Nome exibido da cor: nome personalizado ou hexadecimal em maiúsculas. */
export function paletteColorLabel(swatch: PaletteColor): string {
  return swatch.name?.trim() || swatch.color.toUpperCase();
}
