import { Copy, Palette, Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  PALETTE_MAX_COLORS,
  createPaletteSwatch,
  normalizePaletteHex,
  paletteColorLabel,
  paletteToText,
  suggestPaletteColor,
} from "@/core/domain/palette";
import type { PaletteColor } from "@/core/domain/types";
import { useAppStore } from "@/core/store";
import { cn } from "@/lib/utils";
import { nodeColorClass, stopDrag } from "./nodeUi";
import type { NodeProps } from "./types";

async function copyText(text: string, message: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(message);
  } catch {
    toast.error("Não foi possível copiar para o clipboard");
  }
}

/** Cartão de paleta de cores: swatches editáveis, cópia de hex e adição rápida. */
export function PaletteNode({ node }: NodeProps) {
  const updateNode = useAppStore((state) => state.updateNode);
  const swatches = node.palette ?? [];

  const commit = (palette: PaletteColor[], label = "Editar paleta") =>
    updateNode(node.id, { palette }, { label });

  const addColor = () => {
    if (swatches.length >= PALETTE_MAX_COLORS) return;
    const suggestion = suggestPaletteColor(swatches);
    commit(
      [...swatches, createPaletteSwatch(suggestion.color, suggestion.name)],
      "Adicionar cor à paleta",
    );
  };

  const updateColor = (id: string, value: string) => {
    const color = normalizePaletteHex(value);
    if (!color) return;
    if (swatches.find((swatch) => swatch.id === id)?.color === color) return;
    commit(
      swatches.map((swatch) => (swatch.id === id ? { ...swatch, color } : swatch)),
      "Alterar cor da paleta",
    );
  };

  const removeColor = (id: string) => {
    commit(
      swatches.filter((swatch) => swatch.id !== id),
      "Remover cor da paleta",
    );
  };

  return (
    <div
      className={cn(
        "node-surface flex h-full flex-col overflow-hidden rounded-none border",
        nodeColorClass(node.color),
      )}
    >
      <div className="flex shrink-0 items-center gap-1.5 border-b border-border/70 px-2.5 py-2">
        <Palette className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden />
        <input
          data-no-drag
          value={node.title ?? ""}
          onChange={(event) =>
            updateNode(node.id, { title: event.target.value }, { label: "Editar paleta" })
          }
          onPointerDown={stopDrag}
          placeholder="Paleta"
          aria-label="Título da paleta"
          className="node-input min-w-0 flex-1 text-[12px] font-semibold placeholder:opacity-40"
        />
        <span className="shrink-0 text-[9.5px] font-medium tabular-nums text-muted-foreground">
          {swatches.length}
        </span>
      </div>

      {swatches.length === 0 ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-3 text-center text-muted-foreground">
          <Palette className="h-5 w-5 opacity-40" aria-hidden />
          <p className="text-[11px] leading-snug">
            Nenhuma cor ainda. Adicione a primeira para montar sua paleta.
          </p>
        </div>
      ) : (
        <ul className="scrollbar-thin min-h-0 flex-1 divide-y divide-border/70 overflow-auto">
          {swatches.map((swatch) => {
            const label = paletteColorLabel(swatch);
            return (
              <li
                key={swatch.id}
                className="group/swatch flex items-center gap-2 px-2.5 py-1.5"
              >
                <label
                  className="relative h-7 w-9 shrink-0 cursor-pointer overflow-hidden border border-black/10 shadow-inner"
                  style={{ backgroundColor: swatch.color }}
                  title="Alterar cor"
                >
                  <input
                    type="color"
                    data-no-drag
                    value={swatch.color}
                    onChange={(event) => updateColor(swatch.id, event.target.value)}
                    onPointerDown={stopDrag}
                    aria-label={`Alterar cor ${label}`}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </label>
                <button
                  type="button"
                  data-no-drag
                  onPointerDown={stopDrag}
                  onClick={() =>
                    void copyText(swatch.color.toUpperCase(), `${swatch.color.toUpperCase()} copiado`)
                  }
                  className="min-w-0 flex-1 text-left"
                  title="Copiar código hexadecimal"
                >
                  <span className="block font-mono text-[9.5px] leading-tight text-muted-foreground">
                    {swatch.color.toUpperCase()}
                  </span>
                  <span className="block truncate text-[11px] font-medium leading-tight">
                    {swatch.name?.trim() || "Sem nome"}
                  </span>
                </button>
                <button
                  type="button"
                  data-no-drag
                  onPointerDown={stopDrag}
                  onClick={() => removeColor(swatch.id)}
                  aria-label={`Remover cor ${label}`}
                  title="Remover cor"
                  className="grid h-5 w-5 shrink-0 place-items-center rounded text-muted-foreground/60 opacity-0 transition-opacity hover:bg-foreground/5 hover:text-foreground focus-visible:opacity-100 group-hover/swatch:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex shrink-0 items-center justify-between border-t border-border/70 px-2 py-1.5">
        <button
          type="button"
          data-no-drag
          onPointerDown={stopDrag}
          onClick={addColor}
          disabled={swatches.length >= PALETTE_MAX_COLORS}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground disabled:opacity-40"
        >
          <Plus className="h-3 w-3" /> Adicionar cor
        </button>
        <button
          type="button"
          data-no-drag
          onPointerDown={stopDrag}
          onClick={() => void copyText(paletteToText(swatches), "Paleta copiada")}
          disabled={swatches.length === 0}
          aria-label="Copiar paleta"
          title="Copiar todos os hexadecimais"
          className="grid h-5 w-5 place-items-center rounded text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground disabled:opacity-40"
        >
          <Copy className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
