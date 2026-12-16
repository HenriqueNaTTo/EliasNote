import { describe, expect, it } from "vitest";
import {
  DEFAULT_PALETTE_COLORS,
  PALETTE_MAX_COLORS,
  clonePaletteColors,
  createDefaultPalette,
  createPaletteSwatch,
  normalizePaletteHex,
  paletteColorLabel,
  paletteToText,
  sanitizePaletteColors,
  suggestPaletteColor,
} from "./palette";

describe("paleta de cores", () => {
  it("normaliza hexadecimais em #rrggbb minúsculo", () => {
    expect(normalizePaletteHex("#ABC")).toBe("#aabbcc");
    expect(normalizePaletteHex("FFAA00")).toBe("#ffaa00");
    expect(normalizePaletteHex(" #123456 ")).toBe("#123456");
    expect(normalizePaletteHex("#12345")).toBeNull();
    expect(normalizePaletteHex("vermelho")).toBeNull();
    expect(normalizePaletteHex(123)).toBeNull();
  });

  it("cria a paleta padrão com as cores do quadro de exemplo", () => {
    const palette = createDefaultPalette();
    expect(palette).toHaveLength(DEFAULT_PALETTE_COLORS.length);
    expect(palette.map((swatch) => swatch.color)).toEqual(["#ffbf00", "#d42511", "#257ef4"]);
    expect(palette[0].name).toBe("Manhã");
    for (const swatch of palette) expect(swatch.id).toBeTruthy();
  });

  it("sanitiza cores lidas do disco e limita o total", () => {
    const sanitized = sanitizePaletteColors([
      { id: "a", color: "#ABC", name: "  Destaque  " },
      { color: "não é cor", name: "Inválida" },
      null,
      { color: "#112233", name: "" },
      ...Array.from({ length: 40 }, (_, index) => ({ color: `#${(index + 16).toString(16).padStart(6, "0")}` })),
    ]);
    expect(sanitized).toHaveLength(PALETTE_MAX_COLORS);
    expect(sanitized[0]).toEqual({ id: "a", color: "#aabbcc", name: "Destaque" });
    expect(sanitized[1].color).toBe("#112233");
    expect(sanitized[1].id).toBeTruthy();
    expect("name" in sanitized[1]).toBe(false);
    expect(sanitizePaletteColors("não é lista")).toEqual([]);
  });

  it("sugere cores diferentes e monta o texto para copiar", () => {
    const palette = createDefaultPalette();
    expect(suggestPaletteColor(palette)).toEqual({ color: "#1f2328", name: "Grafite" });
    expect(suggestPaletteColor([])).toEqual(DEFAULT_PALETTE_COLORS[0]);
    expect(paletteToText(palette)).toBe("#FFBF00\n#D42511\n#257EF4");
    expect(paletteColorLabel({ id: "x", color: "#ffbf00", name: "Manhã" })).toBe("Manhã");
    expect(paletteColorLabel({ id: "x", color: "#ffbf00" })).toBe("#FFBF00");
    const custom = createPaletteSwatch("#ABC", "  Azul  ");
    expect(custom.color).toBe("#aabbcc");
    expect(custom.name).toBe("Azul");
  });

  it("clona cores com novos ids", () => {
    const original = createDefaultPalette();
    const clone = clonePaletteColors(original);
    expect(clone).toHaveLength(original.length);
    expect(clone?.[0].color).toBe(original[0].color);
    expect(clone?.[0].id).not.toBe(original[0].id);
    expect(clonePaletteColors(undefined)).toBeUndefined();
  });
});
