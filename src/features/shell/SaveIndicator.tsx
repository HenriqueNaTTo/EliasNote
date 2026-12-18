import { AlertCircle, CheckCircle2, Database, Loader2 } from "lucide-react";
import { useAppStore } from "@/core/store";
import { cn, timeAgo } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useT } from "@/features/i18n/useT";

export function SaveIndicator() {
  const t = useT();
  const status = useAppStore((state) => state.status);
  const lastSavedAt = useAppStore((state) => state.lastSavedAt);
  const lastError = useAppStore((state) => state.lastError);
  const storageKind = useAppStore((state) => state.storageKind);

  const label =
    status === "saving"
      ? t("shell.save.saving")
      : status === "error"
        ? t("shell.save.error")
        : lastSavedAt
          ? t("shell.save.savedAt", { time: timeAgo(lastSavedAt) })
          : t("shell.save.waiting");

  const storageLabel =
    storageKind === "sqlite"
      ? t("shell.save.storage.sqlite")
      : storageKind === "indexeddb"
        ? t("shell.save.storage.indexeddb")
        : t("shell.save.storage.memory");

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="mt-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-[10.5px] text-muted-foreground">
          {status === "error" ? (
            <AlertCircle className="h-3 w-3 text-destructive" />
          ) : status === "saving" ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
          )}
          <span className={cn("truncate", status === "error" && "text-destructive")}>{label}</span>
          <span className="ml-auto flex shrink-0 items-center gap-1 opacity-70">
            <Database className="h-3 w-3" />
            {storageKind === "sqlite"
              ? t("shell.save.badge.sqlite")
              : storageKind === "indexeddb"
                ? t("shell.save.badge.indexeddb")
                : t("shell.save.badge.memory")}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="right">
        {lastError
          ? t("shell.save.lastError", { error: lastError })
          : t("shell.save.tooltip", { storage: storageLabel })}
      </TooltipContent>
    </Tooltip>
  );
}
