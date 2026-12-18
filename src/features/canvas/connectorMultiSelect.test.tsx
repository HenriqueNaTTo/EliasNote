import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { createConnector, createNode } from "@/core/domain/factories";
import { connectorIsVisible, connectorTouchesRect } from "@/core/domain/connectors";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import { ConnectorLayer } from "./ConnectorLayer";
import { Inspector } from "@/features/inspector/Inspector";

function setupConnectors() {
  const test = makePayload("Conectores");
  const a = addNodeToPayload(test, { type: "note", x: 0, y: 0, w: 120, h: 80, title: "A" });
  const b = addNodeToPayload(test, { type: "note", x: 300, y: 0, w: 120, h: 80, title: "B" });
  const c = addNodeToPayload(test, { type: "note", x: 600, y: 0, w: 120, h: 80, title: "C" });
  const board = test.payload.boards[test.boardId];
  const first = createConnector(test.boardId, a.id, b.id, { label: "A-B" });
  const second = createConnector(test.boardId, b.id, c.id, { label: "B-C" });
  board.connectors[first.id] = first;
  board.connectors[second.id] = second;
  useAppStore.getState().hydrate(test.payload);
  return { test, first, second };
}

describe("seleção múltipla de conectores", () => {
  it("seleciona com clique e alterna com Shift, Ctrl ou Cmd", () => {
    const { test, first, second } = setupConnectors();
    const store = useAppStore.getState();
    render(
      <ConnectorLayer
        board={useAppStore.getState().boards[test.boardId]}
        draft={null}
        selectedConnectors={store.selectedConnectors}
        showLabels={false}
      />,
    );
    const hit = (id: string) =>
      document.querySelector(`[data-connector-id="${id}"] path`) as SVGPathElement;

    fireEvent.pointerDown(hit(first.id), { button: 0 });
    expect(useAppStore.getState().selectedConnectors).toEqual([first.id]);

    fireEvent.pointerDown(hit(second.id), { button: 0, shiftKey: true });
    expect(useAppStore.getState().selectedConnectors).toEqual([first.id, second.id]);

    fireEvent.pointerDown(hit(first.id), { button: 0, metaKey: true });
    expect(useAppStore.getState().selectedConnectors).toEqual([second.id]);

    fireEvent.pointerDown(hit(first.id), { button: 0, ctrlKey: true });
    expect(useAppStore.getState().selectedConnectors).toEqual([second.id, first.id]);

    fireEvent.pointerDown(hit(first.id), { button: 0 });
    expect(useAppStore.getState().selectedConnectors).toEqual([first.id]);
  });

  it("detecta conectores dentro de uma área de seleção e ignora nós ocultos", () => {
    const test = makePayload("Marquee");
    const a = addNodeToPayload(test, { type: "note", x: 0, y: 0, w: 100, h: 80, title: "A" });
    const b = addNodeToPayload(test, {
      type: "note",
      x: 300,
      y: 0,
      w: 100,
      h: 80,
      title: "B",
      hidden: true,
    });
    const connector = createConnector(test.boardId, a.id, b.id);
    const nodes = {
      [a.id]: createNode(test.boardId, a),
      [b.id]: createNode(test.boardId, b),
    };
    expect(connectorTouchesRect(connector, nodes, { x: 0, y: 0, w: 350, h: 80 })).toBe(true);
    expect(connectorTouchesRect(connector, nodes, { x: 150, y: 20, w: 100, h: 40 })).toBe(true);
    expect(connectorTouchesRect(connector, nodes, { x: 0, y: 200, w: 350, h: 80 })).toBe(false);
    expect(connectorTouchesRect(connector, nodes, { x: 0, y: 0, w: 90, h: 80 })).toBe(false);
    expect(connectorIsVisible(connector, nodes)).toBe(false);
    expect(connectorIsVisible(connector, nodes, new Set([a.id, b.id]))).toBe(false);
  });

  it("edita e remove vários conectores em conjunto pelo inspector", async () => {
    const { test, first, second } = setupConnectors();
    const store = useAppStore.getState();
    store.selectConnector(first.id);
    store.selectConnector(second.id, true);
    const user = userEvent.setup();

    render(<Inspector />);
    expect(screen.getByText("2 conectores selecionados")).toBeInTheDocument();
    expect(screen.getByText("Edite os conectores selecionados em conjunto.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reta" }));
    expect(useAppStore.getState().boards[test.boardId].connectors[first.id].kind).toBe("straight");
    expect(useAppStore.getState().boards[test.boardId].connectors[second.id].kind).toBe("straight");

    await user.click(screen.getAllByRole("switch")[0]);
    expect(useAppStore.getState().boards[test.boardId].connectors[first.id].dashed).toBe(true);
    expect(useAppStore.getState().boards[test.boardId].connectors[second.id].dashed).toBe(true);

    await user.click(screen.getByRole("button", { name: "Excluir conectores" }));
    expect(useAppStore.getState().boards[test.boardId].connectors).toEqual({});
    expect(useAppStore.getState().selectedConnectors).toEqual([]);
  });
});
