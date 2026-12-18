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
import { useT } from "@/features/i18n/useT";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PaletteRowProps {
  swatch: PaletteColor;
  onColor: (color: string) => void;
  onName: (name: string) => void;
  onRemove: () => void;
}

function PaletteRow({ swatch, onColor, onName, onRemove }: PaletteRowProps) {
  const t = useT();
  const [hex, setHex] = useState(swatch.color.toUpperCase());

  useEffect(() => {
    setHex(swatch.color.toUpperCase());
  }, [swatch.color]);

  const commitHex = () => {
    const normalized = normalizePaletteHex(hex);
    if (!normalized) {
      setHex(swatch.color.toUpperCase());
      toast.error(t("inspector.palette.invalidHex"), {
        description: t("inspector.palette.invalidHexDescription"),
      });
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
        aria-label={t("inspector.palette.colorAria", { label })}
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
          aria-label={t("inspector.palette.hexAria")}
          placeholder="#RRGGBB"
          className="h-6 px-1.5 font-mono text-[10.5px]"
        />
        <Input
          value={swatch.name ?? ""}
          onChange={(event) => onName(event.target.value)}
          aria-label={t("inspector.palette.colorName")}
          placeholder={t("inspector.palette.colorName")}
          className="h-6 px-1.5 text-[10.5px]"
        />
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={t("inspector.palette.removeColorAria", { label })}
        title={t("inspector.palette.removeColorTitle")}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </li>
  );
}

/** Controles de edição de uma paleta no inspector do nó. */
export function PaletteControls({ node }: { node: CanvasNode }) {
  const t = useT();
  const updateNode = useAppStore((state) => state.updateNode);
  const swatches = node.palette ?? [];

  const commit = (palette: PaletteColor[], label = t("inspector.action.editPalette")) =>
    updateNode(node.id, { palette }, { label });

  const addColor = () => {
    if (swatches.length >= PALETTE_MAX_COLORS) return;
    const suggestion = suggestPaletteColor(swatches);
    commit(
      [...swatches, createPaletteSwatch(suggestion.color, suggestion.name)],
      t("inspector.action.addPaletteColor"),
    );
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(paletteToText(swatches));
      toast.success(t("inspector.palette.copied"));
    } catch {
      toast.error(t("inspector.copyFailed"));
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
        {t("inspector.palette.title")}
      </p>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10.5px] text-muted-foreground">
          {t("inspector.palette.count", { count: swatches.length, max: PALETTE_MAX_COLORS })}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="xs"
            onClick={() => void copyAll()}
            disabled={swatches.length === 0}
          >
            <Copy className="h-3 w-3" /> {t("common.copy")}
          </Button>
          <Button
            variant="subtle"
            size="xs"
            onClick={addColor}
            disabled={swatches.length >= PALETTE_MAX_COLORS}
          >
            <Plus className="h-3 w-3" /> {t("common.add")}
          </Button>
        </div>
      </div>

      {swatches.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-2.5 py-3 text-center text-[11px] text-muted-foreground">
          {t("inspector.palette.empty")}
        </p>
      ) : (
        <ul className="space-y-1.5">
          {swatches.map((swatch) => (
            <PaletteRow
              key={swatch.id}
              swatch={swatch}
              onColor={(color) =>
                updateSwatch(swatch.id, { color }, t("inspector.action.changePaletteColor"))
              }
              onName={(name) =>
                updateSwatch(
                  swatch.id,
                  { name: name.slice(0, 48) || undefined },
                  t("inspector.action.editPaletteColorName"),
                )
              }
              onRemove={() =>
                commit(
                  swatches.filter((candidate) => candidate.id !== swatch.id),
                  t("inspector.action.removePaletteColor"),
                )
              }
            />
          ))}
        </ul>
      )}

      <p className="mt-2 text-[10px] leading-snug text-muted-foreground">
        {t("inspector.palette.hint")}
      </p>
    </div>
  );
}
