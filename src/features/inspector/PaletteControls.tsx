import { useEffect, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  PALETTE_MAX_COLORS,
  createPaletteSwatch,
  normalizePaletteHex,
  paletteColorLabel,
  paletteToText,
  suggestPaletteColor,
} from "@/core/domain/palette";
import type { CanvasNode, PaletteColor } from "@/core/domain/types";
import { useAppStore } from "@/core/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PaletteRowProps {
  swatch: PaletteColor;
  onColor: (color: string) => void;
  onName: (name: string) => void;
  onRemove: () => void;
}

function PaletteRow({ swatch, onColor, onName, onRemove }: PaletteRowProps) {
  const [hex, setHex] = useState(swatch.color.toUpperCase());

  useEffect(() => {
    setHex(swatch.color.toUpperCase());
  }, [swatch.color]);

  const commitHex = () => {
    const normalized = normalizePaletteHex(hex);
    if (!normalized) {
      setHex(swatch.color.toUpperCase());
      toast.error("Hexadecimal inválido", { description: "Use o formato #RGB ou #RRGGBB." });
      return;
    }
    setHex(normalized.toUpperCase());
    if (normalized !== swatch.color) onColor(normalized);
  };

  const label = paletteColorLabel(swatch);

  return (
    <li className="flex items-center gap-1.5 rounded-lg border border-border bg-card p-1.5">
      <input
        type="color"
        value={swatch.color}
        onChange={(event) => {
          const normalized = normalizePaletteHex(event.target.value);
          if (normalized) onColor(normalized);
        }}
        aria-label={`Cor ${label}`}
        className="h-7 w-8 shrink-0 cursor-pointer rounded border border-border bg-transparent p-0"
      />
      <div className="min-w-0 flex-1 space-y-1">
        <Input
          value={hex}
          onChange={(event) => setHex(event.target.value)}
          onBlur={commitHex}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitHex();
              event.currentTarget.blur();
            }
            if (event.key === "Escape") {
              setHex(swatch.color.toUpperCase());
              event.currentTarget.blur();
            }
          }}
          aria-label="Hexadecimal"
          placeholder="#RRGGBB"
          className="h-6 px-1.5 font-mono text-[10.5px]"
        />
        <Input
          value={swatch.name ?? ""}
          onChange={(event) => onName(event.target.value)}
          aria-label="Nome da cor"
          placeholder="Nome da cor"
          className="h-6 px-1.5 text-[10.5px]"
        />
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover ${label}`}
        title="Remover cor"
        className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </li>
  );
}

/** Controles de edição de uma paleta no inspector do nó. */
export function PaletteControls({ node }: { node: CanvasNode }) {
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

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(paletteToText(swatches));
      toast.success("Paleta copiada");
    } catch {
      toast.error("Não foi possível copiar para o clipboard");
    }
  };

  const updateSwatch = (id: string, patch: Partial<PaletteColor>, label: string) => {
    commit(
      swatches.map((swatch) => (swatch.id === id ? { ...swatch, ...patch } : swatch)),
      label,
    );
  };

  return (
    <div>
      <p className="mb-1.5 mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Paleta de cores
      </p>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10.5px] text-muted-foreground">
          {swatches.length} de {PALETTE_MAX_COLORS} cores
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="xs"
            onClick={() => void copyAll()}
            disabled={swatches.length === 0}
          >
            <Copy className="h-3 w-3" /> Copiar
          </Button>
          <Button
            variant="subtle"
            size="xs"
            onClick={addColor}
            disabled={swatches.length >= PALETTE_MAX_COLORS}
          >
            <Plus className="h-3 w-3" /> Adicionar
          </Button>
        </div>
      </div>

      {swatches.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-2.5 py-3 text-center text-[11px] text-muted-foreground">
          Nenhuma cor ainda. Clique em Adicionar para começar.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {swatches.map((swatch) => (
            <PaletteRow
              key={swatch.id}
              swatch={swatch}
              onColor={(color) => updateSwatch(swatch.id, { color }, "Alterar cor da paleta")}
              onName={(name) =>
                updateSwatch(
                  swatch.id,
                  { name: name.slice(0, 48) || undefined },
                  "Editar nome da cor",
                )
              }
              onRemove={() =>
                commit(
                  swatches.filter((candidate) => candidate.id !== swatch.id),
                  "Remover cor da paleta",
                )
              }
            />
          ))}
        </ul>
      )}

      <p className="mt-2 text-[10px] leading-snug text-muted-foreground">
        Clique em uma cor no quadro para copiar o hexadecimal. Use o seletor para alterar a cor e o
        campo de texto para dar um nome.
      </p>
    </div>
  );
}
