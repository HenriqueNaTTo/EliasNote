import { useMemo } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { stripHtml } from "@/lib/utils";
import { t } from "@/lib/i18n";

marked.setOptions({ gfm: true, breaks: true });

// O editor de notas usa <span style="color: #hex"> para cor de texto. O DOMPurify
// remove estilos por padrão; este hook libera somente a declaração `color` com
// hex, descartando qualquer outra propriedade CSS.
DOMPurify.addHook("uponSanitizeAttribute", (_node, data) => {
  if (data.attrName !== "style") return;
  const color = /(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,8})\s*(?:;|$)/i.exec(data.attrValue);
  if (!color) {
    data.keepAttr = false;
    return;
  }
  data.attrValue = `color: ${color[1]}`;
});

export function renderMarkdown(source: string): string {
  if (!source || !source.trim()) return "";
  const html = marked.parse(source, { async: false }) as string;
  return DOMPurify.sanitize(html, {
    ADD_ATTR: ["target", "rel", "class", "checked", "disabled", "type", "style"],
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form"],
    FORBID_ATTR: ["onerror", "onload", "onclick"],
    // Permite links internos do EliasNote (notas/quadros importados do Obsidian).
    ALLOWED_URI_REGEXP:
      /^(?:(?:https?|mailto|tel|file|sms|data|blob|eliasnote):|[^a-z+.\-:]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
  });
}

export function markdownToPlainText(source: string): string {
  return stripHtml(renderMarkdown(source));
}

export function useRenderedMarkdown(source: string): string {
  return useMemo(() => renderMarkdown(source), [source]);
}

export interface MarkdownStats {
  words: number;
  characters: number;
}

export function markdownStats(source: string): MarkdownStats {
  const text = markdownToPlainText(source);
  const words = text.split(/\s+/).filter(Boolean).length;
  return { words, characters: text.length };
}

/** Aplica uma ação de formatação simples em uma seleção de textarea. */
export type MarkdownAction =
  | "bold"
  | "italic"
  | "strike"
  | "underline"
  | "sup"
  | "sub"
  | "color"
  | "code"
  | "heading"
  | "bullet"
  | "numbered"
  | "task"
  | "quote"
  | "link"
  | "divider";

export interface TextSelection {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

export interface TextSelectionResult {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

export interface MarkdownActionOptions {
  /** Cor em hex para a ação `color`. */
  color?: string;
}

function normalizeColor(value: string | undefined): string {
  const match = value ? /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim()) : null;
  return match ? `#${match[1]}` : "#e5484d";
}

export function applyMarkdownAction(
  state: TextSelection,
  action: MarkdownAction,
  options: MarkdownActionOptions = {},
): TextSelectionResult {
  const { value, selectionStart, selectionEnd } = state;
  const selected = value.slice(selectionStart, selectionEnd);
  const before = value.slice(0, selectionStart);
  const after = value.slice(selectionEnd);

  const wrap = (
    prefix: string,
    suffix = prefix,
    placeholder = t("nodes.mdPlaceholder.text"),
  ) => {
    // Clicar de novo no mesmo estilo remove os marcadores em volta da seleção.
    if (
      selected &&
      before.endsWith(prefix) &&
      after.startsWith(suffix)
    ) {
      return {
        value: `${before.slice(0, -prefix.length)}${selected}${after.slice(suffix.length)}`,
        selectionStart: selectionStart - prefix.length,
        selectionEnd: selectionEnd - prefix.length,
      };
    }
    const inner = selected || placeholder;
    return {
      value: `${before}${prefix}${inner}${suffix}${after}`,
      selectionStart: before.length + prefix.length,
      selectionEnd: before.length + prefix.length + inner.length,
    };
  };

  const prefixLine = (prefix: string, placeholder: string) => {
    const lineStart = before.lastIndexOf("\n") + 1;
    const lineEnd = value.indexOf("\n", selectionEnd) === -1 ? value.length : value.indexOf("\n", selectionEnd);

    if (selected.includes("\n")) {
      const block = value.slice(lineStart, selectionEnd);
      const prefixed = block
        .split("\n")
        .map((line, index) => {
          if (index === 0) return `${prefix}${line}`;
          return `${prefix.replace(/\d+\./, `${index + 1}.`)}${line}`;
        })
        .join("\n");
      return {
        value: `${value.slice(0, lineStart)}${prefixed}${value.slice(selectionEnd)}`,
        selectionStart: lineStart + prefix.length,
        selectionEnd: lineStart + prefixed.length,
      };
    }

    const currentLine = value.slice(lineStart, lineEnd);
    const insertion = !selected && currentLine.trim() === "" ? `${prefix}${placeholder}` : prefix;
    return {
      value: `${value.slice(0, lineStart)}${insertion}${value.slice(lineStart)}`,
      selectionStart: lineStart + insertion.length,
      selectionEnd: lineStart + insertion.length,
    };
  };

  switch (action) {
    case "bold":
      return wrap("**", "**", t("nodes.mdPlaceholder.bold"));
    case "italic":
      return wrap("_", "_", t("nodes.mdPlaceholder.italic"));
    case "strike":
      return wrap("~~", "~~", t("nodes.mdPlaceholder.strike"));
    case "underline":
      return wrap("<u>", "</u>", t("nodes.mdPlaceholder.underline"));
    case "sup":
      return wrap("<sup>", "</sup>", "2");
    case "sub":
      return wrap("<sub>", "</sub>", "2");
    case "color": {
      const color = normalizeColor(options.color);
      const open = `<span style="color: ${color}">`;
      if (selected) {
        const existing = /<span\s+style="color:\s*#[0-9a-f]{3,8}">\s*$/i.exec(before);
        if (existing && after.startsWith("</span>")) {
          const start = before.length - existing[0].length;
          return {
            value: `${before.slice(0, start)}${open}${selected}${after}`,
            selectionStart: start + open.length,
            selectionEnd: start + open.length + selected.length,
          };
        }
      }
      return wrap(open, "</span>", t("nodes.mdPlaceholder.color"));
    }
    case "code":
      return selected.includes("\n")
        ? wrap("```\n", "\n```", t("nodes.mdPlaceholder.code"))
        : wrap("`", "`", t("nodes.mdPlaceholder.code"));
    case "heading":
      return prefixLine("## ", t("nodes.mdPlaceholder.heading"));
    case "bullet":
      return prefixLine("- ", t("nodes.mdPlaceholder.item"));
    case "numbered":
      return prefixLine("1. ", t("nodes.mdPlaceholder.item"));
    case "task":
      return prefixLine("- [ ] ", t("nodes.mdPlaceholder.task"));
    case "quote":
      return prefixLine("> ", t("nodes.mdPlaceholder.quote"));
    case "link": {
      const label = selected || t("nodes.mdPlaceholder.link");
      return {
        value: `${before}[${label}](https://)${after}`,
        selectionStart: before.length + label.length + 3,
        selectionEnd: before.length + label.length + 11,
      };
    }
    case "divider": {
      const needsNewline = before.length > 0 && !before.endsWith("\n");
      const insertion = `${needsNewline ? "\n" : ""}---\n`;
      return {
        value: `${before}${insertion}${after}`,
        selectionStart: before.length + insertion.length,
        selectionEnd: before.length + insertion.length,
      };
    }
    default:
      return { value, selectionStart, selectionEnd };
  }
}

/** Extrai tarefas `- [ ]` de um markdown, usado pelo painel de tarefas do quadro. */
export function extractMarkdownTasks(source: string): { text: string; done: boolean }[] {
  const tasks: { text: string; done: boolean }[] = [];
  const pattern = /^\s*[-*]\s*\[( |x|X)\]\s+(.+)$/gm;
  let match: RegExpExecArray | null = null;
  while ((match = pattern.exec(source))) {
    tasks.push({ done: match[1].toLowerCase() === "x", text: match[2].trim() });
  }
  return tasks;
}
