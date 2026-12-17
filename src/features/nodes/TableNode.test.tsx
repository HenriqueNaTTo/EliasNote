import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import type { CanvasNode } from "@/core/domain/types";
import { TableNode } from "./TableNode";

function setup() {
  const test = makePayload();
  const node = addNodeToPayload(test, { type: "table", x: 0, y: 0, title: "Balanceamento" });
  useAppStore.getState().hydrate(test.payload);
  return { test, node };
}

function Harness({ nodeId, boardId }: { nodeId: string; boardId: string }) {
  const node = useAppStore((state) => state.boards[boardId].nodes[nodeId]);
  return <TableNode node={node} editing={false} selected={false} />;
}

function storedNode(boardId: string, nodeId: string): CanvasNode {
  return useAppStore.getState().boards[boardId].nodes[nodeId];
}

describe("nó de tabela", () => {
  it("mostra a grade padrão e edita título, célula e nome de coluna", async () => {
    const { test, node } = setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    expect(screen.getByLabelText("Título da tabela")).toHaveValue("Balanceamento");
    expect(screen.getByLabelText("Nome da coluna 1")).toHaveValue("Coluna 1");
    expect(screen.getByLabelText("Coluna 1, linha 1")).toBeInTheDocument();
    expect(screen.getByText("3×3")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Título da tabela"), {
      target: { value: "Balanceamento da fase" },
    });
    expect(storedNode(test.boardId, node.id).title).toBe("Balanceamento da fase");

    fireEvent.change(screen.getByLabelText("Coluna 1, linha 1"), {
      target: { value: "Espada" },
    });
    let table = storedNode(test.boardId, node.id).table!;
    expect(table.rows[0].cells[table.columns[0].id]).toBe("Espada");

    fireEvent.change(screen.getByLabelText("Nome da coluna 1"), {
      target: { value: "Item" },
    });
    table = storedNode(test.boardId, node.id).table!;
    expect(table.columns[0].name).toBe("Item");
    expect(table.rows[0].cells[table.columns[0].id]).toBe("Espada");
    expect(screen.getByLabelText("Item, linha 1")).toHaveValue("Espada");
  });

  it("move o foco para a linha de baixo com Enter", () => {
    const { test, node } = setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);
    const firstCell = screen.getByLabelText("Coluna 1, linha 1");
    firstCell.focus();
    fireEvent.keyDown(firstCell, { key: "Enter" });
    expect(screen.getByLabelText("Coluna 1, linha 2")).toHaveFocus();
  });

  it("adiciona e remove linhas e colunas", async () => {
    const { test, node } = setup();
    const user = userEvent.setup();
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    await user.click(screen.getByRole("button", { name: "Adicionar linha" }));
    expect(storedNode(test.boardId, node.id).table?.rows).toHaveLength(4);
    expect(screen.getByText("3×4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Adicionar coluna" }));
    let table = storedNode(test.boardId, node.id).table!;
    expect(table.columns).toHaveLength(4);
    expect(table.columns[3].name).toBe("Coluna 4");
    expect(table.rows[0].cells[table.columns[3].id]).toBe("");

    await user.click(screen.getByRole("button", { name: "Remover coluna Coluna 2" }));
    table = storedNode(test.boardId, node.id).table!;
    expect(table.columns).toHaveLength(3);
    expect(table.columns.map((column) => column.name)).toEqual(["Coluna 1", "Coluna 3", "Coluna 4"]);

    await user.click(screen.getByRole("button", { name: "Remover linha 1" }));
    expect(storedNode(test.boardId, node.id).table?.rows).toHaveLength(3);
  });

  it("copia a tabela como TSV para colar em planilhas", async () => {
    const { test, node } = setup();
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<Harness nodeId={node.id} boardId={test.boardId} />);

    fireEvent.change(screen.getByLabelText("Coluna 1, linha 1"), {
      target: { value: "Espada" },
    });
    fireEvent.change(screen.getByLabelText("Coluna 2, linha 1"), {
      target: { value: "8" },
    });
    await user.click(screen.getByRole("button", { name: "Copiar tabela" }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        "Coluna 1\tColuna 2\tColuna 3\nEspada\t8\t\n\t\t\n\t\t",
      ),
    );
  });
});
