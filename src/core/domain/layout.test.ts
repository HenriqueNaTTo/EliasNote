import { describe, expect, it } from "vitest";
import { renderOrder, visibleNodes, nodesBounds, columnAtPoint, boardNodeAtPoint, maxZ, expandPanelMoveIds } from "./layout";
import { createNode, layoutColumnNodes } from "./factories";
import type { CanvasNode } from "./types";

function node(overrides: Partial<CanvasNode> & Pick<CanvasNode, "id" | "type">): CanvasNode {
  return createNode("board", { x: 0, y: 0, w: 100, h: 100, ...overrides });
}

describe("layout do canvas", () => {
  it("coloca filhos de coluna imediatamente após a coluna e respeita z", () => {
    const nodes: Record<string, CanvasNode> = {
      a: node({ id: "a", type: "note", z: 1 }),
      col: node({ id: "col", type: "column", z: 2 }),
      child: node({ id: "child", type: "task", z: 99, parentId: "col", order: 0 }),
      b: node({ id: "b", type: "card", z: 3 }),
    };
    const ordered = renderOrder(nodes).map((item) => item.id);
    expect(ordered).toEqual(["a", "col", "child", "b"]);
  });

  it("mantém painéis de fundo atrás mesmo com z maior", () => {
    const nodes: Record<string, CanvasNode> = {
      panel: node({ id: "panel", type: "panel", z: 99 }),
      note: node({ id: "note", type: "note", z: 1 }),
    };
    expect(renderOrder(nodes).map((item) => item.id)).toEqual(["panel", "note"]);
  });

  it("move junto os elementos totalmente dentro do painel, sem incluir os parciais", () => {
    const panel = node({ id: "panel", type: "panel", x: 0, y: 0, w: 400, h: 300 });
    const nodes: Record<string, CanvasNode> = {
      panel,
      note: node({ id: "note", type: "note", x: 40, y: 40, w: 100, h: 60, z: 2 }),
      column: node({ id: "column", type: "column", x: 180, y: 20, w: 160, h: 200, z: 3 }),
      child: node({ id: "child", type: "note", parentId: "column", x: 190, y: 70, w: 100, h: 60 }),
      partial: node({ id: "partial", type: "card", x: 350, y: 40, w: 100, h: 60 }),
      locked: node({ id: "locked", type: "card", x: 60, y: 60, w: 80, h: 60, locked: true }),
      hidden: node({ id: "hidden", type: "task", x: 80, y: 80, w: 80, h: 60, hidden: true }),
      outside: node({ id: "outside", type: "note", x: 500, y: 40, w: 80, h: 60 }),
      otherPanel: node({ id: "otherPanel", type: "panel", x: 60, y: 60, w: 120, h: 80 }),
    };

    expect(expandPanelMoveIds(nodes, ["panel"]).sort()).toEqual(["column", "note", "panel"]);
  });

  it("faz culling de milhares de elementos mantendo apenas os visíveis", () => {
    const ordered: CanvasNode[] = [];
    for (let index = 0; index < 5000; index += 1) {
      ordered.push(
        node({
          id: `node-${index}`,
          type: "note",
          x: (index % 100) * 400,
          y: Math.floor(index / 100) * 300,
        }),
      );
    }
    const visible = visibleNodes(ordered, { x: 0, y: 0, w: 1200, h: 800 }, 100);
    expect(visible.length).toBeGreaterThan(0);
    expect(visible.length).toBeLessThan(40);
  });

  it("calcula os limites ignorando elementos ocultos", () => {
    const bounds = nodesBounds([
      node({ id: "a", type: "note", x: 20, y: 30, w: 100, h: 50 }),
      node({ id: "b", type: "note", x: 200, y: 100, w: 60, h: 60, hidden: true }),
    ]);
    expect(bounds).toEqual({ x: 20, y: 30, w: 100, h: 50 });
    expect(nodesBounds([])).toBeNull();
  });

  it("encontra a coluna sob o ponto mesmo com sobreposição", () => {
    const nodes: Record<string, CanvasNode> = {
      c1: node({ id: "c1", type: "column", x: 0, y: 0, w: 300, h: 300, z: 1 }),
      c2: node({ id: "c2", type: "column", x: 100, y: 100, w: 300, h: 300, z: 2 }),
    };
    expect(columnAtPoint(nodes, { x: 200, y: 200 })?.id).toBe("c2");
    expect(columnAtPoint(nodes, { x: 500, y: 500 })).toBeNull();
  });

  it("recalcula a posição e a altura da coluna ao distribuir os filhos", () => {
    const column = node({ id: "col", type: "column", x: 100, y: 100, w: 320, h: 220 });
    const childA = node({ id: "a", type: "task", parentId: "col", order: 0, h: 60 });
    const childB = node({ id: "b", type: "note", parentId: "col", order: 1, h: 120 });
    const laidOut = layoutColumnNodes({ col: column, a: childA, b: childB }, column);
    expect(laidOut[0].x).toBe(112);
    expect(laidOut[0].y).toBe(158);
    expect(laidOut[1].y).toBe(158 + 60 + 10);
    expect(laidOut[0].w).toBe(320 - 24);
    expect(maxZ({ a: childA, b: childB })).toBeGreaterThan(0);
  });

  it("encontra o cartão de quadro sob o ponto, ignorando elementos arrastados", () => {
    const nodes: Record<string, CanvasNode> = {
      tile: node({ id: "tile", type: "board", x: 100, y: 100, w: 300, h: 200, z: 1, childBoardId: "b2" }),
      empty: node({ id: "empty", type: "board", x: 500, y: 100, w: 300, h: 200, z: 2 }),
      note: node({ id: "note", type: "note", x: 120, y: 120, w: 80, h: 80, z: 3 }),
    };
    expect(boardNodeAtPoint(nodes, { x: 200, y: 200 })?.id).toBe("tile");
    expect(boardNodeAtPoint(nodes, { x: 620, y: 200 })).toBeNull();
    expect(boardNodeAtPoint(nodes, { x: 200, y: 200 }, ["tile"])).toBeNull();
    expect(boardNodeAtPoint(nodes, { x: 900, y: 900 })).toBeNull();
  });
});
