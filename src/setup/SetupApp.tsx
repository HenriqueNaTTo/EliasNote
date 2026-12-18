import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  getRuntimeLocale,
  setRuntimeLocale,
  translate,
  type Locale,
  type MessageKey,
  type TranslateParams,
} from "@/lib/i18n";
import { tauriSetupApi } from "@/setup/api";
import type { InstallOptions, SetupApi, SetupEnvironment, SetupProgress } from "@/setup/api";
import { LocalNote, ScreenHeader, Sidebar, TopBar } from "@/setup/parts";
import type { StepDescriptor, SetupStep } from "@/setup/parts";
import { DoneScreen, OptionsScreen, ProgressScreen, UninstallScreen, WelcomeScreen } from "@/setup/Screens";
import { INSTALL_STAGES, UNINSTALL_STAGES, initialProgress } from "@/setup/stages";

type Phase =
  | "loading"
  | "welcome"
  | "options"
  | "installing"
  | "done"
  | "confirm-uninstall"
  | "uninstalling"
  | "error";

const THEME_KEY = "eliasnote-setup-theme";

const INSTALL_STEPS: { id: SetupStep; labelKey: MessageKey }[] = [
  { id: "welcome", labelKey: "setup.steps.welcome" },
  { id: "options", labelKey: "setup.steps.options" },
  { id: "installation", labelKey: "setup.steps.installation" },
  { id: "done", labelKey: "setup.steps.done" },
];

const UNINSTALL_STEPS: { id: SetupStep; labelKey: MessageKey }[] = [
  { id: "welcome", labelKey: "setup.steps.remove" },
  { id: "done", labelKey: "setup.steps.done" },
];

const describeError = (cause: unknown): string => {
  if (typeof cause === "string") return cause;
  if (cause instanceof Error) return cause.message;
  return translate(getRuntimeLocale(), "setup.error.unexpected");
};

export function SetupApp({ api = tauriSetupApi }: { api?: SetupApi }) {
  const [locale, setLocale] = useState<Locale>("pt");
  setRuntimeLocale(locale);
  const t = useMemo(
    () => (key: MessageKey, params?: TranslateParams) => translate(locale, key, params),
    [locale],
  );
  const [env, setEnv] = useState<SetupEnvironment | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });
  const [progress, setProgress] = useState<SetupProgress>(initialProgress);
  const [options, setOptions] = useState<InstallOptions>({
    target: "",
    desktopShortcut: true,
    startMenuShortcut: true,
    launchAfter: true,
  });
  const [removeData, setRemoveData] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      /* preferência só vale nesta sessão */
    }
  }, [dark]);

  useEffect(() => {
    let cancelled = false;
    api
      .environment()
      .then((environment) => {
        if (cancelled) return;
        setEnv(environment);
        setOptions((current) => ({ ...current, target: environment.defaultTarget }));
        setPhase(environment.mode === "uninstall" ? "confirm-uninstall" : "welcome");
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(describeError(cause));
        setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, [api]);

  useEffect(() => {
    let active = true;
    let stop: (() => void) | undefined;
    api
      .onProgress((payload) => {
        if (active) setProgress(payload);
      })
      .then((unlisten) => {
        if (active) stop = unlisten;
        else unlisten();
      })
      .catch(() => undefined);
    return () => {
      active = false;
      stop?.();
    };
  }, [api]);

  const mode = env?.mode ?? "install";
  const uninstallMode = mode === "uninstall";

  const closeWindow = useCallback(() => {
    void api.close().catch(() => undefined);
  }, [api]);

  const startInstall = useCallback(async () => {
    setError(null);
    setPhase("installing");
    setProgress({ stage: "prepare", percent: 0, detail: t("setup.progress.installStart") });
    try {
      await api.install(options);
      setProgress((current) => ({
        ...current,
        stage: "finish",
        percent: 100,
        detail: t("setup.progress.installDone"),
      }));
      setPhase("done");
    } catch (cause) {
      setError(describeError(cause));
      setPhase("error");
    }
  }, [api, options, t]);

  const startUninstall = useCallback(async () => {
    if (!env) return;
    setError(null);
    setPhase("uninstalling");
    setProgress({ stage: "shortcuts", percent: 0, detail: t("setup.progress.uninstallStart") });
    try {
      await api.uninstall({ target: env.defaultTarget, removeData });
      setProgress((current) => ({
        ...current,
        stage: "finish",
        percent: 100,
        detail: t("setup.progress.uninstallDone"),
      }));
      setPhase("done");
    } catch (cause) {
      setError(describeError(cause));
      setPhase("error");
    }
  }, [api, env, removeData, t]);

  const chooseFolder = useCallback(async () => {
    try {
      const selected = await api.chooseDirectory(options.target);
      if (selected) setOptions((current) => ({ ...current, target: selected }));
    } catch {
      /* usuário cancelou */
    }
  }, [api, options.target]);

  const currentStep: SetupStep =
    phase === "done"
      ? "done"
      : phase === "options"
        ? "options"
        : phase === "installing"
          ? "installation"
          : phase === "uninstalling"
            ? uninstallMode
              ? "welcome"
              : "installation"
            : phase === "error" && !uninstallMode
              ? "options"
              : "welcome";

  const steps: StepDescriptor[] = (uninstallMode ? UNINSTALL_STEPS : INSTALL_STEPS).map(
    (step) => ({ id: step.id, label: t(step.labelKey) }),
  );

  const canInstall = options.target.trim().length > 0;

  const content = () => {
    if (phase === "loading" || !env) {
      return (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 size-4 animate-spin" />
          {t("setup.loading.preparing")}
        </div>
      );
    }

    if (phase === "installing" || phase === "uninstalling") {
      return (
        <ProgressScreen
          title={t(
            uninstallMode ? "setup.progress.uninstallTitle" : "setup.progress.installTitle",
          )}
          description={t(
            uninstallMode
              ? "setup.progress.uninstallDescription"
              : "setup.progress.installDescription",
          )}
          stages={uninstallMode ? UNINSTALL_STAGES : INSTALL_STAGES}
          stage={progress.stage}
          percent={progress.percent}
          detail={progress.detail}
          done={progress.percent >= 100}
        />
      );
    }

    if (phase === "done") {
      return (
        <DoneScreen
          env={env}
          target={uninstallMode ? env.installed?.location ?? env.defaultTarget : options.target}
          mode={mode}
          onLaunch={() => void api.launch(options.target).catch(() => undefined)}
          onReveal={() =>
            void api.reveal(uninstallMode ? env.defaultTarget : options.target).catch(() => undefined)
          }
        />
      );
    }

    if (phase === "confirm-uninstall") {
      return <UninstallScreen env={env} removeData={removeData} onChange={setRemoveData} />;
    }

    if (phase === "welcome") {
      return <WelcomeScreen env={env} />;
    }

    if (phase === "options") {
      return <OptionsScreen options={options} onChange={setOptions} onChooseFolder={() => void chooseFolder()} />;
    }

    return (
      <div className="space-y-4">
        <ScreenHeader
          eyebrow={t("setup.error.eyebrow")}
          title={t("setup.error.title")}
          description={t("setup.error.description")}
        />
        <section className="rounded-xl border border-destructive/30 bg-card p-5 shadow-node">
          <p className="text-sm font-medium text-destructive">
            {error ?? t("setup.error.fallback")}
          </p>
        </section>
      </div>
    );
  };

  const footer = () => {
    if (phase === "loading" || phase === "installing" || phase === "uninstalling") {
      return (
        <>
          <p className="text-xs text-muted-foreground">
            {phase === "loading"
              ? t("setup.footer.reading")
              : t("setup.progress.dontClose")}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={closeWindow} disabled={phase !== "loading"}>
              {t("setup.footer.cancel")}
            </Button>
            <Button disabled>
              <Loader2 className="animate-spin" />
              {t(uninstallMode ? "setup.footer.removing" : "setup.footer.installing")}
            </Button>
          </div>
        </>
      );
    }

    if (phase === "done") {
      return (
        <>
          <p className="text-xs text-muted-foreground">
            {t(
              uninstallMode
                ? "setup.footer.uninstallerRemoved"
                : "setup.footer.shortcutsCreated",
            )}
          </p>
          <Button onClick={closeWindow}>{t("setup.footer.close")}</Button>
        </>
      );
    }

    if (phase === "confirm-uninstall") {
      return (
        <>
          <p className="text-xs text-muted-foreground">{t("setup.footer.uninstallWarning")}</p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={closeWindow}>
              {t("setup.footer.cancel")}
            </Button>
            <Button variant="destructive" onClick={() => void startUninstall()}>
              {t("setup.footer.removeApp")}
            </Button>
          </div>
        </>
      );
    }

    if (phase === "error") {
      return (
        <>
          <p className="text-xs text-muted-foreground">{t("setup.footer.errorHint")}</p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={closeWindow}>
              {t("setup.footer.close")}
            </Button>
            <Button onClick={() => setPhase(uninstallMode ? "confirm-uninstall" : "options")}>
              {t("setup.footer.back")}
            </Button>
          </div>
        </>
      );
    }

    if (phase === "options") {
      return (
        <>
          <p className="text-xs text-muted-foreground">{t("setup.footer.noAdmin")}</p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setPhase("welcome")}>
              {t("setup.footer.back")}
            </Button>
            <Button onClick={() => void startInstall()} disabled={!canInstall}>
              {t("setup.footer.installApp")}
            </Button>
          </div>
        </>
      );
    }

    return (
      <>
        <p className="text-xs text-muted-foreground">{t("setup.footer.welcomeHint")}</p>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={closeWindow}>
            {t("setup.footer.cancel")}
          </Button>
          <Button onClick={() => setPhase("options")}>{t("setup.footer.continue")}</Button>
        </div>
      </>
    );
  };

  return (
    <div className="flex h-full flex-col bg-background text-foreground">
      <TopBar
        version={env?.version ?? "0.2.0"}
        dark={dark}
        locale={locale}
        onLocaleChange={setLocale}
        onToggleTheme={() => setDark((current) => !current)}
        onClose={closeWindow}
      />
      <div className="flex min-h-0 flex-1">
        <Sidebar steps={steps} current={currentStep} footer={<LocalNote />} />
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-8 py-6">
            <div className="mx-auto w-full max-w-[660px]">{content()}</div>
          </div>
          <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-border bg-background px-8 py-3.5">
            {footer()}
          </footer>
        </main>
      </div>
    </div>
  );
}
