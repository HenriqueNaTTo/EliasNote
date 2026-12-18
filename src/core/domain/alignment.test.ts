import { describe, expect, it } from "vitest";
import { createNode } from "@/core/domain/factories";
import {
  collectAlignmentTargets,
  computeAlignmentSnap,
  computeResizeSnap,
  movingBounds,
} from "@/core/domain/alignment";

describe("guias inteligentes de alinhamento", () => {
  it("encaixa a borda esquerda na borda de outro elemento e cria a guia", () => {
    const moving = { x: 104, y: 0, w: 100, h: 50 };
    const target = { x: 100, y: 200, w: 80, h: 40 };
    const result = computeAlignmentSnap(moving, [target], 6);
    expect(result.dx).toBe(-4);
    expect(result.dy).toBe(0);
    expect(result.guides).toContainEqual({ axis: "x", position: 100, start: 0, end: 240 });
  });

  it("encaixa centros e mescla guias de alvos alinhados na mesma linha", () => {
    const moving = { x: 0, y: 0, w: 100, h: 40 };
    const target = { x: -50, y: 200, w: 200, h: 20 };
    const centered = computeAlignmentSnap(moving, [target], 6);
    expect(centered.dx).toBe(0);
    expect(centered.dy).toBe(0);
    expect(centered.guides).toContainEqual({ axis: "x", position: 50, start: 0, end: 220 });

    const twoTargets = [
      { x: 100, y: 300, w: 100, h: 40 },
      { x: 100, y: 500, w: 100, h: 40 },
    ];
    const merged = computeAlignmentSnap({ x: 97, y: 100, w: 100, h: 40 }, twoTargets, 6);
    expect(merged.dx).toBe(3);
    expect(merged.guides).toContainEqual({ axis: "x", position: 100, start: 100, end: 540 });
  });

  it("não encaixa fora do limite de distância", () => {
    const result = computeAlignmentSnap(
      { x: 200, y: 200, w: 60, h: 40 },
      [{ x: 207, y: 207, w: 60, h: 40 }],
      6,
    );
    expect(result.dx).toBe(0);
    expect(result.dy).toBe(0);
    expect(result.guides).toEqual([]);
  });

  it("alterna o desligamento quando o limite é zero", () => {
    const target = { x: 100, y: 100, w: 50, h: 50 };
    expect(computeAlignmentSnap({ x: 103, y: 103, w: 50, h: 50 }, [target], 0)).toEqual({
      dx: 0,
      dy: 0,
      guides: [],
    });
  });

  it("encaixa bordas ativas no redimensionamento respeitando o tamanho mínimo", () => {
    const east = computeResizeSnap(
      { x: 100, y: 100, w: 100, h: 50 },
      "e",
      [{ x: 204, y: 0, w: 80, h: 200 }],
      6,
      { w: 40, h: 30 },
    );
    expect(east.rect).toEqual({ x: 100, y: 100, w: 104, h: 50 });
    expect(east.guides).toContainEqual({ axis: "x", position: 204, start: 0, end: 200 });

    const west = computeResizeSnap(
      { x: 100, y: 100, w: 100, h: 50 },
      "w",
      [{ x: 0, y: 0, w: 96, h: 50 }],
      6,
      { w: 40, h: 30 },
    );
    expect(west.rect).toEqual({ x: 96, y: 100, w: 104, h: 50 });

    const blocked = computeResizeSnap(
      { x: 100, y: 100, w: 40, h: 50 },
      "e",
      [{ x: 0, y: 0, w: 138, h: 50 }],
      6,
      { w: 40, h: 30 },
    );
    expect(blocked.rect).toEqual({ x: 100, y: 100, w: 40, h: 50 });
    expect(blocked.guides).toEqual([]);
  });

  it("monta a caixa de seleção e filtra alvos ocultos, recolhidos e fora do filtro", () => {
    const hidden = createNode("board", { type: "note", x: 0, y: 0, hidden: true });
    const column = createNode("board", { type: "column", x: 200, y: 0, w: 300, h: 300, collapsed: true });
    const child = createNode("board", {
      type: "note",
      x: 200,
      y: 20,
      parentId: column.id,
    });
    const free = createNode("board", { type: "note", x: 600, y: 100, w: 100, h: 80 });
    const excluded = createNode("board", { type: "note", x: 900, y: 100 });
    const nodes = {
      [hidden.id]: hidden,
      [column.id]: column,
      [child.id]: child,
      [free.id]: free,
      [excluded.id]: excluded,
    };

    const targets = collectAlignmentTargets(nodes, [excluded.id]);
    expect(targets).toEqual([
      { x: column.x, y: column.y, w: column.w, h: column.h },
      { x: free.x, y: free.y, w: free.w, h: free.h },
    ]);

    const allowed = new Set([free.id]);
    expect(collectAlignmentTargets(nodes, [excluded.id], allowed)).toEqual([
      { x: free.x, y: free.y, w: free.w, h: free.h },
    ]);

    expect(movingBounds(nodes, [free.id, excluded.id])).toEqual({
      x: free.x,
      y: free.y,
      w: excluded.x + excluded.w - free.x,
      h: Math.max(free.y + free.h, excluded.y + excluded.h) - free.y,
    });
  });
});
