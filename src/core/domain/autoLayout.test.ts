import { describe, expect, it } from "vitest";
import { computeDiagramLayout } from "./autoLayout";
import { createBoard, createConnector, createNode } from "./factories";
import type { Board, CanvasNode } from "./types";

function makeNode(
  id: string,
  x: number,
  y: number,
  w = 200,
  h = 100,
  extra: Partial<CanvasNode> = {},
): CanvasNode {
  return createNode("board", { id, type: "note", x, y, w, h, ...extra });
}

function makeBoard(nodes: CanvasNode[], links: Array<[string, string]>): Board {
  const board = createBoard({ workspaceId: "ws", title: "Diagrama" });
  for (const node of nodes) {
    board.nodes[node.id] = createNode(board.id, { ...node, boardId: board.id });
  }
  for (const [from, to] of links) {
    const connector = createConnector(board.id, from, to);
    board.connectors[connector.id] = connector;
  }
  return board;
}

function positioned(board: Board, patches: { id: string; x: number; y: number }[]) {
  const map = new Map<string, CanvasNode>();
  for (const patch of patches) {
    const base = board.nodes[patch.id];
    map.set(patch.id, { ...base, x: patch.x, y: patch.y });
  }
  return map;
}

function overlaps(first: CanvasNode, second: CanvasNode): boolean {
  return !(
    first.x + first.w <= second.x ||
    second.x + second.w <= first.x ||
    first.y + first.h <= second.y ||
    second.y + second.h <= first.y
  );
}

describe("auto-layout de diagramas", () => {
  it("organiza em árvore da esquerda para a direita respeitando a direção dos conectores", () => {
    const board = makeBoard(
      [
        makeNode("root", 0, 0),
        makeNode("a", 500, 400),
        makeNode("b", 600, 100),
        makeNode("c", 200, 800),
      ],
      [
        ["root", "a"],
        ["root", "b"],
        ["a", "c"],
      ],
    );
    const result = computeDiagramLayout(board, { mode: "tree", selectedIds: ["root", "a", "b", "c"] });
    expect(result).not.toBeNull();
    expect(result?.mode).toBe("tree");
    expect(result?.label).toBe("Auto-layout em árvore");
    expect(result?.patches).toHaveLength(4);

    const placed = positioned(board, result!.patches);
    const root = placed.get("root")!;
    const a = placed.get("a")!;
    const b = placed.get("b")!;
    const c = placed.get("c")!;

    // A raiz mantém o centro original; filhos ficam à direita, na coluna do nível.
    expect(root.x).toBe(0);
    expect(root.y).toBe(0);
    expect(a.x).toBe(b.x);
    expect(a.x).toBeGreaterThan(root.x + root.w);
    expect(c.x).toBeGreaterThan(a.x + a.w);
    expect(overlaps(a, b)).toBe(false);
    expect(overlaps(root, a)).toBe(false);
    expect(overlaps(root, b)).toBe(false);

    // Determinístico: repetir o cálculo gera os mesmos patches.
    const again = computeDiagramLayout(board, { mode: "tree", selectedIds: ["root", "a", "b", "c"] });
    expect(again?.patches).toEqual(result?.patches);
  });

  it("organiza em mapa mental com a raiz no centro e os ramos ao redor", () => {
    const board = makeBoard(
      [
        makeNode("root", 100, 100),
        makeNode("a", 400, 0),
        makeNode("b", 400, 300),
        makeNode("a1", 700, 0),
      ],
      [
        ["root", "a"],
        ["root", "b"],
        ["a", "a1"],
      ],
    );
    const result = computeDiagramLayout(board, { mode: "mindmap", selectedIds: [] });
    expect(result).not.toBeNull();
    expect(result?.mode).toBe("mindmap");
    expect(result?.label).toBe("Auto-layout em mapa mental");

    const placed = positioned(board, result!.patches);
    const root = placed.get("root")!;
    const a = placed.get("a")!;
    const b = placed.get("b")!;
    const a1 = placed.get("a1")!;

    expect(root.x).toBe(100);
    expect(root.y).toBe(100);
    expect(overlaps(a, b)).toBe(false);
    expect(overlaps(root, a)).toBe(false);
    expect(overlaps(root, b)).toBe(false);
    expect(overlaps(a, a1)).toBe(false);

    const rootCenter = { x: root.x + root.w / 2, y: root.y + root.h / 2 };
    const aCenter = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
    const bCenter = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    // Dois ramos de mesmo peso ocupam lados opostos da raiz.
    expect(Math.min(aCenter.x, bCenter.x)).toBeLessThan(rootCenter.x);
    expect(Math.max(aCenter.x, bCenter.x)).toBeGreaterThan(rootCenter.x);
    expect(aCenter.y).toBeCloseTo(rootCenter.y, 0);
    expect(bCenter.y).toBeCloseTo(rootCenter.y, 0);
    // O neto fica mais distante da raiz que o pai.
    const distanceRoot = Math.hypot(aCenter.x - rootCenter.x, aCenter.y - rootCenter.y);
    const distanceGrandchild = Math.hypot(
      a1.x + a1.w / 2 - rootCenter.x,
      a1.y + a1.h / 2 - rootCenter.y,
    );
    expect(distanceGrandchild).toBeGreaterThan(distanceRoot);
  });

  it("usa o nó selecionado como raiz e inclui todo o componente conectado", () => {
    const board = makeBoard(
      [
        makeNode("a", 0, 0),
        makeNode("b", 300, 0),
        makeNode("c", 600, 0),
      ],
      [
        ["a", "b"],
        ["b", "c"],
      ],
    );
    const result = computeDiagramLayout(board, { mode: "tree", selectedIds: ["b"] });
    expect(result).not.toBeNull();
    expect(result?.patches.map((patch) => patch.id).sort()).toEqual(["a", "b", "c"]);
    expect(result?.rootIds).toEqual(["b"]);

    const placed = positioned(board, result!.patches);
    const b = placed.get("b")!;
    const a = placed.get("a")!;
    const c = placed.get("c")!;
    // Selecionar o nó do meio o coloca como raiz, com os vizinhos à direita.
    expect(a.x).toBe(c.x);
    expect(a.x).toBeGreaterThan(b.x + b.w);
    expect(overlaps(a, c)).toBe(false);
  });

  it("sem seleção organiza os componentes conectados e ignora painéis, colunas e soltos", () => {
    const board = makeBoard(
      [
        makeNode("a", 0, 0),
        makeNode("b", 400, 200),
        makeNode("solo", 900, 900),
        makeNode("panel", 0, 0, 400, 300, { type: "panel" }),
        makeNode("column", 0, 0, 320, 320, { type: "column" }),
        makeNode("locked", 500, 500, 200, 100, { locked: true }),
      ],
      [
        ["a", "b"],
        ["a", "panel"],
        ["panel", "b"],
        ["a", "locked"],
      ],
    );
    const result = computeDiagramLayout(board, { mode: "tree", selectedIds: [] });
    expect(result).not.toBeNull();
    expect(result?.patches.map((patch) => patch.id).sort()).toEqual(["a", "b"]);
    expect(result?.components).toBe(1);
  });

  it("quebra ciclos, ignora elementos travados e retorna nulo sem conectores", () => {
    const cycle = makeBoard(
      [
        makeNode("a", 0, 0),
        makeNode("b", 400, 0),
      ],
      [
        ["a", "b"],
        ["b", "a"],
      ],
    );
    const result = computeDiagramLayout(cycle, { mode: "tree", selectedIds: [] });
    expect(result).not.toBeNull();
    expect(result?.patches).toHaveLength(2);
    const placed = positioned(cycle, result!.patches);
    expect(placed.get("a")!.x).not.toBe(placed.get("b")!.x);

    const empty = makeBoard([makeNode("a", 0, 0), makeNode("b", 400, 0)], []);
    expect(computeDiagramLayout(empty, { mode: "tree", selectedIds: [] })).toBeNull();
    expect(
      computeDiagramLayout(empty, { mode: "tree", selectedIds: ["a", "b"] }),
    ).toBeNull();

    const locked = makeBoard(
      [makeNode("a", 0, 0), makeNode("b", 300, 0, 200, 100, { locked: true })],
      [["a", "b"]],
    );
    expect(computeDiagramLayout(locked, { mode: "tree", selectedIds: [] })).toBeNull();
  });
});
