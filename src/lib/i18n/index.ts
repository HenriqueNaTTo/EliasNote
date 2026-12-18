import { DEFAULT_LOCALE, format, type Locale } from "./locales";
import { pt } from "./messages/pt";
import { en } from "./messages/en";
import { es } from "./messages/es";
import { zh } from "./messages/zh";

export * from "./locales";

export type MessageKey = keyof typeof pt;
export type Messages = Record<MessageKey, string>;
export type TranslateParams = Record<string, string | number>;

const MESSAGES: Record<Locale, Messages> = { pt, en, es, zh };

let runtimeLocale: Locale = DEFAULT_LOCALE;

/** Mantém o idioma ativo para traduções fora de componentes React (store, domínio, eventos). */
export function setRuntimeLocale(locale: Locale): void {
  runtimeLocale = locale;
}

export function getRuntimeLocale(): Locale {
  return runtimeLocale;
}

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE];
}

export function translate(locale: Locale, key: MessageKey, params?: TranslateParams): string {
  const template = getMessages(locale)[key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? key;
  return params ? format(template, params) : template;
}

/** Traduz usando o idioma ativo no app. Em componentes React prefira `useT()`. */
export function t(key: MessageKey, params?: TranslateParams): string {
  return translate(runtimeLocale, key, params);
}
