import { describe, expect, it } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import { SketchDialog } from "./SketchDialog";

describe("editor de desenho no diálogo", () => {
  function openDrawing() {
    const test = makePayload();
    const drawing = addNodeToPayload(test, { type: "drawing", x: 0, y: 0, title: "Desenho" });
    useAppStore.getState().hydrate(test.payload);
    act(() => useAppStore.getState().openSketch(drawing.id));
    render(<SketchDialog />);
    return { test, drawing };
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
});
