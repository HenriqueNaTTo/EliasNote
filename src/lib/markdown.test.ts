import { describe, expect, it } from "vitest";
import { applyMarkdownAction, extractMarkdownTasks, markdownToPlainText, markdownStats, renderMarkdown } from "./markdown";

describe("markdown", () => {
  it("renderiza formatação básica", () => {
    const html = renderMarkdown("# Título\n\nTexto **forte** e `código`.");
    expect(html).toContain("<h1>Título</h1>");
    expect(html).toContain("<strong>forte</strong>");
    expect(html).toContain("<code>código</code>");
  });

  it("remove scripts e atributos perigosos", () => {
    const html = renderMarkdown('<script>alert(1)</script><img src="x" onerror="alert(1)">');
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onerror");
    expect(html).toContain("<img");
  });

  it("mantém sobrescrito, subscrito e sublinhado", () => {
    const html = renderMarkdown("m<sup>2</sup> e H<sub>2</sub>O com <u>ênfase</u>");
    expect(html).toContain("<sup>2</sup>");
    expect(html).toContain("<sub>2</sub>");
    expect(html).toContain("<u>ênfase</u>");
  });

  it("mantém apenas a cor em estilos de texto", () => {
    const html = renderMarkdown('<span style="color: #e5484d">vermelho</span>');
    expect(html).toContain("color: #e5484d");
    expect(html).toContain("vermelho");

    const unsafe = renderMarkdown(
      '<span style="color: #e5484d; background: url(https://x.test/a.png); position: fixed">x</span>',
    );
    expect(unsafe).toContain("color: #e5484d");
    expect(unsafe).not.toContain("background");
    expect(unsafe).not.toContain("position");

    const noColor = renderMarkdown('<span style="background: red">x</span>');
    expect(noColor).not.toContain("style=");
  });

  it("extrai texto simples e estatísticas", () => {
    const markdown = "## Reunião\n\n- item um\n- **item dois**";
    expect(markdownToPlainText(markdown)).toContain("item dois");
    expect(markdownStats(markdown).words).toBeGreaterThan(3);
  });

  it("aplica negrito na seleção e reposiciona o cursor", () => {
    const result = applyMarkdownAction(
      { value: "texto importante", selectionStart: 0, selectionEnd: 5 },
      "bold",
    );
    expect(result.value).toBe("**texto** importante");
    expect(result.selectionStart).toBe(2);
    expect(result.selectionEnd).toBe(7);
  });

  it("remove o estilo quando a seleção já está formatada", () => {
    const result = applyMarkdownAction(
      { value: "um **texto** aqui", selectionStart: 5, selectionEnd: 10 },
      "bold",
    );
    expect(result.value).toBe("um texto aqui");
    expect(result.selectionStart).toBe(3);
    expect(result.selectionEnd).toBe(8);
  });

  it("aplica sublinhado, sobrescrito e subscrito", () => {
    expect(applyMarkdownAction({ value: "texto", selectionStart: 0, selectionEnd: 5 }, "underline")).toEqual({
      value: "<u>texto</u>",
      selectionStart: 3,
      selectionEnd: 8,
    });
    expect(applyMarkdownAction({ value: "x", selectionStart: 0, selectionEnd: 1 }, "sup").value).toBe("<sup>x</sup>");
    expect(applyMarkdownAction({ value: "x", selectionStart: 0, selectionEnd: 1 }, "sub").value).toBe("<sub>x</sub>");
  });

  it("aplica e troca a cor do texto", () => {
    const colored = applyMarkdownAction(
      { value: "texto", selectionStart: 0, selectionEnd: 5 },
      "color",
      { color: "#00ff00" },
    );
    expect(colored.value).toBe('<span style="color: #00ff00">texto</span>');
    expect(colored.selectionStart).toBe(29);

    const changed = applyMarkdownAction(
      { value: colored.value, selectionStart: colored.selectionStart, selectionEnd: colored.selectionEnd },
      "color",
      { color: "#112233" },
    );
    expect(changed.value).toBe('<span style="color: #112233">texto</span>');
    expect(changed.value.match(/<span/g)).toHaveLength(1);
  });

  it("prefixa listas e tarefas", () => {
    const list = applyMarkdownAction({ value: "primeiro", selectionStart: 0, selectionEnd: 0 }, "bullet");
    expect(list.value).toBe("- primeiro");
    const task = applyMarkdownAction({ value: "", selectionStart: 0, selectionEnd: 0 }, "task");
    expect(task.value).toBe("- [ ] Tarefa");
  });

  it("permite links internos do EliasNote sem perder a sanitização", () => {
    const html = renderMarkdown("[Nota](eliasnote://node/node_123) [Site](https://example.com)");
    expect(html).toContain('href="eliasnote://node/node_123"');
    expect(html).toContain('href="https://example.com"');
    expect(renderMarkdown("[x](javascript:alert(1))")).not.toContain("javascript:");
  });

  it("extrai tarefas do markdown", () => {
    expect(extractMarkdownTasks("intro\n- [x] feita\n- [ ] pendente")).toEqual([
      { text: "feita", done: true },
      { text: "pendente", done: false },
    ]);
  });
});
