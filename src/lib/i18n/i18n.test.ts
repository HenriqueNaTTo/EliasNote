import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  LOCALES,
  getMessages,
  isLocale,
  setRuntimeLocale,
  t,
  translate,
  type Locale,
  type MessageKey,
} from "@/lib/i18n";

const PLACEHOLDER = /\{(\w+)\}/g;

function placeholders(template: string): string[] {
  return Array.from(template.matchAll(PLACEHOLDER), (match) => match[1]).sort();
}

const LOCALE_IDS: Locale[] = ["pt", "en", "es", "zh"];

describe("i18n do aplicativo", () => {
  it("registra os quatro idiomas com o português como padrão", () => {
    expect(DEFAULT_LOCALE).toBe("pt");
    expect(LOCALES.map((entry) => entry.id)).toEqual(LOCALE_IDS);
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("es")).toBe(true);
    expect(isLocale("zh")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(null)).toBe(false);
  });

  it("mantém as mesmas chaves e placeholders nos quatro idiomas", () => {
    const ptMessages = getMessages("pt");
    const ptKeys = Object.keys(ptMessages).sort() as MessageKey[];
    expect(ptKeys.length).toBeGreaterThan(1000);
    expect(Object.keys(ptMessages).every((key) => key.includes("."))).toBe(true);

    for (const locale of LOCALE_IDS) {
      const messages = getMessages(locale);
      expect(Object.keys(messages).sort()).toEqual(ptKeys);
      for (const key of ptKeys) {
        const value = messages[key];
        expect(value.trim().length, `${locale}:${key}`).toBeGreaterThan(0);
        expect(placeholders(value), `${locale}:${key}`).toEqual(placeholders(ptMessages[key]));
      }
    }
  });

  it("interpola parâmetros e usa fallback para idioma desconhecido", () => {
    expect(translate("en", "common.cancel")).toBe("Cancel");
    expect(translate("es", "common.cancel")).toBe("Cancelar");
    expect(translate("zh", "common.cancel")).toBe("取消");
    expect(translate("pt", "canvas.transfer.toast.moved", { title: "Plano" })).toBe(
      'Movido para "Plano"',
    );
    expect(translate("en", "canvas.transfer.toast.moved", { title: "Plan" })).toBe('Moved to "Plan"');
    expect(translate("fr" as Locale, "common.cancel")).toBe("Cancelar");
  });

  it("traduz com o idioma ativo de runtime", () => {
    setRuntimeLocale("pt");
    expect(t("common.save")).toBe("Salvar");
    setRuntimeLocale("en");
    expect(t("common.save")).toBe("Save");
    setRuntimeLocale("es");
    expect(t("common.save")).toBe("Guardar");
    setRuntimeLocale("zh");
    expect(t("common.save")).toBe("保存");
    setRuntimeLocale(DEFAULT_LOCALE);
    expect(t("common.save")).toBe("Salvar");
  });
});
