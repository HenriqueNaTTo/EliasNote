export type Locale = "pt" | "en" | "es" | "zh";

export const DEFAULT_LOCALE: Locale = "pt";

export interface LocaleEntry {
  id: Locale;
  /** Nome do idioma na própria língua. */
  label: string;
  short: string;
  htmlLang: string;
}

export const LOCALES: LocaleEntry[] = [
  { id: "pt", label: "Português (Brasil)", short: "PT", htmlLang: "pt-BR" },
  { id: "en", label: "English", short: "EN", htmlLang: "en" },
  { id: "es", label: "Español", short: "ES", htmlLang: "es" },
  { id: "zh", label: "中文", short: "ZH", htmlLang: "zh-CN" },
];

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && LOCALES.some((entry) => entry.id === value);
}

export function getLocaleEntry(locale: Locale): LocaleEntry {
  return LOCALES.find((entry) => entry.id === locale) ?? LOCALES[0];
}

/** Substitui `{chave}` pelos valores informados. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
