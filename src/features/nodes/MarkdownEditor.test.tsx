import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, createEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { MarkdownEditor } from "./MarkdownEditor";

function renderEditor(value: string, onChange = vi.fn()) {
  const result = render(
    <TooltipProvider>
      <MarkdownEditor value={value} onChange={onChange} autoFocus ariaLabel="Conteúdo da nota" />
    </TooltipProvider>,
  );
  return { ...result, onChange };
}

describe("editor de notas com live preview", () => {
  it("renderiza markdown formatado e esconde a marcação fora da linha ativa", () => {
    const { container } = renderEditor("# Título\n\nTexto **forte** e `código`");
    const editor = screen.getByRole("textbox", { name: "Conteúdo da nota" });
    expect(editor).toHaveTextContent("Título");
    expect(editor).toHaveTextContent("forte");
    expect(editor).not.toHaveTextContent("# Título");
    expect(container.querySelector(".cm-md-heading")).not.toBeNull();
    expect(container.querySelector(".cm-md-strong")).not.toBeNull();
    expect(container.querySelector(".cm-md-code")).not.toBeNull();
  });

  it("mostra a marcação da linha onde o cursor está", () => {
    const { container } = renderEditor("# Título");
    const headingLine = container.querySelector(".cm-md-heading");
    expect(headingLine?.textContent).toContain("# Título");
  });

  it("aplica formatação pela barra inferior", async () => {
    const user = userEvent.setup();
    const { onChange } = renderEditor("Texto");
    await user.click(screen.getByRole("button", { name: "Negrito" }));
    expect(onChange).toHaveBeenCalled();
    expect(String(onChange.mock.calls.at(-1)?.[0])).toContain("**negrito**");
  });

  it("aplica cor ao texto pela barra inferior e renderiza a cor no preview", () => {
    const { onChange, container } = renderEditor("Texto");
    fireEvent.change(screen.getByLabelText("Cor do texto"), {
      target: { value: "#00ff00" },
    });
    expect(String(onChange.mock.calls.at(-1)?.[0])).toContain('<span style="color: #00ff00">');
    expect(container.querySelector(".cm-md-color")).not.toBeNull();
  });

  it("deixa o menu nativo de ortografia abrir no clique direito", () => {
    const onContextMenu = vi.fn();
    const { container } = render(
      <div onContextMenu={onContextMenu}>
        <TooltipProvider>
          <MarkdownEditor value="Texto com errro" onChange={vi.fn()} ariaLabel="Conteúdo da nota" />
        </TooltipProvider>
      </div>,
    );
    const editor = screen.getByRole("textbox", { name: "Conteúdo da nota" });
    const event = createEvent.contextMenu(editor);
    fireEvent(editor, event);

    expect(event.defaultPrevented).toBe(false);
    expect(onContextMenu).not.toHaveBeenCalled();
    expect(container.querySelector(".cm-content")?.getAttribute("spellcheck")).toBe("true");
  });

  it("não abre o menu de contexto do cartão dentro do editor", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div>
            <TooltipProvider>
              <MarkdownEditor value="Texto com errro" onChange={vi.fn()} ariaLabel="Conteúdo da nota" />
            </TooltipProvider>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Menu do cartão</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );

    const editor = screen.getByRole("textbox", { name: "Conteúdo da nota" });
    const event = createEvent.contextMenu(editor);
    fireEvent(editor, event);

    expect(event.defaultPrevented).toBe(false);
    expect(screen.queryByText("Menu do cartão")).not.toBeInTheDocument();
  });

  it("colore o texto de uma linha inativa no preview", () => {
    const { container } = renderEditor(
      '<span style="color: #e5484d">vermelho</span>\n\nfim',
    );
    const colored = container.querySelector(".cm-md-color");
    expect(colored).not.toBeNull();
    expect(colored?.getAttribute("style")).toContain("color");
    expect(colored?.textContent).toBe("vermelho");
  });

  it("conclui uma tarefa pelo checkbox do preview", async () => {
    const user = userEvent.setup();
    const { onChange, container } = renderEditor("- [ ] tarefa\n\nfim");
    const checkbox = container.querySelector<HTMLInputElement>(".cm-md-checkbox");
    expect(checkbox).not.toBeNull();
    expect(screen.getByRole("button", { name: "Tarefa" })).toBeInTheDocument();
    await user.click(checkbox as HTMLInputElement);
    expect(String(onChange.mock.calls.at(-1)?.[0])).toContain("- [x] tarefa");
  });

  it("sincroniza alterações externas do conteúdo", () => {
    const onChange = vi.fn();
    const { rerender, container } = render(
      <TooltipProvider>
        <MarkdownEditor value="Primeiro" onChange={onChange} ariaLabel="Conteúdo da nota" />
      </TooltipProvider>,
    );
    expect(container.textContent).toContain("Primeiro");
    rerender(
      <TooltipProvider>
        <MarkdownEditor value="Segundo texto" onChange={onChange} ariaLabel="Conteúdo da nota" />
      </TooltipProvider>,
    );
    expect(container.textContent).toContain("Segundo texto");
  });
});
