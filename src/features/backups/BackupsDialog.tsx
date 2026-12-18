import { useCallback, useEffect, useState } from "react";
import { Archive, Database, HardDrive, RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/core/store";
import { persistenceService } from "@/core/persistence/persistenceService";
import { formatBytes, formatDateTime, timeAgo } from "@/lib/utils";
import type { BackupInfo } from "@/core/domain/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { useT } from "@/features/i18n/useT";

export function BackupsDialog() {
  const t = useT();
  const open = useAppStore((state) => state.dialog === "backups");
  const close = useAppStore((state) => state.closeDialog);
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [restoreId, setRestoreId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const storageKind = useAppStore((state) => state.storageKind);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setBackups(await persistenceService.listBackups());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) void refresh();
  }, [open, refresh]);

  const create = async () => {
    setCreating(true);
    try {
      const info = await persistenceService.createBackup();
      if (info) {
        toast.success(t("backups.toast.created"), { description: `${formatBytes(info.size)} · ${formatDateTime(info.createdAt)}` });
        await refresh();
      }
    } catch (error) {
      toast.error(t("backups.toast.createError"), { description: String(error) });
    } finally {
      setCreating(false);
    }
  };

  const restore = async () => {
    if (!restoreId) return;
    try {
      const ok = await persistenceService.restoreFromBackup(restoreId);
      if (ok) {
        toast.success(t("backups.toast.restored"), { description: t("backups.toast.restoredDescription") });
        await refresh();
      } else {
        toast.error(t("backups.toast.invalid"));
      }
    } finally {
      setRestoreId(null);
    }
  };

  const remove = async () => {
    if (!deleteId) return;
    await persistenceService.deleteBackup(deleteId);
    setDeleteId(null);
    await refresh();
    toast.success(t("backups.toast.deleted"));
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(value) => (value ? undefined : close())}>
        <DialogContent className="max-w-2xl gap-0 p-0">
          <DialogHeader className="border-b border-border px-5 py-4">
            <DialogTitle className="flex items-center gap-2">
              <Archive className="h-4 w-4 text-primary" /> {t("backups.dialog.title")}
            </DialogTitle>
            <DialogDescription>
              {t("backups.dialog.description", {
                storage:
                  storageKind === "sqlite"
                    ? "SQLite"
                    : storageKind === "indexeddb"
                      ? "IndexedDB"
                      : t("backups.storage.memory"),
              })}
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-1.5 border-b border-border px-4 py-2">
            <Button size="sm" onClick={() => void create()} disabled={creating}>
              <HardDrive className="h-3.5 w-3.5" /> {creating ? t("backups.action.creating") : t("backups.action.createNow")}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw className="h-3.5 w-3.5" /> {t("backups.action.refresh")}
            </Button>
            <span className="ml-auto text-[10px] text-muted-foreground">{t("backups.count", { count: backups.length })}</span>
          </div>

          <div className="scrollbar-thin max-h-[52vh] overflow-y-auto p-3">
            {backups.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <Database className="h-6 w-6 text-muted-foreground/60" />
                <p className="text-xs text-muted-foreground">{t("backups.empty")}</p>
                <Button size="xs" variant="subtle" onClick={() => void create()}>
                  {t("backups.action.createFirst")}
                </Button>
              </div>
            ) : (
              <div className="space-y-1.5">
                {backups.map((backup, index) => (
                  <div
                    key={backup.id}
                    className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                      <Archive className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[12px] font-medium">{backup.label}</p>
                        {index === 0 ? <Badge variant="success">{t("backups.latest")}</Badge> : null}
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        {formatDateTime(backup.createdAt)} · {timeAgo(backup.createdAt)} · {formatBytes(backup.size)}
                      </p>
                    </div>
                    <Button size="xs" variant="outline" onClick={() => setRestoreId(backup.id)}>
                      <RotateCcw className="h-3 w-3" /> {t("backups.action.restore")}
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={t("backups.deleteAria")}
                      onClick={() => setDeleteId(backup.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(restoreId)}
        onOpenChange={(value) => (value ? undefined : setRestoreId(null))}
        title={t("backups.confirm.restoreTitle")}
        description={t("backups.confirm.restoreDescription")}
        confirmLabel={t("backups.confirm.restoreLabel")}
        onConfirm={() => void restore()}
      />
      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(value) => (value ? undefined : setDeleteId(null))}
        title={t("backups.confirm.deleteTitle")}
        description={t("backups.confirm.deleteDescription")}
        confirmLabel={t("backups.confirm.deleteLabel")}
        destructive
        onConfirm={() => void remove()}
      />
    </>
  );
}
