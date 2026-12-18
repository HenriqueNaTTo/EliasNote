import { toast } from "sonner";
import { useAppStore } from "@/core/store";
import { activeBoard } from "@/core/store/helpers";
import { t } from "@/lib/i18n";

/**
 * Duplica a seleção com feedback visível. O store ignora elementos bloqueados
 * silenciosamente; aqui explicamos o motivo e confirmamos quando a cópia é criada.
 */
export function duplicateSelection(ids?: string[]): number {
  const state = useAppStore.getState();
  const board = activeBoard(state);
  const selected = ids ?? state.selection;
  if (!board || selected.length === 0) {
    toast.info(t("canvas.duplicate.selectOne"));
    return 0;
  }

  const unlocked = selected.filter((id) => board.nodes[id] && !board.nodes[id].locked);
  if (unlocked.length === 0) {
    toast.warning(t("canvas.duplicate.none.title"), {
      description: t("canvas.duplicate.none.description"),
    });
    return 0;
  }

  const before = Object.keys(board.nodes).length;
  state.duplicateNodes(unlocked);
  const target = activeBoard(useAppStore.getState());
  const count = target ? Object.keys(target.nodes).length - before : 0;
  if (count === 0) {
    toast.error(t("canvas.duplicate.error.title"));
    return 0;
  }

  toast.success(
    count === 1
      ? t("canvas.duplicate.success.one")
      : t("canvas.duplicate.success.other", { count }),
    {
      id: "duplicate-selection",
      description: t("canvas.duplicate.success.description"),
    },
  );
  return count;
}
