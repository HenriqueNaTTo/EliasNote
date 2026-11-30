import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkForUpdates,
  getUpdateState,
  resolveAppVersion,
  selectInstallerAsset,
  type UpdateInfo,
} from "./updateService";

function mockRelease(payload: unknown, ok = true, status = 200) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok,
      status,
      json: async () => payload,
    }),
  );
}

function releaseInfo(assetNames: string[]): UpdateInfo {
  return {
    tag: "v99.0.0",
    version: "99.0.0",
    name: "EliasNote v99.0.0",
    url: "https://github.com/HenriqueNaTTo/EliasNote/releases/tag/v99.0.0",
    publishedAt: null,
    assets: assetNames.map((name) => ({
      name,
      url: `https://github.com/HenriqueNaTTo/EliasNote/releases/download/v99.0.0/${name}`,
      size: 100,
    })),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("verificação de atualizações", () => {
  it("detecta uma release mais nova que a versão instalada", async () => {
    mockRelease({
      tag_name: "v99.0.0",
      name: "EliasNote v99.0.0",
      html_url: "https://github.com/HenriqueNaTTo/EliasNote/releases/tag/v99.0.0",
      published_at: "2026-01-01T00:00:00Z",
      assets: [
        {
          name: "EliasNote_99.0.0_x64-setup.exe",
          browser_download_url: "https://github.com/HenriqueNaTTo/EliasNote/releases/download/v99.0.0/EliasNote_99.0.0_x64-setup.exe",
          size: 1234,
        },
      ],
    });

    await checkForUpdates({ force: true });
    const state = getUpdateState();

    expect(state.status).toBe("available");
    expect(state.info?.version).toBe("99.0.0");
    expect(state.info?.url).toContain("/releases/tag/v99.0.0");
    expect(state.info?.assets).toEqual([
      {
        name: "EliasNote_99.0.0_x64-setup.exe",
        url: "https://github.com/HenriqueNaTTo/EliasNote/releases/download/v99.0.0/EliasNote_99.0.0_x64-setup.exe",
        size: 1234,
      },
    ]);
    expect(state.currentVersion).toBe(await resolveAppVersion());
  });

  it("mantém o estado de atualizado quando a release é igual ou anterior", async () => {
    mockRelease({ tag_name: "v0.0.0", html_url: "https://github.com/HenriqueNaTTo/EliasNote/releases" });

    await checkForUpdates({ force: true });
    expect(getUpdateState().status).toBe("up-to-date");
    expect(getUpdateState().info).toBeNull();
  });

  it("ignora rascunhos", async () => {
    mockRelease({ tag_name: "v99.0.0", draft: true });

    await checkForUpdates({ force: true });
    expect(getUpdateState().status).toBe("up-to-date");
  });

  it("registra erro sem quebrar quando o GitHub falha", async () => {
    mockRelease({}, false, 500);

    await checkForUpdates({ force: true });
    const state = getUpdateState();
    expect(state.status).toBe("error");
    expect(state.error).toContain("500");
    expect(state.info).toBeNull();
  });

  it("escolhe o instalador compatível com cada plataforma", () => {
    const assets = [
      "EliasNote_99.0.0_amd64.AppImage",
      "EliasNote_99.0.0_amd64.deb",
      "EliasNote_99.0.0_x64-setup.exe",
      "EliasNote_99.0.0_x64_en-US.msi",
      "EliasNote_99.0.0_universal.dmg",
    ];
    const info = releaseInfo(assets);

    expect(selectInstallerAsset(info, "windows")?.name).toBe("EliasNote_99.0.0_x64-setup.exe");
    expect(selectInstallerAsset(info, "macos")?.name).toBe("EliasNote_99.0.0_universal.dmg");
    expect(selectInstallerAsset(info, "linux")?.name).toBe("EliasNote_99.0.0_amd64.AppImage");
    expect(selectInstallerAsset(releaseInfo(["EliasNote_99.0.0_x64_en-US.msi"]), "windows")?.name).toBe(
      "EliasNote_99.0.0_x64_en-US.msi",
    );
    expect(selectInstallerAsset(releaseInfo(["README.md"]), "linux")).toBeNull();
  });
});
