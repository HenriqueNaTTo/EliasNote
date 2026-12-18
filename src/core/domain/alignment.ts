import { unionRects, type Rect } from "@/lib/geometry";
import type { CanvasNode, ID } from "./types";

export type AlignmentGuideAxis = "x" | "y";

/** Linha de alinhamento exibida durante arraste/redimensionamento (coordenadas do mundo). */
export interface AlignmentGuide {
  axis: AlignmentGuideAxis;
  /** x da linha vertical ou y da linha horizontal. */
  position: number;
  /** Início e fim da linha no outro eixo. */
  start: number;
  end: number;
}

export interface AlignmentSnapResult {
  dx: number;
  dy: number;
  guides: AlignmentGuide[];
}

export interface ResizeSnapResult {
  rect: Rect;
  guides: AlignmentGuide[];
}

/** Distância em pixels de tela para encaixar nas guias inteligentes. */
export const ALIGNMENT_SNAP_DISTANCE = 6;

const EPSILON = 0.01;

/** 0 = borda inicial, 1 = borda final, 2 = centro. */
type LineIndex = 0 | 1 | 2;

function edgeLines(rect: Rect, axis: AlignmentGuideAxis): [number, number] {
  return axis === "x" ? [rect.x, rect.x + rect.w] : [rect.y, rect.y + rect.h];
}

function centerLine(rect: Rect, axis: AlignmentGuideAxis): number {
  return axis === "x" ? rect.x + rect.w / 2 : rect.y + rect.h / 2;
}

function movingLines(rect: Rect, axis: AlignmentGuideAxis): { value: number; index: LineIndex }[] {
  const [start, end] = edgeLines(rect, axis);
  return [
    { value: start, index: 0 },
    { value: end, index: 1 },
    { value: centerLine(rect, axis), index: 2 },
  ];
}

function targetLines(rect: Rect, axis: AlignmentGuideAxis, includeCenter = true): number[] {
  const [start, end] = edgeLines(rect, axis);
  return includeCenter ? [start, end, centerLine(rect, axis)] : [start, end];
}

function lineAt(rect: Rect, axis: AlignmentGuideAxis, index: LineIndex): number {
  if (index === 2) return centerLine(rect, axis);
  return edgeLines(rect, axis)[index];
}

function findOffset(
  lines: readonly { value: number; index: LineIndex }[],
  targets: readonly Rect[],
  axis: AlignmentGuideAxis,
  threshold: number,
  includeCenter: boolean,
): number | null {
  let best: { offset: number; distance: number } | null = null;
  for (const line of lines) {
    for (const target of targets) {
      for (const targetLine of targetLines(target, axis, includeCenter)) {
        const offset = targetLine - line.value;
        const distance = Math.abs(offset);
        if (distance > threshold + EPSILON) continue;
        if (!best || distance < best.distance - EPSILON) {
          best = { offset, distance };
        }
      }
    }
  }
  return best ? best.offset : null;
}

function guideForMatch(
  rect: Rect,
  target: Rect,
  axis: AlignmentGuideAxis,
  position: number,
): AlignmentGuide {
  if (axis === "x") {
    return {
      axis,
      position,
      start: Math.min(rect.y, target.y),
      end: Math.max(rect.y + rect.h, target.y + target.h),
    };
  }
  return {
    axis,
    position,
    start: Math.min(rect.x, target.x),
    end: Math.max(rect.x + rect.w, target.x + target.w),
  };
}

function collectGuides(
  rect: Rect,
  targets: readonly Rect[],
  axis: AlignmentGuideAxis,
  options: { onlyIndex?: LineIndex; includeCenter?: boolean } = {},
): AlignmentGuide[] {
  const includeCenter = options.includeCenter ?? true;
  const indices: LineIndex[] = options.onlyIndex === undefined ? [0, 1, 2] : [options.onlyIndex];
  const merged = new Map<string, AlignmentGuide>();
  for (const index of indices) {
    const value = lineAt(rect, axis, index);
    for (const target of targets) {
      for (const targetLine of targetLines(target, axis, includeCenter)) {
        if (Math.abs(value - targetLine) > EPSILON) continue;
        const guide = guideForMatch(rect, target, axis, targetLine);
        const key = `${axis}:${targetLine.toFixed(2)}`;
        const existing = merged.get(key);
        if (existing) {
          existing.start = Math.min(existing.start, guide.start);
          existing.end = Math.max(existing.end, guide.end);
        } else {
          merged.set(key, guide);
        }
      }
    }
  }
  return Array.from(merged.values());
}

/**
 * Calcula o encaixe de um retângulo em movimento nas bordas e centros dos
 * retângulos-alvo (guias inteligentes estilo Figma/Photoshop).
 */
export function computeAlignmentSnap(
  moving: Rect,
  targets: readonly Rect[],
  threshold = ALIGNMENT_SNAP_DISTANCE,
): AlignmentSnapResult {
  if (targets.length === 0 || threshold <= 0) return { dx: 0, dy: 0, guides: [] };
  const dx = findOffset(movingLines(moving, "x"), targets, "x", threshold, true) ?? 0;
  const dy = findOffset(movingLines(moving, "y"), targets, "y", threshold, true) ?? 0;
  const snapped: Rect = { ...moving, x: moving.x + dx, y: moving.y + dy };
  return {
    dx,
    dy,
    guides: [
      ...collectGuides(snapped, targets, "x", { includeCenter: true }),
      ...collectGuides(snapped, targets, "y", { includeCenter: true }),
    ],
  };
}

/**
 * Encaixa a(s) borda(s) ativa(s) durante o redimensionamento nas bordas dos
 * demais elementos, sem alterar as bordas opostas.
 */
export function computeResizeSnap(
  rect: Rect,
  direction: string,
  targets: readonly Rect[],
  threshold = ALIGNMENT_SNAP_DISTANCE,
  min: { w?: number; h?: number } = {},
): ResizeSnapResult {
  let next: Rect = { ...rect };
  if (targets.length === 0 || threshold <= 0) return { rect: next, guides: [] };
  const minW = Math.max(0, min.w ?? 0);
  const minH = Math.max(0, min.h ?? 0);
  const guides: AlignmentGuide[] = [];

  if (direction.includes("e")) {
    const offset = findOffset(
      [{ value: next.x + next.w, index: 1 }],
      targets,
      "x",
      threshold,
      false,
    );
    if (offset !== null) {
      const width = next.w + offset;
      if (width >= minW && width > 0) {
        next = { ...next, w: width };
        guides.push(...collectGuides(next, targets, "x", { onlyIndex: 1, includeCenter: false }));
      }
    }
  }
  if (direction.includes("w")) {
    const offset = findOffset([{ value: next.x, index: 0 }], targets, "x", threshold, false);
    if (offset !== null) {
      const width = next.w - offset;
      if (width >= minW && width > 0) {
        next = { ...next, x: next.x + offset, w: width };
        guides.push(...collectGuides(next, targets, "x", { onlyIndex: 0, includeCenter: false }));
      }
    }
  }
  if (direction.includes("s")) {
    const offset = findOffset(
      [{ value: next.y + next.h, index: 1 }],
      targets,
      "y",
      threshold,
      false,
    );
    if (offset !== null) {
      const height = next.h + offset;
      if (height >= minH && height > 0) {
        next = { ...next, h: height };
        guides.push(...collectGuides(next, targets, "y", { onlyIndex: 1, includeCenter: false }));
      }
    }
  }
  if (direction.includes("n")) {
    const offset = findOffset([{ value: next.y, index: 0 }], targets, "y", threshold, false);
    if (offset !== null) {
      const height = next.h - offset;
      if (height >= minH && height > 0) {
        next = { ...next, y: next.y + offset, h: height };
        guides.push(...collectGuides(next, targets, "y", { onlyIndex: 0, includeCenter: false }));
      }
    }
  }
  return { rect: next, guides };
}

/** Retângulo que envolve os nós informados (caixa da seleção usada no encaixe). */
export function movingBounds(nodes: Record<ID, CanvasNode>, ids: Iterable<ID>): Rect | null {
  const rects: Rect[] = [];
  for (const id of ids) {
    const node = nodes[id];
    if (node) rects.push({ x: node.x, y: node.y, w: node.w, h: node.h });
  }
  return unionRects(rects);
}

/** Elementos visíveis que servem de alvo para as guias de alinhamento. */
export function collectAlignmentTargets(
  nodes: Record<ID, CanvasNode>,
  excludeIds: Iterable<ID>,
  allowedIds?: ReadonlySet<ID> | null,
): Rect[] {
  const excluded = new Set(excludeIds);
  const targets: Rect[] = [];
  for (const node of Object.values(nodes)) {
    if (excluded.has(node.id) || node.hidden) continue;
    if (node.parentId) {
      const parent = nodes[node.parentId];
      if (parent?.collapsed) continue;
    }
    if (allowedIds && !allowedIds.has(node.id)) continue;
    targets.push({ x: node.x, y: node.y, w: node.w, h: node.h });
  }
  return targets;
}
