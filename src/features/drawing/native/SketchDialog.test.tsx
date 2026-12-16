import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import { SketchDialog } from "./SketchDialog";

vi.mock("./sketchImages", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./sketchImages")>();
  return {
    ...actual,
    prepareSketchImage: vi.fn(async () => ({
      src: "data:image/png;base64,AAAA",
      width: 200,
      height: 100,
      mime: "image/png",
    })),
  };
});

function dispatchPaste(clipboardData: unknown) {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: clipboardData });
  window.dispatchEvent(event);
}

describe("editor de desenho no diálogo", () => {
  function openDrawing() {
    const test = makePayload();
    const drawing = addNodeToPayload(test, { type: "drawing", x: 0, y: 0, title: "Desenho" });
    useAppStore.getState().hydrate(test.payload);
    act(() => useAppStore.getState().openSketch(drawing.id));
    const view = render(<SketchDialog />);
    return { test, drawing, ...view };
  }

  it("cria uma caixa de texto com a ferramenta Texto", async () => {
    openDrawing();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Texto" }));
    const svg = document.querySelector("svg.touch-none");
    expect(svg).not.toBeNull();
    fireEvent.pointerDown(svg as SVGSVGElement, { button: 0, clientX: 80, clientY: 60, pointerId: 3 });
    fireEvent.pointerUp(svg as SVGSVGElement, { clientX: 80, clientY: 60, pointerId: 3 });

    expect(screen.getByLabelText("Editar texto do desenho")).toBeInTheDocument();
  });

  it("altera a cor de fundo do quadro pelo color rect", async () => {
    const { test, drawing } = openDrawing();
    fireEvent.change(screen.getByLabelText("Cor do fundo do desenho"), {
      target: { value: "#112233" },
    });

    await waitFor(
      () => {
        expect(useAppStore.getState().boards[test.boardId].nodes[drawing.id].sketch?.background).toBe(
          "#112233",
        );
      },
      { timeout: 3000 },
    );
  });

  it("cola imagem do clipboard no desenho e salva no nó", async () => {
    const { test, drawing } = openDrawing();
    const file = new File(["x"], "captura.png", { type: "image/png" });
    dispatchPaste({
      getData: () => "",
      items: [{ kind: "file", type: "image/png", getAsFile: () => file }],
      files: [],
    });

    expect(await screen.findByText("1 elemento")).toBeInTheDocument();
    await waitFor(
      () => {
        const elements =
          useAppStore.getState().boards[test.boardId].nodes[drawing.id].sketch?.elements ?? [];
        const image = elements.find((element) => element.kind === "image");
        expect(image?.kind === "image" && image.src).toBe("data:image/png;base64,AAAA");
      },
      { timeout: 3000 },
    );
  });

  it("insere imagem pelo seletor de arquivo", async () => {
    openDrawing();
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).not.toBeNull();
    const file = new File(["x"], "foto.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(await screen.findByText("1 elemento")).toBeInTheDocument();
  });

  it("desfaz a edição de texto em uma única etapa", async () => {
    openDrawing();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Texto" }));
    const svg = document.querySelector("svg.touch-none") as SVGSVGElement;
    fireEvent.pointerDown(svg, { button: 0, clientX: 80, clientY: 60, pointerId: 3 });
    fireEvent.pointerUp(svg, { clientX: 80, clientY: 60, pointerId: 3 });
    const textarea = screen.getByLabelText("Editar texto do desenho");
    fireEvent.change(textarea, { target: { value: "Diagrama" } });
    fireEvent.keyDown(textarea, { key: "Enter" });

    expect(screen.getByText("1 elemento")).toBeInTheDocument();
    const undo = screen.getByRole("button", { name: "Desfazer" });
    expect(undo).toBeEnabled();
    await user.click(undo);
    expect(screen.getByText("0 elementos")).toBeInTheDocument();
  });

  it("move a seleção com as setas e limpa a seleção com Esc antes de fechar", async () => {
    const { test, drawing } = openDrawing();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Retângulo" }));
    const svg = document.querySelector("svg.touch-none") as SVGSVGElement;
    fireEvent.pointerDown(svg, { button: 0, clientX: 100, clientY: 100, pointerId: 4 });
    fireEvent.pointerMove(svg, { clientX: 220, clientY: 180, pointerId: 4 });
    fireEvent.pointerUp(svg, { clientX: 220, clientY: 180, pointerId: 4 });
    expect(screen.getByText("1 elemento")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    await waitFor(
      () => {
        const elements =
          useAppStore.getState().boards[test.boardId].nodes[drawing.id].sketch?.elements ?? [];
        const shape = elements[0];
        expect(shape?.kind === "rect" && shape.rect.x).toBe(41);
      },
      { timeout: 3000 },
    );

    expect(screen.getByRole("button", { name: "Excluir seleção" })).toBeEnabled();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Excluir seleção" })).toBeDisabled();
    expect(screen.getByLabelText("Título do desenho")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(useAppStore.getState().dialog).toBeNull());
  });

  it("oferece controles de imagem, opacidade, texto e camadas", () => {
    openDrawing();
    expect(screen.getByRole("button", { name: "Inserir imagem" })).toBeInTheDocument();
    expect(screen.getByLabelText("Opacidade")).toBeInTheDocument();
    expect(screen.getByLabelText("Tamanho do texto")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Trazer para frente" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Enviar para trás" })).toBeDisabled();
  });
});
