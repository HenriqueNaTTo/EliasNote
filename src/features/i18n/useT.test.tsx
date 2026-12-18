import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore, appStore } from "@/core/store";
import { DEFAULT_SETTINGS } from "@/core/domain/constants";
import { setRuntimeLocale, t } from "@/lib/i18n";
import { SettingsDialog } from "@/features/settings/SettingsDialog";
import { useT } from "./useT";

function Probe() {
  const translate = useT();
  return <p data-testid="probe">{translate("common.cancel")}</p>;
}

function resetLocaleState() {
  setRuntimeLocale("pt");
  appStore.setState({
    settings: { ...DEFAULT_SETTINGS },
    dialog: null,
    settingsSection: "geral",
  });
}

describe("troca de idioma do aplicativo", () => {
  beforeEach(resetLocaleState);
  afterEach(resetLocaleState);

  it("re-renderiza componentes ligados ao useT e sincroniza o runtime", () => {
    render(<Probe />);
    expect(screen.getByTestId("probe")).toHaveTextContent("Cancelar");

    act(() => {
      useAppStore.getState().updateSettings({ language: "en" });
    });
    expect(screen.getByTestId("probe")).toHaveTextContent("Cancel");
    expect(t("common.cancel")).toBe("Cancel");

    act(() => {
      useAppStore.getState().updateSettings({ language: "es" });
    });
    expect(screen.getByTestId("probe")).toHaveTextContent("Cancelar");
    expect(t("common.cancel")).toBe("Cancelar");

    act(() => {
      useAppStore.getState().updateSettings({ language: "zh" });
    });
    expect(screen.getByTestId("probe")).toHaveTextContent("取消");
    expect(t("common.cancel")).toBe("取消");
  });

  it("permite escolher o idioma nas configurações e traduz o diálogo na hora", async () => {
    const user = userEvent.setup();
    appStore.setState({ dialog: "settings", settingsSection: "geral", hydrated: true });
    render(<SettingsDialog />);

    expect(screen.getByText("Configurações")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "English" }));
    expect(useAppStore.getState().settings.language).toBe("en");
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByText("Changes the language of the app interface.")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "中文" }));
    expect(useAppStore.getState().settings.language).toBe("zh");
    expect(screen.getByText("设置")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Português (Brasil)" }));
    expect(useAppStore.getState().settings.language).toBe("pt");
    expect(screen.getByText("Configurações")).toBeInTheDocument();
  });
});
