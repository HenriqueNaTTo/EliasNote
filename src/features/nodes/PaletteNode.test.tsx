import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import type { CanvasNode } from "@/core/domain/types";
import { PaletteNode } from "./PaletteNode";

function setup() {
  const test = makePayload();
  const node = addNodeToPayload(test, { type: "palette", x: 0, y: 0, title: "Paleta da fase" });
  useAppStore.getState().hydrate(test.payload);
  return { test, node };
}

function Harness({ nodeId, boardId }: { nodeId: string; boardId: string }) {
  const node = useAppStore((state) => state.boards[boardId].nodes[nodeId]);
  return <PaletteNode node={node} editing={false} selected={false} />;
}

function storedNode(boardId: string, nodeId: string): CanvasNode {
  return useAppStore.getState().boards[boardId].nodes[nodeId];
}

describe("nó de paleta", () => {
  it("mostra as cores padrão e adiciona uma nova cor sugerida", async () => {
    const { test, node } = setup();
    const user = userEvent.setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    expect(screen.getByLabelText("Título da paleta")).toHaveValue("Paleta da fase");
    expect(screen.getByText("#FFBF00")).toBeInTheDocument();
    expect(screen.getByText("Manhã")).toBeInTheDocument();
    expect(screen.getByText("Coral")).toBeInTheDocument();
    expect(screen.getByText("Cobalto")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Adicionar cor/ }));
    const palette = storedNode(test.boardId, node.id).palette ?? [];
    expect(palette).toHaveLength(4);
    expect(palette[3]).toMatchObject({ color: "#1f2328", name: "Grafite" });
    expect(screen.getByText("Grafite")).toBeInTheDocument();
  });

  it("altera, remove e copia cores do cartão", async () => {
    const { test, node } = setup();
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    fireEvent.change(screen.getByLabelText("Alterar cor Manhã"), {
      target: { value: "#112233" },
    });
    expect(storedNode(test.boardId, node.id).palette?.[0].color).toBe("#112233");
    expect(screen.getByText("#112233")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remover cor Coral" }));
    expect(storedNode(test.boardId, node.id).palette).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Copiar paleta" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("#112233\n#257EF4"));
  });

  it("edita o título da paleta", async () => {
    const { test, node } = setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);
    fireEvent.change(screen.getByLabelText("Título da paleta"), {
      target: { value: "Cores do nível 1" },
    });
    expect(storedNode(test.boardId, node.id).title).toBe("Cores do nível 1");
  });
});
