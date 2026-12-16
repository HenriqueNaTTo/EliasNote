import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import type { CanvasNode } from "@/core/domain/types";
import { PaletteControls } from "./PaletteControls";

function setup() {
  const test = makePayload();
  const node = addNodeToPayload(test, { type: "palette", x: 0, y: 0, title: "Paleta" });
  useAppStore.getState().hydrate(test.payload);
  return { test, node };
}

function Harness({ nodeId, boardId }: { nodeId: string; boardId: string }) {
  const node = useAppStore((state) => state.boards[boardId].nodes[nodeId]);
  return <PaletteControls node={node} />;
}

function storedNode(boardId: string, nodeId: string): CanvasNode {
  return useAppStore.getState().boards[boardId].nodes[nodeId];
}

describe("controles de paleta no inspector", () => {
  it("adiciona, renomeia e remove cores", async () => {
    const { test, node } = setup();
    const user = userEvent.setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    expect(screen.getByText("3 de 24 cores")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Adicionar/ }));
    expect(storedNode(test.boardId, node.id).palette).toHaveLength(4);

    const names = screen.getAllByLabelText("Nome da cor");
    fireEvent.change(names[0], { target: { value: "Destaque" } });
    expect(storedNode(test.boardId, node.id).palette?.[0].name).toBe("Destaque");

    await user.click(screen.getByRole("button", { name: "Remover Coral" }));
    expect(storedNode(test.boardId, node.id).palette).toHaveLength(3);
  });

  it("aceita hexadecimal com blur e restaura valor inválido", async () => {
    const { test, node } = setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);
    const hexInputs = screen.getAllByLabelText("Hexadecimal");

    fireEvent.change(hexInputs[0], { target: { value: "#abc" } });
    fireEvent.blur(hexInputs[0]);
    expect(storedNode(test.boardId, node.id).palette?.[0].color).toBe("#aabbcc");

    fireEvent.change(hexInputs[1], { target: { value: "xyz" } });
    fireEvent.blur(hexInputs[1]);
    expect(storedNode(test.boardId, node.id).palette?.[1].color).toBe("#d42511");
    expect(hexInputs[1]).toHaveValue("#D42511");
  });

  it("copia todos os hexadecimais da paleta", async () => {
    const { test, node } = setup();
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<Harness nodeId={node.id} boardId={test.boardId} />);
    await user.click(screen.getByRole("button", { name: /Copiar/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("#FFBF00\n#D42511\n#257EF4"));
  });
});
