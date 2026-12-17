import { toast } from "sonner";
import { useAppStore } from "@/core/store";
import type { DiagramLayoutMode } from "@/core/domain/autoLayout";

/** Executa o auto-layout do diagrama e dá retorno ao usuário. */
export function applyAutoLayout(mode: DiagramLayoutMode): void {
  const result = useAppStore.getState().autoLayout(mode);
  if (!result) {
    toast.error("Nada para organizar", {
      description: "Conecte pelo menos dois elementos e tente de novo.",
    });
    return;
  }
  const count = result.count;
  toast.success(
    mode === "tree" ? "Diagrama organizado em árvore" : "Diagrama organizado em mapa mental",
    {
      description: `${count} ${count === 1 ? "elemento reposicionado" : "elementos reposicionados"} · Ctrl+Z desfaz`,
    },
  );
}
