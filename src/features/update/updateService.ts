import { useEffect, useSyncExternalStore } from "react";
import { isTauriRuntime } from "@/core/persistence/adapter";
import { openExternal } from "@/lib/platform";
import { t } from "@/lib/i18n";
import { isNewerVersion } from "./version";

export const REPOSITORY = "HenriqueNaTTo/EliasNote";
export const LATEST_RELEASE_API = `https://api.github.com/repos/${REPOSITORY}/releases/latest`;
export const RELEASES_PAGE = `https://github.com/${REPOSITORY}/releases`;
const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

export interface UpdateAsset {
  name: string;
  url: string;
  size: number;
}

export interface UpdateInfo {
  /** Versão sem o prefixo `v`. */
  version: string;
  /** Tag original da release (ex.: `v0.2.0`). */
  tag: string;
  name: string;
  url: string;
  publishedAt: string | null;
  assets: UpdateAsset[];
}

export type UpdateStatus = "idle" | "checking" | "up-to-date" | "available" | "downloading" | "error";

export interface UpdateState {
  status: UpdateStatus;
  currentVersion: string | null;
  info: UpdateInfo | null;
  error: string | null;
}

interface ReleasePayload {
  tag_name?: string;
  name?: string;
  html_url?: string;
  published_at?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: {
    name?: string;
    browser_download_url?: string;
    size?: number;
  }[];
}

let state: UpdateState = { status: "idle", currentVersion: null, info: null, error: null };
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function publish(patch: Partial<UpdateState>): void {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getUpdateState(): UpdateState {
  return state;
}

let cachedAppVersion: string | null = null;

/** Versão do app: `getVersion()` no desktop e o `package.json` injetado no navegador. */
export async function resolveAppVersion(): Promise<string> {
  if (cachedAppVersion) return cachedAppVersion;
  if (isTauriRuntime()) {
    try {
      const { getVersion } = await import("@tauri-apps/api/app");
      cachedAppVersion = await getVersion();
      return cachedAppVersion;
    } catch {
      /* segue para o fallback */
    }
  }
  cachedAppVersion = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "0.0.0";
  return cachedAppVersion;
}

/** Lê a release mais recente publicada no GitHub (ignora rascunhos). */
export async function fetchLatestRelease(): Promise<UpdateInfo | null> {
  const response = await fetch(LATEST_RELEASE_API, {
    headers: { Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(t("update.error.githubStatus", { status: response.status }));
  const payload = (await response.json()) as ReleasePayload;
  const tag = payload.tag_name?.trim();
  if (!tag || payload.draft) return null;
  return {
    tag,
    version: tag.replace(/^v/i, ""),
    name: payload.name?.trim() || tag,
    url: payload.html_url || RELEASES_PAGE,
    publishedAt: payload.published_at ?? null,
    assets: (payload.assets ?? []).flatMap((asset) => {
      const name = asset.name?.trim();
      const url = asset.browser_download_url?.trim();
      if (!name || !url) return [];
      return [{ name, url, size: Number(asset.size) || 0 }];
    }),
  };
}

export type UpdatePlatform = "windows" | "macos" | "linux";

/** Detecta a plataforma pelo user agent; suficiente para escolher o instalador. */
export function detectUpdatePlatform(
  userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "",
): UpdatePlatform {
  if (/windows/i.test(userAgent)) return "windows";
  if (/macintosh|mac os x/i.test(userAgent)) return "macos";
  return "linux";
}

/** Escolhe o instalador da release compatível com a plataforma atual. */
export function selectInstallerAsset(
  info: UpdateInfo,
  platform: UpdatePlatform = detectUpdatePlatform(),
): UpdateAsset | null {
  const find = (...patterns: RegExp[]) =>
    info.assets.find((asset) => patterns.some((pattern) => pattern.test(asset.name))) ?? null;

  if (platform === "windows") {
    return find(/setup\.exe$/i, /\.exe$/i) ?? find(/\.msi$/i);
  }
  if (platform === "macos") {
    return find(/\.dmg$/i);
  }
  return find(/\.AppImage$/i) ?? find(/\.deb$/i) ?? find(/\.rpm$/i);
}

/** Consulta o GitHub e atualiza o estado global (uma requisição por vez). */
export async function checkForUpdates(options: { force?: boolean } = {}): Promise<void> {
  if (inFlight) return inFlight;
  if (!options.force && state.status === "checking") return;

  inFlight = (async () => {
    publish({ status: "checking", error: null });
    try {
      const currentVersion = await resolveAppVersion();
      const latest = await fetchLatestRelease();
      if (latest && isNewerVersion(latest.version, currentVersion)) {
        publish({ status: "available", currentVersion, info: latest, error: null });
      } else {
        publish({ status: "up-to-date", currentVersion, info: null, error: null });
      }
    } catch (error) {
      publish({
        status: "error",
        error: error instanceof Error ? error.message : String(error),
        info: null,
      });
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

let installInFlight: Promise<void> | null = null;

/**
 * Baixa o instalador da release atual e o abre com o programa padrão do sistema.
 * No navegador (sem Tauri), abre o download direto no navegador.
 */
export async function installUpdate(): Promise<void> {
  if (installInFlight) return installInFlight;
  const info = state.info;
  if (!info) throw new Error(t("update.error.noneAvailable"));
  const asset = selectInstallerAsset(info);
  if (!asset) {
    throw new Error(t("update.error.noCompatibleAsset"));
  }

  installInFlight = (async () => {
    publish({ status: "downloading", error: null });
    try {
      if (isTauriRuntime()) {
        const { invoke } = await import("@tauri-apps/api/core");
        await invoke<string>("download_update_installer", {
          tag: info.tag,
          asset: asset.name,
        });
      } else {
        await openExternal(asset.url);
      }
      publish({ status: "available", error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      // Mantém a atualização disponível para o usuário tentar de novo.
      publish({ status: "available", error: message });
      throw error instanceof Error ? error : new Error(message);
    } finally {
      installInFlight = null;
    }
  })();

  return installInFlight;
}

/** Estado da verificação (compartilhado entre todos os componentes). */
export function useUpdate(): UpdateState {
  return useSyncExternalStore(subscribe, getUpdateState, getUpdateState);
}

/** Dispara a verificação ao montar e repete a cada 6 horas. */
export function useUpdateCheck(): void {
  useEffect(() => {
    if (import.meta.env.MODE === "test") return;
    void checkForUpdates();
    const timer = window.setInterval(() => void checkForUpdates(), CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);
}
