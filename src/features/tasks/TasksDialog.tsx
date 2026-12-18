import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, ListTodo, Search, X } from "lucide-react";
import { useAppStore } from "@/core/store";
import {
  addDaysKey,
  collectTasks,
  localDateKey,
  type TaskEntry,
} from "@/core/domain/tasks";
import { priorityLabel } from "@/core/domain/constants";
import type { Priority } from "@/core/domain/types";
import { focusNode } from "@/features/canvas/viewportActions";
import { t, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useT } from "@/features/i18n/useT";

type TaskFilter = "open" | "overdue" | "today" | "week" | "done";

const FILTERS: { id: TaskFilter; labelKey: MessageKey }[] = [
  { id: "open", labelKey: "tasks.filter.open" },
  { id: "overdue", labelKey: "tasks.filter.overdue" },
  { id: "today", labelKey: "tasks.filter.today" },
  { id: "week", labelKey: "tasks.filter.week" },
  { id: "done", labelKey: "tasks.filter.done" },
];

const MAX_VISIBLE = 200;
const SHORT_DATE = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

const PRIORITY_VARIANT: Record<Priority, "danger" | "warning" | "outline"> = {
  high: "danger",
  medium: "warning",
  low: "outline",
};

function formatDue(due: string): string {
  return SHORT_DATE.format(new Date(`${due}T12:00:00`)).replace(".", "");
}

interface DueLabel {
  text: string;
  className: string;
  dotClassName: string;
}

function dueLabel(due: string | undefined, today: string): DueLabel {
  if (!due || !/^\d{4}-\d{2}-\d{2}$/.test(due)) {
    return {
      text: t("tasks.due.none"),
      className: "text-muted-foreground",
      dotClassName: "bg-muted-foreground/40",
    };
  }
  if (due < today) {
    return {
      text: t("tasks.due.overdue", { date: formatDue(due) }),
      className: "text-destructive",
      dotClassName: "bg-destructive",
    };
  }
  if (due === today) {
    return {
      text: t("tasks.due.today"),
      className: "text-amber-600 dark:text-amber-400",
      dotClassName: "bg-amber-500",
    };
  }
  if (due === addDaysKey(today, 1)) {
    return {
      text: t("tasks.due.tomorrow"),
      className: "text-muted-foreground",
      dotClassName: "bg-muted-foreground/60",
    };
  }
  return {
    text: formatDue(due),
    className: "text-muted-foreground",
    dotClassName: "bg-muted-foreground/60",
  };
}

/** Ordena a linha do tempo: prazos do mais próximo ao mais distante; sem prazo ao final. */
function compareTimeline(a: TaskEntry, b: TaskEntry): number {
  if (a.done !== b.done) return a.done ? 1 : -1;
  if (a.done) return b.updatedAt - a.updatedAt;
  if (a.due !== b.due) {
    if (!a.due) return 1;
    if (!b.due) return -1;
    return a.due.localeCompare(b.due);
  }
  const priority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  if (priority !== 0) return priority;
  return a.title.localeCompare(b.title);
}

function matchesFilter(task: TaskEntry, filter: TaskFilter): boolean {
  if (filter === "done") return task.done;
  if (task.done) return false;
  if (filter === "open") return true;
  if (filter === "week") return task.bucket === "today" || task.bucket === "week";
  return task.bucket === filter;
}

function TaskCard({
  task,
  today,
  onOpen,
  onToggle,
}: {
  task: TaskEntry;
  today: string;
  onOpen: (task: TaskEntry) => void;
  onToggle: (task: TaskEntry) => void;
}) {
  const t = useT();
  const due = dueLabel(task.due, today);
  const boardPath = `${task.workspaceName} / ${task.path.join(" / ")}`;
  return (
    <li className="shrink-0">
      <article
        className={cn(
          "group flex h-72 w-48 flex-col rounded-xl border p-3 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md",
          task.done ? "border-border/70 bg-muted/30" : "border-border bg-card",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <span
            className={cn(
              "flex min-w-0 items-center gap-1.5 text-[11px] font-medium",
              due.className,
            )}
          >
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", due.dotClassName)} aria-hidden="true" />
            <span className="truncate">{due.text}</span>
          </span>
          <button
            type="button"
            onClick={() => onToggle(task)}
            aria-label={
              task.done
                ? t("tasks.card.reopenAria", { title: task.title })
                : t("tasks.card.completeAria", { title: task.title })
            }
            aria-pressed={task.done}
            className={cn(
              "grid h-[18px] w-[18px] shrink-0 place-items-center rounded border transition-colors",
              task.done
                ? "border-transparent bg-emerald-500 text-white hover:bg-emerald-600"
                : "border-border bg-background text-transparent hover:border-primary hover:bg-primary/10",
            )}
          >
            <Check className="h-3 w-3" strokeWidth={3} />
          </button>
        </div>

        <Badge
          variant={PRIORITY_VARIANT[task.priority]}
          className="mt-2 w-fit shrink-0 px-1.5 py-0 text-[9px]"
        >
          {priorityLabel(task.priority)}
        </Badge>

        <button
          type="button"
          onClick={() => onOpen(task)}
          className="mt-2 flex min-h-0 min-w-0 flex-1 flex-col rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <span
            className={cn(
              "line-clamp-4 w-full break-words text-[13px] font-medium leading-snug",
              task.done && "text-muted-foreground line-through",
            )}
          >
            {task.title}
          </span>
          <span className="mt-auto flex items-end gap-1.5 pt-2 text-[10px] text-muted-foreground">
            <span className="line-clamp-2 min-w-0 flex-1 break-words" title={boardPath}>
              {boardPath}
            </span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-foreground" />
          </span>
        </button>
      </article>
    </li>
  );
}

export function TasksDialog() {
  const t = useT();
  const open = useAppStore((state) => state.dialog === "tasks");
  const close = useAppStore((state) => state.closeDialog);
  const boards = useAppStore((state) => state.boards);
  const workspaces = useAppStore((state) => state.workspaces);
  const openBoard = useAppStore((state) => state.openBoard);
  const toggleTask = useAppStore((state) => state.toggleTask);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("open");
  const today = localDateKey();
  const scrollerRef = useRef<HTMLDivElement>(null);

  const tasks = useMemo(
    () => (open ? collectTasks(boards, workspaces, today) : []),
    [open, boards, workspaces, today],
  );

  const counts = useMemo<Record<TaskFilter, number>>(() => {
    const openTasks = tasks.filter((task) => !task.done);
    return {
      open: openTasks.length,
      overdue: openTasks.filter((task) => task.bucket === "overdue").length,
      today: openTasks.filter((task) => task.bucket === "today").length,
      week: openTasks.filter((task) => task.bucket === "today" || task.bucket === "week").length,
      done: tasks.filter((task) => task.done).length,
    };
  }, [tasks]);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    return tasks
      .filter((task) => {
        if (!matchesFilter(task, filter)) return false;
        if (!normalizedQuery) return true;
        return `${task.title} ${task.workspaceName} ${task.path.join(" ")}`
          .toLowerCase()
          .includes(normalizedQuery);
      })
      .sort(compareTimeline);
  }, [tasks, filter, normalizedQuery]);

  const visible = filtered.slice(0, MAX_VISIBLE);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setFilter("open");
    }
  }, [open]);

  // Converte a roda vertical em rolagem horizontal na linha do tempo.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!open || !scroller) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (scroller.scrollWidth <= scroller.clientWidth) return;
      event.preventDefault();
      scroller.scrollLeft += event.deltaY;
    };
    scroller.addEventListener("wheel", onWheel, { passive: false });
    return () => scroller.removeEventListener("wheel", onWheel);
  }, [open, visible.length]);

  const openTask = (task: TaskEntry) => {
    openBoard(task.boardId);
    requestAnimationFrame(() => focusNode(task.id));
    close();
  };

  const timelineLabel =
    filter === "done" ? t("tasks.timeline.done") : t("tasks.timeline.upcoming");

  return (
    <Dialog open={open} onOpenChange={(value) => (value ? undefined : close())}>
      <DialogContent className="top-[8%] max-w-4xl translate-y-0 gap-0 overflow-hidden p-0">
        <div className="flex items-start gap-3 border-b border-border px-4 py-3 pr-10">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <ListTodo className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <DialogTitle className="text-sm">{t("tasks.dialog.title")}</DialogTitle>
            <DialogDescription>
              {t("tasks.dialog.description")}
            </DialogDescription>
          </div>
        </div>

        <div className="border-b border-border px-4 py-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("tasks.search.placeholder")}
              aria-label={t("tasks.search.aria")}
              className="h-8 pl-8 pr-8 text-xs"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("tasks.search.clearAria")}
                className="absolute right-2 top-1/2 grid h-4 w-4 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>
        </div>

        <div
          className="flex items-center gap-1 overflow-x-auto border-b border-border px-4 py-1.5 scrollbar-thin"
          role="toolbar"
          aria-label={t("tasks.search.aria")}
        >
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={cn(
                "flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                filter === item.id
                  ? "bg-primary/12 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {t(item.labelKey)}
              <span
                className={cn(
                  "rounded-full px-1 text-[9px] tabular-nums",
                  filter === item.id ? "bg-primary/15" : "bg-muted text-muted-foreground",
                )}
              >
                {counts[item.id]}
              </span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-1.5 px-4 py-12 text-center">
            <ListTodo className="h-5 w-5 text-muted-foreground/60" />
            <p className="text-xs font-medium">
              {normalizedQuery
                ? t("tasks.empty.search")
                : filter === "done"
                  ? t("tasks.empty.done")
                  : filter === "open"
                    ? t("tasks.empty.open")
                    : t("tasks.empty.filter")}
            </p>
            <p className="max-w-xs text-[10.5px] text-muted-foreground">
              {t("tasks.empty.hintBefore")} <kbd className="rounded border border-border px-1">T</kbd>{" "}
              {t("tasks.empty.hintAfter")}
            </p>
          </div>
        ) : (
          <div
            ref={scrollerRef}
            className="overflow-x-auto overscroll-x-contain px-4 py-3 scrollbar-thin"
          >
            <ol aria-label={timelineLabel} className="flex w-max items-stretch gap-3">
              {visible.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  today={today}
                  onOpen={openTask}
                  onToggle={(item) => toggleTask(item.id)}
                />
              ))}
            </ol>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2 text-[10px] text-muted-foreground">
          <span>
            {filtered.length > MAX_VISIBLE
              ? t("tasks.footer.showing", { visible: MAX_VISIBLE, total: filtered.length })
              : t(
                  filtered.length === 1 ? "tasks.footer.countOne" : "tasks.footer.countOther",
                  { count: filtered.length },
                )}
          </span>
          <span className="hidden sm:inline">{t("tasks.footer.hint")}</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
