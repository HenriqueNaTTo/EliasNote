import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import type { CanvasNode } from "@/core/domain/types";
import { TableControls } from "./TableControls";

function setup() {
  const test = makePayload();
  const node = addNodeToPayload(test, { type: "table", x: 0, y: 0, title: "Tabela" });
  useAppStore.getState().hydrate(test.payload);
  return { test, node };
}

function Harness({ nodeId, boardId }: { nodeId: string; boardId: string }) {
  const node = useAppStore((state) => state.boards[boardId].nodes[nodeId]);
  return <TableControls node={node} />;
}

function storedNode(boardId: string, nodeId: string): CanvasNode {
  return useAppStore.getState().boards[boardId].nodes[nodeId];
}

describe("controles de tabela no inspector", () => {
  it("adiciona linhas e colunas e mostra a contagem", async () => {
    const { test, node } = setup();
    const user = userEvent.setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    expect(screen.getByText(/3 linhas · 3 de 12 colunas/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Adicionar linha" }));
    expect(storedNode(test.boardId, node.id).table?.rows).toHaveLength(4);
    expect(screen.getByText(/4 linhas · 3 de 12 colunas/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Adicionar coluna" }));
    expect(storedNode(test.boardId, node.id).table?.columns).toHaveLength(4);
  });

  it("renomeia e remove colunas", async () => {
    const { test, node } = setup();
    const user = userEvent.setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    fireEvent.change(screen.getByLabelText("Nome da coluna 1"), {
      target: { value: "Item" },
    });
    expect(storedNode(test.boardId, node.id).table?.columns[0].name).toBe("Item");

    await user.click(screen.getByRole("button", { name: "Remover coluna Coluna 2" }));
    const table = storedNode(test.boardId, node.id).table;
    expect(table?.columns.map((column) => column.name)).toEqual(["Item", "Coluna 3"]);
  });

  it("copia a tabela como TSV e limpa células preenchidas", async () => {
    const test = makePayload();
    const node = addNodeToPayload(test, {
      type: "table",
      x: 0,
      y: 0,
      title: "Tabela",
      table: {
        columns: [
          { id: "c1", name: "Item" },
          { id: "c2", name: "Dano" },
        ],
        rows: [{ id: "r1", cells: { c1: "Espada", c2: "8" } }],
      },
    });
    useAppStore.getState().hydrate(test.payload);
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    await user.click(screen.getByRole("button", { name: /Copiar/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("Item\tDano\nEspada\t8"));

    await user.click(screen.getByRole("button", { name: "Limpar células" }));
    expect(storedNode(test.boardId, node.id).table?.rows[0].cells).toEqual({ c1: "", c2: "" });
  });
});
