import { toast } from "sonner";
import { useAppStore } from "@/core/store";
import type { DiagramLayoutMode } from "@/core/domain/autoLayout";
import { t } from "@/lib/i18n";

/** Executa o auto-layout do diagrama e dá retorno ao usuário. */
export function applyAutoLayout(mode: DiagramLayoutMode): void {
  const result = useAppStore.getState().autoLayout(mode);
  if (!result) {
    toast.error(t("canvas.autoLayout.nothing.title"), {
      description: t("canvas.autoLayout.nothing.description"),
    });
    return;
  }
  const count = result.count;
  toast.success(
    t(mode === "tree" ? "canvas.autoLayout.tree.title" : "canvas.autoLayout.mindmap.title"),
    {
      description: t(
        count === 1 ? "canvas.autoLayout.description.one" : "canvas.autoLayout.description.other",
        { count },
      ),
    },
  );
}
