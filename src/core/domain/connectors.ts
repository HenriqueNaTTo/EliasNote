import { anchorPoint, centerOf, connectorGeometry, pointInRect, type Point, type Rect } from "@/lib/geometry";
import { nodeRect } from "./layout";
import type { CanvasNode, Connector, ID } from "./types";

export interface ResolvedConnectorGeometry {
  from: Point;
  to: Point;
  labelPoint: Point;
  path: string;
  startAngle: number;
  endAngle: number;
}

/** Resolve os pontos de ancoragem e a geometria SVG de um conector para renderização e hit-testing. */
export function resolveConnectorGeometry(
  connector: Connector,
  nodes: Record<ID, CanvasNode>,
): ResolvedConnectorGeometry {
  const fromNode = connector.from.nodeId ? nodes[connector.from.nodeId] : undefined;
  const toNode = connector.to.nodeId ? nodes[connector.to.nodeId] : undefined;

  const fromCenter = fromNode ? centerOf(nodeRect(fromNode)) : { x: connector.from.x, y: connector.from.y };
  const toCenter = toNode ? centerOf(nodeRect(toNode)) : { x: connector.to.x, y: connector.to.y };

  const from = fromNode ? anchorPoint(nodeRect(fromNode), toCenter) : fromCenter;
  const to = toNode ? anchorPoint(nodeRect(toNode), fromCenter) : toCenter;
  const geometry = connectorGeometry(from, to, { kind: connector.kind });

  // Setas de pontas ancoradas apontam para o centro do elemento, não para o canto.
  const startAngle = fromNode
    ? Math.atan2(fromCenter.y - from.y, fromCenter.x - from.x)
    : geometry.startAngle + Math.PI;
  const endAngle = toNode ? Math.atan2(toCenter.y - to.y, toCenter.x - to.x) : geometry.endAngle;

  return {
    from,
    to,
    path: geometry.path,
    labelPoint: geometry.mid,
    startAngle,
    endAngle,
  };
}

/** Indica se um conector deve ser exibido/interativo no quadro atual. */
export function connectorIsVisible(
  connector: Connector,
  nodes: Record<ID, CanvasNode>,
  allowedIds?: ReadonlySet<ID> | null,
): boolean {
  for (const nodeId of [connector.from.nodeId, connector.to.nodeId]) {
    if (!nodeId) continue;
    const node = nodes[nodeId];
    if (!node || node.hidden) return false;
    if (node.parentId && nodes[node.parentId]?.collapsed) return false;
    if (allowedIds && !allowedIds.has(nodeId)) return false;
  }
  return true;
}

/** Hit-test simples de seleção por área: pontas ou meio do conector dentro do retângulo. */
export function connectorTouchesRect(
  connector: Connector,
  nodes: Record<ID, CanvasNode>,
  rect: Rect,
): boolean {
  const geometry = resolveConnectorGeometry(connector, nodes);
  return (
    pointInRect(geometry.from, rect) ||
    pointInRect(geometry.to, rect) ||
    pointInRect(geometry.labelPoint, rect)
  );
}
