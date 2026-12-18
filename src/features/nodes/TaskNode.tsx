import { Check } from "lucide-react";
import { useAppStore } from "@/core/store";
import { useT } from "@/features/i18n/useT";
import { cn, formatDate } from "@/lib/utils";
import { priorityLabel } from "@/core/domain/constants";
import { priorityDotClass, nodeColorClass, stopDrag } from "./nodeUi";
import type { NodeProps } from "./types";

export function TaskNode({ node }: NodeProps) {
  const t = useT();
  const updateNode = useAppStore((state) => state.updateNode);
  const toggleTask = useAppStore((state) => state.toggleTask);
  const done = Boolean(node.done);

  return (
    <div
      className={cn(
        "node-surface flex h-full items-center gap-2.5 overflow-hidden rounded-none border px-3",
        nodeColorClass(node.color),
      )}
    >
      <button
        type="button"
        data-no-drag
        onPointerDown={stopDrag}
        onClick={() => toggleTask(node.id)}
        aria-label={done ? t("nodes.task.markPending") : t("nodes.task.markDone")}
        className={cn(
          "grid h-4 w-4 shrink-0 place-items-center rounded-none border transition-colors",
          done ? "border-primary bg-primary text-primary-foreground" : "border-current/30 hover:border-current/60",
        )}
      >
        {done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
      </button>

      <input
        data-no-drag
        value={node.title ?? ""}
        onChange={(event) => updateNode(node.id, { title: event.target.value }, { label: t("nodes.task.edit") })}
        onPointerDown={stopDrag}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.currentTarget.blur();
            useAppStore.getState().addNode("task", { x: node.x, y: node.y + node.h + 8 });
          }
        }}
        placeholder={t("nodes.task.placeholder")}
        className={cn(
          "node-input min-w-0 flex-1 text-[13px] font-medium placeholder:opacity-40",
          done && "line-through opacity-55",
        )}
      />

      <div className="flex shrink-0 items-center gap-1.5" data-no-drag>
        {node.due ? (
          <span className="rounded-none bg-current/10 px-1.5 py-0.5 text-[10px] font-medium opacity-80">
            {formatDate(new Date(`${node.due}T12:00:00`).getTime())}
          </span>
        ) : null}
        <span
          className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide opacity-60"
          title={t("nodes.task.priorityTitle", {
            priority: priorityLabel(node.priority ?? "medium"),
          })}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", priorityDotClass(node.priority))} />
        </span>
      </div>
    </div>
  );
}
