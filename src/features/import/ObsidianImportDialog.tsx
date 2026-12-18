import { useEffect, useRef, useState } from "react";
import { AlertCircle, FolderOpen, Loader2, RefreshCw, Upload, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/core/store";
import { saveAttachment, readFileAsText } from "@/core/media/attachments";
import { isTauriRuntime } from "@/core/persistence/adapter";
import {
  isIgnoredVaultPath,
  mimeForVaultPath,
  parseVaultEntries,
  vaultExtension,
} from "@/core/import/obsidianParser";
import { createVaultPlan } from "@/core/import/obsidianPlan";
import {
  importAttachmentFromNativePath,
  pickVaultFolder,
  scanVaultFolder,
  vaultNameFromPath,
} from "@/core/import/vaultPlatform";
import type { VaultEntry, VaultModel } from "@/core/import/vaultTypes";
import { formatBytes, uid } from "@/lib/utils";
import { useT } from "@/features/i18n/useT";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const MAX_FILES = 20_000;
const MAX_TEXT_BYTES = 8 * 1024 * 1024;
const TEXT_EXTENSIONS = new Set(["md", "markdown", "canvas", "excalidraw"]);

interface Progress {
  done: number;
  total: number;
  label: string;
}

/** Importa um cofre Obsidian (pasta com Markdown, canvas e anexos). */
export function ObsidianImportDialog() {
  const t = useT();
  const open = useAppStore((state) => state.dialog === "obsidian");
  const close = useAppStore((state) => state.closeDialog);
  const importVault = useAppStore((state) => state.importVault);
  const [model, setModel] = useState<VaultModel | null>(null);
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [vaultName, setVaultName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [includeUnreferenced, setIncludeUnreferenced] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanTruncated, setScanTruncated] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const readToken = useRef(0);

  useEffect(() => {
    if (!open) {
      readToken.current += 1;
      setModel(null);
      setEntries([]);
      setError(null);
      setBusy(false);
      setProgress(null);
      setScanTruncated(false);
      return;
    }
    const input = inputRef.current;
    if (!input) return;
    input.setAttribute("webkitdirectory", "");
    input.setAttribute("directory", "");
    input.setAttribute("mozdirectory", "");
  }, [open]);

  const loadNativeVault = async (root: string) => {
    const token = ++readToken.current;
    setBusy(true);
    setError(null);
    setModel(null);
    setEntries([]);
    setScanTruncated(false);
    try {
      const { entries: scanned, truncated } = await scanVaultFolder(root);
      if (token !== readToken.current) return;
      const rootName = vaultNameFromPath(root);
      const parsed = parseVaultEntries(scanned, rootName);
      if (parsed.notes.length + parsed.canvases.length + parsed.drawings.length === 0) {
        setError(t("import.obsidian.error.noContentRoot"));
        return;
      }
      setEntries(scanned);
      setModel(parsed);
      setVaultName(rootName);
      setWorkspaceName(t("import.obsidian.workspaceName", { name: rootName }));
      setScanTruncated(truncated);
      if (truncated) {
        toast.warning(t("import.obsidian.warning.truncatedTitle"), {
          description: t("import.obsidian.warning.truncatedDescription"),
        });
      }
    } catch (scanError) {
      setError(
        scanError instanceof Error
          ? scanError.message
          : typeof scanError === "string"
            ? scanError
            : t("import.obsidian.error.readVault"),
      );
    } finally {
      if (token === readToken.current) {
        setBusy(false);
        setProgress(null);
      }
    }
  };

  const chooseFolder = async () => {
    if (isTauriRuntime()) {
      setError(null);
      try {
        const selected = await pickVaultFolder();
        if (selected) await loadNativeVault(selected);
      } catch (dialogError) {
        setError(
          dialogError instanceof Error
            ? dialogError.message
            : typeof dialogError === "string"
              ? dialogError
              : t("import.obsidian.error.openPicker"),
        );
      }
      return;
    }
    inputRef.current?.click();
  };

  const handleFiles = async (fileList: FileList) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    if (files.length > MAX_FILES) {
      setError(t("import.obsidian.error.tooManyFiles", { count: files.length, limit: MAX_FILES }));
      return;
    }

    const token = ++readToken.current;
    setBusy(true);
    setError(null);
    setModel(null);
    setEntries([]);
    setScanTruncated(false);

    const rootName = files[0].webkitRelativePath?.split("/")[0] || t("import.vault.fallbackName");
    const parsedEntries: VaultEntry[] = [];
    let done = 0;

    try {
      for (const file of files) {
        done += 1;
        if (done % 25 === 0) {
          setProgress({ done, total: files.length, label: t("import.obsidian.progress.readingFiles") });
        }
        if (token !== readToken.current) return;

        const relative = file.webkitRelativePath
          ? file.webkitRelativePath.split("/").slice(1).join("/")
          : file.name;
        if (!relative || isIgnoredVaultPath(relative)) continue;
        if (file.size === 0 && TEXT_EXTENSIONS.has(vaultExtension(relative))) continue;

        let text: string | undefined;
        if (TEXT_EXTENSIONS.has(vaultExtension(relative))) {
          if (file.size > MAX_TEXT_BYTES) continue;
          try {
            text = await readFileAsText(file);
          } catch {
            continue;
          }
        }

        parsedEntries.push({
          path: relative,
          name: file.name,
          size: file.size,
          mime: file.type || mimeForVaultPath(relative),
          text,
          file,
        });
      }
      if (token !== readToken.current) return;

      const parsed = parseVaultEntries(parsedEntries, rootName);
      if (parsed.notes.length + parsed.canvases.length + parsed.drawings.length === 0) {
        setError(t("import.obsidian.error.noContent"));
        return;
      }
      setEntries(parsedEntries);
      setModel(parsed);
      setVaultName(rootName);
      setWorkspaceName(t("import.obsidian.workspaceName", { name: rootName }));
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : t("import.obsidian.error.readFolder"));
    } finally {
      if (token === readToken.current) {
        setBusy(false);
        setProgress(null);
      }
    }
  };

  const runImport = async () => {
    if (!model) return;
    setBusy(true);
    setError(null);
    try {
      const attachmentPaths = new Set(model.referencedAttachments);
      if (includeUnreferenced) {
        for (const attachment of model.attachments) attachmentPaths.add(attachment.path);
      }
      const byPath = new Map(entries.map((entry) => [entry.path, entry]));
      const attachmentIds: Record<string, string> = {};
      const total = attachmentPaths.size;
      let done = 0;

      for (const path of attachmentPaths) {
        done += 1;
        setProgress({ done, total, label: t("import.obsidian.progress.savingAttachments") });
        const entry = byPath.get(path);
        if (!entry) continue;
        if (entry.file) {
          const meta = await saveAttachment(entry.file);
          attachmentIds[path] = meta.id;
        } else if (entry.nativePath) {
          const id = uid("att");
          await importAttachmentFromNativePath({
            id,
            name: entry.name,
            mime: entry.mime,
            sourcePath: entry.nativePath,
          });
          attachmentIds[path] = id;
        }
      }

      const plan = createVaultPlan(model, {
        workspaceName: workspaceName.trim() || t("import.obsidian.workspaceName", { name: vaultName }),
        rootBoardTitle: vaultName,
        attachmentIds,
        includeUnreferencedAttachments: includeUnreferenced,
      });
      const workspaceId = importVault(plan);
      if (!workspaceId) throw new Error(t("import.obsidian.error.createWorkspace"));
      useAppStore.getState().bumpAttachments();

      const { stats } = plan;
      toast.success(t("import.obsidian.toast.successTitle"), {
        description: t("import.obsidian.toast.successDescription", {
          notes: stats.notes,
          canvases: stats.canvases,
          drawings: stats.drawings,
          attachments: stats.attachments,
        }),
      });
      close();
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : t("import.obsidian.error.importVault"));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(value) => (value ? undefined : close())}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="h-4 w-4 text-primary" /> {t("import.obsidian.title")}
          </DialogTitle>
          <DialogDescription>{t("import.obsidian.description")}</DialogDescription>
        </DialogHeader>

        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(event) => {
            const files = event.target.files;
            event.target.value = "";
            if (files && files.length > 0) void handleFiles(files);
          }}
        />

        {!model ? (
          <button
            type="button"
            onClick={() => void chooseFolder()}
            disabled={busy}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-8 text-center transition-colors hover:bg-accent/40 disabled:opacity-60"
          >
            {busy ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <p className="text-xs font-medium">
                  {progress
                    ? t("import.obsidian.progress.label", {
                        label: progress.label,
                        done: progress.done,
                        total: progress.total,
                      })
                    : t("import.obsidian.progress.readingVault")}
                </p>
              </>
            ) : (
              <>
                <FolderOpen className="h-7 w-7 text-muted-foreground" />
                <p className="text-sm font-medium">{t("import.obsidian.picker.choose")}</p>
                <p className="max-w-sm text-[11px] leading-relaxed text-muted-foreground">
                  {isTauriRuntime()
                    ? t("import.obsidian.picker.nativeHint")
                    : t("import.obsidian.picker.browserHint")}
                </p>
                <span className="mt-1 text-[10px] text-muted-foreground">
                  {t("import.obsidian.picker.ignored")}
                </span>
              </>
            )}
          </button>
        ) : null}

        {model ? (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              <Metric label={t("import.obsidian.metric.notes")} value={model.notes.length} />
              <Metric label={t("import.obsidian.metric.folders")} value={model.folders.length} />
              <Metric label={t("import.obsidian.metric.canvases")} value={model.canvases.length} />
              <Metric label={t("import.obsidian.metric.drawings")} value={model.drawings.length} />
              <Metric label={t("import.obsidian.metric.attachments")} value={model.attachments.length} />
              <Metric
                label={t("import.obsidian.metric.referencedAttachments")}
                value={model.referencedAttachments.length}
              />
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium">
                    {vaultName}
                    <span className="ml-2 font-normal text-muted-foreground">
                      {model.skipped.length > 0
                        ? t("import.obsidian.summary.skipped", { count: model.skipped.length })
                        : t("import.obsidian.summary.read")}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {t("import.obsidian.summary.cataloged", {
                      count: entries.length,
                      size: formatBytes(entries.reduce((sum, entry) => sum + entry.size, 0)),
                    })}
                  </p>
                </div>
                <Button variant="ghost" size="xs" onClick={() => void chooseFolder()} disabled={busy}>
                  <RefreshCw className="h-3 w-3" /> {t("import.obsidian.picker.change")}
                </Button>
              </div>
              {model.unresolvedLinks > 0 ? (
                <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-amber-700 dark:text-amber-400">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {t("import.obsidian.summary.unresolved", { count: model.unresolvedLinks })}
                </p>
              ) : null}
              {scanTruncated ? (
                <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-amber-700 dark:text-amber-400">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {t("import.obsidian.summary.truncated")}
                </p>
              ) : null}
              {model.warnings.length > 0 ? (
                <ul className="mt-2 space-y-0.5 text-[10px] text-muted-foreground">
                  {model.warnings.slice(0, 3).map((warning, index) => (
                    <li key={index} className="truncate">
                      {warning}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="obsidian-workspace">{t("import.obsidian.workspaceNameLabel")}</Label>
                <Input
                  id="obsidian-workspace"
                  value={workspaceName}
                  onChange={(event) => setWorkspaceName(event.target.value)}
                  className="h-8 text-xs"
                />
              </div>
              <div className="flex items-end justify-between gap-2 pb-1">
                <div>
                  <p className="text-[11px] font-medium">{t("import.obsidian.unreferenced.title")}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {t("import.obsidian.unreferenced.description")}
                  </p>
                </div>
                <Switch checked={includeUnreferenced} onCheckedChange={setIncludeUnreferenced} />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline">{t("import.obsidian.badge.folders")}</Badge>
              <Badge variant="outline">{t("import.obsidian.badge.wikilinks")}</Badge>
              <Badge variant="outline">{t("import.obsidian.badge.canvas")}</Badge>
              <Badge variant="outline">{t("import.obsidian.badge.attachments")}</Badge>
            </div>

            <p className="text-[10px] leading-relaxed text-muted-foreground">
              {t("import.obsidian.notes")}
            </p>
          </div>
        ) : null}

        {error ? (
          <p className="flex items-start gap-1.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-[11px] text-destructive">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        ) : null}

        {busy && progress ? (
          <div className="space-y-1">
            <p className="text-[10px] text-muted-foreground">
              {t("import.obsidian.progress.label", {
                label: progress.label,
                done: progress.done,
                total: progress.total,
              })}
            </p>
            <div className="h-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${Math.round((progress.done / Math.max(1, progress.total)) * 100)}%` }}
              />
            </div>
          </div>
        ) : null}

        <Separator />

        <DialogFooter className="items-center justify-between gap-2 sm:justify-between">
          <span className="text-[10px] text-muted-foreground">
            {model
              ? t("import.obsidian.footer.ready", {
                  count: model.notes.length + model.canvases.length + model.drawings.length,
                })
              : t("import.obsidian.footer.none")}
          </span>
          <div className="flex gap-1.5">
            <Button variant="ghost" onClick={close}>
              {t("common.cancel")}
            </Button>
            <Button onClick={() => void runImport()} disabled={!model || busy}>
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {t("import.obsidian.footer.import")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-muted/60 px-2 py-1.5 text-center">
      <p className="text-[13px] font-semibold tabular-nums">{value}</p>
      <p className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}
