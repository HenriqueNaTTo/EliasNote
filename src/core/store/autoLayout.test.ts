import { describe, expect, it } from "vitest";
import { createAppStore } from "@/core/store";
import { createConnector } from "@/core/domain/factories";
import { addNodeToPayload, makePayload } from "@/test/fixtures";

function setup() {
  const store = createAppStore();
  const test = makePayload();
  const root = addNodeToPayload(test, { type: "note", x: 0, y: 0, w: 200, h: 100, title: "Raiz" });
  const child = addNodeToPayload(test, { type: "note", x: 500, y: 300, w: 200, h: 100, title: "Filho" });
  const grandchild = addNodeToPayload(test, { type: "note", x: 900, y: 100, w: 200, h: 100, title: "Neto" });
  const board = test.payload.boards[test.boardId];
  for (const [from, to] of [
    [root.id, child.id],
    [child.id, grandchild.id],
  ]) {
    const connector = createConnector(board.id, from, to);
    board.connectors[connector.id] = connector;
  }
  store.getState().hydrate(test.payload);
  return { store, test, root, child, grandchild };
}

describe("store: auto-layout de diagramas", () => {
  it("reposiciona o diagrama em uma única entrada de histórico e permite desfazer", () => {
    const { store, test, root, child, grandchild } = setup();
    store.getState().select([root.id, child.id, grandchild.id]);

    const result = store.getState().autoLayout("tree");
    expect(result).toEqual({ count: 3, mode: "tree" });
    const board = store.getState().boards[test.boardId];
    expect(board.nodes[root.id].x).toBe(0);
    expect(board.nodes[child.id].x).toBeGreaterThan(board.nodes[root.id].x);
    expect(board.nodes[grandchild.id].x).toBeGreaterThan(board.nodes[child.id].x);
    expect(store.getState().history.past).toHaveLength(1);
    expect(store.getState().history.past[0].label).toBe("Auto-layout em árvore");

    store.getState().undo();
    const restored = store.getState().boards[test.boardId];
    expect(restored.nodes[root.id].x).toBe(0);
    expect(restored.nodes[child.id].x).toBe(500);
    expect(restored.nodes[child.id].y).toBe(300);
    expect(restored.nodes[grandchild.id].x).toBe(900);

    store.getState().redo();
    expect(store.getState().boards[test.boardId].nodes[grandchild.id].x).toBeGreaterThan(
      restored.nodes[child.id].x,
    );
  });

  it("retorna nulo sem conectores e não cria histórico", () => {
    const store = createAppStore();
    const test = makePayload();
    addNodeToPayload(test, { type: "note", x: 0, y: 0, title: "A" });
    addNodeToPayload(test, { type: "note", x: 300, y: 0, title: "B" });
    store.getState().hydrate(test.payload);
    store.getState().selectAll();
    expect(store.getState().autoLayout("tree")).toBeNull();
    expect(store.getState().history.past).toHaveLength(0);
  });

  it("desanexa elementos de coluna ao reposicioná-los no diagrama", () => {
    const store = createAppStore();
    const test = makePayload();
    const column = addNodeToPayload(test, { type: "column", x: 0, y: 0, w: 320, h: 320, title: "Coluna" });
    const inside = addNodeToPayload(test, {
      type: "note",
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      parentId: column.id,
      order: 0,
      title: "Dentro",
    });
    const outside = addNodeToPayload(test, { type: "card", x: 600, y: 400, w: 200, h: 100, title: "Fora" });
    const board = test.payload.boards[test.boardId];
    const connector = createConnector(board.id, inside.id, outside.id);
    board.connectors[connector.id] = connector;
    store.getState().hydrate(test.payload);
    store.getState().select([inside.id, outside.id]);

    const result = store.getState().autoLayout("tree");
    expect(result).toEqual({ count: 2, mode: "tree" });
    const after = store.getState().boards[test.boardId];
    expect(after.nodes[inside.id].parentId).toBeNull();
    expect(after.nodes[inside.id].order).toBeUndefined();
    expect(after.nodes[outside.id].x).toBeGreaterThan(after.nodes[inside.id].x);
  });
});
