import { t, type MessageKey } from "@/lib/i18n";
import type { Board, CanvasNode, Connector, ID } from "./types";

/** Modos de organização automática de um diagrama a partir dos conectores. */
export type DiagramLayoutMode = "tree" | "mindmap";

export interface DiagramLayoutPatch {
  id: ID;
  x: number;
  y: number;
}

export interface DiagramLayoutResult {
  mode: DiagramLayoutMode;
  label: string;
  patches: DiagramLayoutPatch[];
  rootIds: ID[];
  components: number;
}

interface Edge {
  from: ID;
  to: ID;
}

interface TreeNode {
  id: ID;
  children: TreeNode[];
}

interface Point {
  x: number;
  y: number;
}

const COLUMN_GAP = 80;
const ROW_GAP = 32;
const TREE_GAP = 72;
const MINDMAP_GAP = 56;

function layoutLabel(mode: DiagramLayoutMode): string {
  return t(`domain.autoLayout.${mode}` as MessageKey);
}

function isEligible(node: CanvasNode): boolean {
  return !node.hidden && !node.locked && node.type !== "panel" && node.type !== "column";
}

function sortByPosition(ids: Iterable<ID>, nodes: Map<ID, CanvasNode>): ID[] {
  return [...ids].sort((a, b) => {
    const first = nodes.get(a);
    const second = nodes.get(b);
    if (!first || !second) return a.localeCompare(b);
    return (
      first.y - second.y ||
      first.x - second.x ||
      (first.title ?? "").localeCompare(second.title ?? "") ||
      a.localeCompare(b)
    );
  });
}

function collectEdges(
  connectors: Record<ID, Connector>,
  eligible: Map<ID, CanvasNode>,
): Edge[] {
  const edges: Edge[] = [];
  const seen = new Set<string>();
  for (const connector of Object.values(connectors)) {
    const from = connector.from.nodeId;
    const to = connector.to.nodeId;
    if (!from || !to || from === to) continue;
    if (!eligible.has(from) || !eligible.has(to)) continue;
    const key = `${from}\u0000${to}`;
    if (seen.has(key)) continue;
    seen.add(key);
    edges.push({ from, to });
  }
  return edges;
}

function buildAdjacency(ids: Iterable<ID>, edges: Edge[]): Map<ID, ID[]> {
  const adjacency = new Map<ID, ID[]>();
  for (const id of ids) adjacency.set(id, []);
  for (const edge of edges) {
    const from = adjacency.get(edge.from);
    const to = adjacency.get(edge.to);
    if (!from || !to) continue;
    if (!from.includes(edge.to)) from.push(edge.to);
    if (!to.includes(edge.from)) to.push(edge.from);
  }
  return adjacency;
}

function componentOf(
  start: ID,
  edges: Edge[],
  nodes: Map<ID, CanvasNode>,
): Set<ID> {
  const ids = new Set<ID>();
  for (const edge of edges) {
    ids.add(edge.from);
    ids.add(edge.to);
  }
  const adjacency = buildAdjacency(ids, edges);
  const visited = new Set<ID>([start]);
  const queue: ID[] = [start];
  const component = new Set<ID>();
  while (queue.length > 0) {
    const current = queue.shift() as ID;
    component.add(current);
    for (const neighbor of sortByPosition(adjacency.get(current) ?? [], nodes)) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      queue.push(neighbor);
    }
  }
  return component;
}

function connectedComponents(
  targetIds: Set<ID>,
  edges: Edge[],
  nodes: Map<ID, CanvasNode>,
): Array<Set<ID>> {
  const adjacency = buildAdjacency(targetIds, edges);
  const visited = new Set<ID>();
  const components: Array<Set<ID>> = [];
  for (const start of sortByPosition(targetIds, nodes)) {
    if (visited.has(start)) continue;
    const component = new Set<ID>();
    const queue: ID[] = [start];
    visited.add(start);
    while (queue.length > 0) {
      const current = queue.shift() as ID;
      component.add(current);
      for (const neighbor of sortByPosition(adjacency.get(current) ?? [], nodes)) {
        if (visited.has(neighbor)) continue;
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
    components.push(component);
  }
  return components;
}

/** Floresta orientada pelos conectores (from → to), com raízes sem entrada. */
function buildDirectedTrees(
  component: Set<ID>,
  edges: Edge[],
  nodes: Map<ID, CanvasNode>,
): TreeNode[] {
  const outgoing = new Map<ID, ID[]>();
  const incoming = new Map<ID, number>();
  for (const id of component) incoming.set(id, 0);
  for (const edge of edges) {
    if (!component.has(edge.from) || !component.has(edge.to)) continue;
    const list = outgoing.get(edge.from) ?? [];
    if (!list.includes(edge.to)) list.push(edge.to);
    outgoing.set(edge.from, list);
    incoming.set(edge.to, (incoming.get(edge.to) ?? 0) + 1);
  }
  for (const [id, list] of outgoing) outgoing.set(id, sortByPosition(list, nodes));

  const roots = sortByPosition(
    [...component].filter((id) => (incoming.get(id) ?? 0) === 0),
    nodes,
  );
  const visited = new Set<ID>();
  const build = (id: ID): TreeNode => {
    visited.add(id);
    const children = (outgoing.get(id) ?? [])
      .filter((candidate) => component.has(candidate) && !visited.has(candidate))
      .map(build);
    return { id, children };
  };
  const trees: TreeNode[] = [];
  for (const root of roots) {
    if (!visited.has(root)) trees.push(build(root));
  }
  // Ciclos fechados sem raiz: quebra escolhendo o primeiro nó pela posição atual.
  const leftover = sortByPosition(
    [...component].filter((id) => !visited.has(id)),
    nodes,
  );
  for (const id of leftover) {
    if (!visited.has(id)) trees.push(build(id));
  }
  return trees;
}

/** Árvore enraizada no nó selecionado, ignorando a direção dos conectores. */
function buildUndirectedTree(
  root: ID,
  component: Set<ID>,
  edges: Edge[],
  nodes: Map<ID, CanvasNode>,
): TreeNode {
  const adjacency = buildAdjacency(component, edges);
  const visited = new Set<ID>([root]);
  const build = (id: ID): TreeNode => {
    const neighbors = sortByPosition(adjacency.get(id) ?? [], nodes);
    const children: TreeNode[] = [];
    for (const neighbor of neighbors) {
      if (!component.has(neighbor) || visited.has(neighbor)) continue;
      visited.add(neighbor);
      children.push(build(neighbor));
    }
    return { id, children };
  };
  return build(root);
}

function flattenTree(tree: TreeNode): ID[] {
  const ids: ID[] = [];
  const visit = (node: TreeNode) => {
    ids.push(node.id);
    node.children.forEach(visit);
  };
  visit(tree);
  return ids;
}

/** Árvore horizontal da esquerda para a direita, com o nó raiz na origem. */
function layoutTreeRelative(tree: TreeNode, nodes: Map<ID, CanvasNode>): Map<ID, Point> {
  const depth = new Map<ID, number>();
  const levels: ID[][] = [];
  const visit = (node: TreeNode, level: number) => {
    depth.set(node.id, level);
    (levels[level] ??= []).push(node.id);
    node.children.forEach((child) => visit(child, level + 1));
  };
  visit(tree, 0);

  const levelWidths = levels.map((ids) =>
    Math.max(...ids.map((id) => nodes.get(id)?.w ?? 0)),
  );
  const xLeft: number[] = [];
  let cursorX = 0;
  for (let level = 0; level < levels.length; level += 1) {
    xLeft[level] = cursorX;
    cursorX += levelWidths[level] + COLUMN_GAP;
  }

  const rowHeight = Math.max(
    ...[...depth.keys()].map((id) => nodes.get(id)?.h ?? 0),
    1,
  );
  const centers = new Map<ID, number>();
  let cursorY = 0;
  const placeY = (node: TreeNode): number => {
    let center: number;
    if (node.children.length === 0) {
      center = cursorY + rowHeight / 2;
      cursorY += rowHeight + ROW_GAP;
    } else {
      const childCenters = node.children.map(placeY);
      center = (childCenters[0] + childCenters[childCenters.length - 1]) / 2;
    }
    centers.set(node.id, center);
    return center;
  };
  placeY(tree);

  const root = nodes.get(tree.id);
  const rootRawCenterX = (xLeft[0] ?? 0) + (root?.w ?? 0) / 2;
  const rootRawCenterY = centers.get(tree.id) ?? 0;
  const positions = new Map<ID, Point>();
  for (const [id, level] of depth) {
    const node = nodes.get(id);
    if (!node) continue;
    positions.set(id, {
      x: (xLeft[level] ?? 0) - rootRawCenterX,
      y: (centers.get(id) ?? 0) - node.h / 2 - rootRawCenterY,
    });
  }
  return positions;
}

/** Mapa mental radial: o nó raiz fica no centro e os ramos ocupam setores proporcionais. */
function layoutRadialRelative(tree: TreeNode, nodes: Map<ID, CanvasNode>): Map<ID, Point> {
  const leafCount = new Map<ID, number>();
  const countLeaves = (node: TreeNode): number => {
    const value =
      node.children.length === 0
        ? 1
        : node.children.reduce((total, child) => total + countLeaves(child), 0);
    leafCount.set(node.id, value);
    return value;
  };
  countLeaves(tree);

  const centers = new Map<ID, Point>();
  centers.set(tree.id, { x: 0, y: 0 });

  const placeChildren = (node: TreeNode, startAngle: number, endAngle: number) => {
    if (node.children.length === 0) return;
    const parent = nodes.get(node.id);
    if (!parent) return;
    const parentCenter = centers.get(node.id) ?? { x: 0, y: 0 };
    const totalWeight =
      node.children.reduce((total, child) => total + (leafCount.get(child.id) ?? 1), 0) ||
      node.children.length;
    const single = node.children.length === 1;
    let cursor = startAngle;

    for (const child of node.children) {
      const childNode = nodes.get(child.id);
      if (!childNode) continue;
      let angle: number;
      let childStart: number;
      let childEnd: number;
      if (single) {
        angle = node.id === tree.id ? 0 : (startAngle + endAngle) / 2;
        childStart = angle - Math.PI / 4;
        childEnd = angle + Math.PI / 4;
      } else {
        const weight = leafCount.get(child.id) ?? 1;
        const span = ((endAngle - startAngle) * weight) / totalWeight;
        childStart = cursor;
        childEnd = cursor + span;
        cursor = childEnd;
        angle = (childStart + childEnd) / 2;
      }
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const distance =
        (Math.abs(cos) * (parent.w + childNode.w)) / 2 +
        (Math.abs(sin) * (parent.h + childNode.h)) / 2 +
        MINDMAP_GAP;
      centers.set(child.id, {
        x: parentCenter.x + cos * distance,
        y: parentCenter.y + sin * distance,
      });
      placeChildren(child, childStart, childEnd);
    }
  };
  placeChildren(tree, -Math.PI / 2, (3 * Math.PI) / 2);

  const positions = new Map<ID, Point>();
  for (const id of flattenTree(tree)) {
    const node = nodes.get(id);
    const center = centers.get(id);
    if (!node || !center) continue;
    positions.set(id, { x: center.x - node.w / 2, y: center.y - node.h / 2 });
  }
  return positions;
}

function placeTrees(
  trees: TreeNode[],
  nodes: Map<ID, CanvasNode>,
  mode: DiagramLayoutMode,
): { patches: DiagramLayoutPatch[]; rootIds: ID[] } {
  const patches: DiagramLayoutPatch[] = [];
  const rootIds: ID[] = [];
  let bottom = 0;
  let placed = false;

  for (const tree of trees) {
    const rootNode = nodes.get(tree.id);
    if (!rootNode) continue;
    const relative =
      mode === "tree"
        ? layoutTreeRelative(tree, nodes)
        : layoutRadialRelative(tree, nodes);
    if (relative.size === 0) continue;

    let minY = Infinity;
    let maxY = -Infinity;
    for (const [id, position] of relative) {
      const node = nodes.get(id);
      if (!node) continue;
      minY = Math.min(minY, position.y);
      maxY = Math.max(maxY, position.y + node.h);
    }
    if (!Number.isFinite(minY)) continue;

    const offsetX = rootNode.x + rootNode.w / 2;
    const offsetY = placed ? bottom + TREE_GAP - minY : rootNode.y + rootNode.h / 2;
    for (const [id, position] of relative) {
      patches.push({
        id,
        x: Math.round(position.x + offsetX),
        y: Math.round(position.y + offsetY),
      });
    }
    bottom = maxY + offsetY;
    placed = true;
    rootIds.push(tree.id);
  }
  return { patches, rootIds };
}

/**
 * Calcula novas posições para um diagrama a partir dos conectores.
 * - Com 2+ selecionados: organiza os selecionados (conectores entre eles).
 * - Com 1 selecionado: organiza o componente conectado, usando-o como raiz.
 * - Sem seleção: organiza todos os componentes conectados do quadro.
 */
export function computeDiagramLayout(
  board: Pick<Board, "nodes" | "connectors">,
  options: { mode: DiagramLayoutMode; selectedIds?: ID[] },
): DiagramLayoutResult | null {
  const eligible = new Map<ID, CanvasNode>();
  for (const node of Object.values(board.nodes)) {
    if (isEligible(node)) eligible.set(node.id, node);
  }
  if (eligible.size < 2) return null;

  const allEdges = collectEdges(board.connectors, eligible);
  if (allEdges.length === 0) return null;

  const selected = Array.from(new Set(options.selectedIds ?? [])).filter((id) =>
    eligible.has(id),
  );
  const preferredRootId = selected.length === 1 ? selected[0] : undefined;

  let targetIds: Set<ID>;
  if (selected.length >= 2) {
    targetIds = new Set(selected);
  } else if (preferredRootId) {
    targetIds = componentOf(preferredRootId, allEdges, eligible);
  } else {
    targetIds = new Set<ID>();
    for (const edge of allEdges) {
      targetIds.add(edge.from);
      targetIds.add(edge.to);
    }
  }

  const edges = allEdges.filter(
    (edge) => targetIds.has(edge.from) && targetIds.has(edge.to),
  );
  if (edges.length === 0) return null;

  const components = connectedComponents(targetIds, edges, eligible);
  const trees: TreeNode[] = [];
  let componentCount = 0;
  for (const component of components) {
    if (component.size < 2) continue;
    const componentTrees =
      preferredRootId && component.has(preferredRootId)
        ? [buildUndirectedTree(preferredRootId, component, edges, eligible)]
        : buildDirectedTrees(component, edges, eligible);
    if (componentTrees.length === 0) continue;
    trees.push(...componentTrees);
    componentCount += 1;
  }
  if (trees.length === 0) return null;

  const { patches, rootIds } = placeTrees(trees, eligible, options.mode);
  if (patches.length < 2) return null;

  return {
    mode: options.mode,
    label: layoutLabel(options.mode),
    patches,
    rootIds,
    components: componentCount,
  };
}
