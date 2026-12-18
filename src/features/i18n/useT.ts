import { useMemo } from "react";
import { useAppStore } from "@/core/store";
import { setRuntimeLocale, translate, type Locale, type MessageKey, type TranslateParams } from "@/lib/i18n";

export type TranslateFn = (key: MessageKey, params?: TranslateParams) => string;

/**
 * Devolve a função de tradução do idioma escolhido nas configurações.
 * Assina `settings.language`, então o componente re-renderiza ao trocar o idioma.
 */
export function useT(): TranslateFn {
  const locale = useAppStore((state) => state.settings.language);
  setRuntimeLocale(locale);
  return useMemo<TranslateFn>(() => (key, params) => translate(locale, key, params), [locale]);
}

export function useAppLocale(): Locale {
  return useAppStore((state) => state.settings.language);
}
