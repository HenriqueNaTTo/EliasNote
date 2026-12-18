import {
  AlertTriangle,
  CheckCircle2,
  FolderOpen,
  HardDriveDownload,
  LayoutGrid,
  Lock,
  PenTool,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { t } from "@/lib/i18n";
import type { InstallOptions, SetupEnvironment } from "@/setup/api";
import {
  FeatureCard,
  FieldLabel,
  NoteRow,
  ScreenHeader,
  StageList,
  ToggleRow,
} from "@/setup/parts";
import type { SetupStage } from "@/setup/stages";
import { formatBytes } from "@/lib/utils";

export function WelcomeScreen({ env }: { env: SetupEnvironment }) {
  const updating = Boolean(env.installed);

  return (
    <div className="space-y-4">
      <ScreenHeader
        eyebrow={t(updating ? "setup.welcome.eyebrowUpdate" : "setup.welcome.eyebrowInstall")}
        title={t(updating ? "setup.welcome.titleUpdate" : "setup.welcome.titleInstall")}
        description={t("setup.welcome.description")}
      />

      <section className="rounded-xl border border-border bg-card p-5 shadow-node">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">
              {t("setup.welcome.versionReady", { version: env.version })}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {updating && env.installed
                ? t("setup.welcome.currentInstall", {
                    version: env.installed.version,
                    location: env.installed.location,
                  })
                : t("setup.welcome.noPrevious")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("setup.welcome.payloadNote", { size: formatBytes(env.payloadBytes) })}
            </p>
          </div>
          <span className="rounded-md border border-primary/25 bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary">
            {t(updating ? "setup.welcome.badgeUpdate" : "setup.welcome.badgeNew")}
          </span>
        </div>

        <div className="my-4 h-px bg-border" />

        <div className="grid gap-3 sm:grid-cols-2">
          <FeatureCard
            icon={LayoutGrid}
            title={t("setup.welcome.featureNotesTitle")}
            description={t("setup.welcome.featureNotesDescription")}
          />
          <FeatureCard
            icon={Lock}
            title={t("setup.welcome.featureLocalTitle")}
            description={t("setup.welcome.featureLocalDescription")}
          />
          <FeatureCard
            icon={PenTool}
            title={t("setup.welcome.featureCompleteTitle")}
            description={t("setup.welcome.featureCompleteDescription")}
          />
          <FeatureCard
            icon={RefreshCw}
            title={t("setup.welcome.featureUpdateTitle")}
            description={t("setup.welcome.featureUpdateDescription")}
          />
        </div>
      </section>

      <NoteRow icon={ShieldCheck}>{t("setup.welcome.localOnlyNote")}</NoteRow>
      <NoteRow icon={HardDriveDownload}>
        {t("setup.welcome.dataNoteBefore")}
        <code className="rounded bg-background/70 px-1 py-px text-[11px]">{env.dataPath}</code>
        {t("setup.welcome.dataNoteAfter")}
      </NoteRow>
    </div>
  );
}

export function OptionsScreen({
  options,
  onChange,
  onChooseFolder,
}: {
  options: InstallOptions;
  onChange: (next: InstallOptions) => void;
  onChooseFolder: () => void;
}) {
  const update = <Key extends keyof InstallOptions>(key: Key, value: InstallOptions[Key]) =>
    onChange({ ...options, [key]: value });

  return (
    <div className="space-y-4">
      <ScreenHeader
        eyebrow={t("setup.options.eyebrow")}
        title={t("setup.options.title")}
        description={t("setup.options.description")}
      />

      <section className="rounded-xl border border-border bg-card p-5 shadow-node">
        <FieldLabel hint={t("setup.options.folderHint")}>
          {t("setup.options.folderLabel")}
        </FieldLabel>
        <div className="flex gap-2">
          <Input
            aria-label={t("setup.options.folderLabel")}
            value={options.target}
            onChange={(event) => update("target", event.target.value)}
            spellCheck={false}
            className="font-mono text-[12px]"
          />
          <Button variant="outline" onClick={onChooseFolder}>
            <FolderOpen />
            {t("setup.options.chooseFolder")}
          </Button>
        </div>

        <div className="my-4 h-px bg-border" />

        <div className="divide-y divide-border">
          <ToggleRow
            label={t("setup.options.desktopShortcutLabel")}
            description={t("setup.options.desktopShortcutDescription")}
            checked={options.desktopShortcut}
            onCheckedChange={(checked) => update("desktopShortcut", checked)}
          />
          <ToggleRow
            label={t("setup.options.startMenuShortcutLabel")}
            description={t("setup.options.startMenuShortcutDescription")}
            checked={options.startMenuShortcut}
            onCheckedChange={(checked) => update("startMenuShortcut", checked)}
          />
          <ToggleRow
            label={t("setup.options.launchAfterLabel")}
            description={t("setup.options.launchAfterDescription")}
            checked={options.launchAfter}
            onCheckedChange={(checked) => update("launchAfter", checked)}
          />
        </div>
      </section>

      <NoteRow icon={ShieldCheck}>{t("setup.options.uninstallerNote")}</NoteRow>
    </div>
  );
}

export function ProgressScreen({
  title,
  description,
  stages,
  stage,
  percent,
  detail,
  done,
}: {
  title: string;
  description: string;
  stages: SetupStage[];
  stage: string;
  percent: number;
  detail: string;
  done: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div className="space-y-4">
      <ScreenHeader
        eyebrow={t(done ? "setup.progress.eyebrowDone" : "setup.progress.eyebrowRunning")}
        title={title}
        description={description}
      />

      <section className="rounded-xl border border-border bg-card p-5 shadow-node">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium">{detail}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t(done ? "setup.progress.stagesFinished" : "setup.progress.dontClose")}
            </p>
          </div>
          <span className="text-2xl font-semibold tabular-nums">{clamped}%</span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t("setup.progress.ariaLabel")}
          className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${clamped}%` }} />
        </div>

        <div className="my-4 h-px bg-border" />
        <StageList stages={stages} currentStage={stage} done={done} />
      </section>
    </div>
  );
}

export function DoneScreen({
  env,
  target,
  mode,
  onLaunch,
  onReveal,
}: {
  env: SetupEnvironment;
  target: string;
  mode: "install" | "uninstall";
  onLaunch: () => void;
  onReveal: () => void;
}) {
  const removed = mode === "uninstall";

  return (
    <div className="space-y-4">
      <ScreenHeader
        eyebrow={t("setup.done.eyebrow")}
        title={t(removed ? "setup.done.titleUninstalled" : "setup.done.titleInstalled")}
        description={t(
          removed ? "setup.done.descriptionUninstalled" : "setup.done.descriptionInstalled",
        )}
      />

      <section className="rounded-xl border border-border bg-card p-5 shadow-node">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">
              {removed
                ? t("setup.done.headingUninstalled")
                : t("setup.done.headingInstalled", { version: env.version })}
            </h2>
            <p className="mt-1 break-all text-xs leading-relaxed text-muted-foreground">{target}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {removed
                ? t("setup.done.dataKept", { path: env.dataPath })
                : t("setup.done.dataLocation", { path: env.dataPath })}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {removed ? null : (
            <Button onClick={onLaunch}>
              <CheckCircle2 />
              {t("setup.done.launch")}
            </Button>
          )}
          <Button variant="outline" onClick={onReveal}>
            <FolderOpen />
            {t("setup.done.reveal")}
          </Button>
        </div>
      </section>
    </div>
  );
}

export function UninstallScreen({
  env,
  removeData,
  onChange,
}: {
  env: SetupEnvironment;
  removeData: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="space-y-4">
      <ScreenHeader
        eyebrow={t("setup.uninstall.eyebrow")}
        title={t("setup.uninstall.title")}
        description={t("setup.uninstall.description")}
      />

      <section className="rounded-xl border border-border bg-card p-5 shadow-node">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">
              {env.installed
                ? t("setup.uninstall.installedVersion", { version: env.installed.version })
                : t("setup.uninstall.installFound")}
            </h2>
            <p className="mt-1 break-all text-xs leading-relaxed text-muted-foreground">{env.defaultTarget}</p>
          </div>
          <span className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium text-muted-foreground">
            {formatBytes(env.payloadBytes)}
          </span>
        </div>

        <div className="my-4 h-px bg-border" />

        <ToggleRow
          label={t("setup.uninstall.removeDataLabel")}
          description={t("setup.uninstall.removeDataDescription", { path: env.dataPath })}
          checked={removeData}
          onCheckedChange={onChange}
        />
      </section>

      <NoteRow icon={removeData ? AlertTriangle : Trash2}>
        {t(removeData ? "setup.uninstall.removeDataWarning" : "setup.uninstall.keepDataNote")}
      </NoteRow>
    </div>
  );
}
