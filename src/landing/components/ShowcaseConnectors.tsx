import { useId, useLayoutEffect, useState, type RefObject } from "react";

export type ConnectorSide = "left" | "right" | "top" | "bottom";

export interface FlowConnector {
  from: string;
  fromSide: ConnectorSide;
  to: string;
  toSide: ConnectorSide;
  dashed?: boolean;
}

interface CardMetric {
  left: number;
  right: number;
  top: number;
  bottom: number;
  cx: number;
  cy: number;
}

interface Point {
  x: number;
  y: number;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function anchorPoint(metric: CardMetric, side: ConnectorSide): Point {
  if (side === "left") return { x: metric.left, y: metric.cy };
  if (side === "right") return { x: metric.right, y: metric.cy };
  if (side === "top") return { x: metric.cx, y: metric.top };
  return { x: metric.cx, y: metric.bottom };
}

function connectorPath(a: Point, b: Point, fromSide: ConnectorSide, toSide: ConnectorSide): string {
  const horizontal = fromSide === "left" || fromSide === "right";
  const exitHorizontal = (fromSide === "right" ? 1 : -1) * Math.max(5, Math.abs(b.x - a.x) * 0.45);
  const enterHorizontal = (toSide === "left" ? -1 : 1) * Math.max(5, Math.abs(b.x - a.x) * 0.45);
  const exitVertical = (fromSide === "bottom" ? 1 : -1) * Math.max(5, Math.abs(b.y - a.y) * 0.45);
  const enterVertical = (toSide === "top" ? -1 : 1) * Math.max(5, Math.abs(b.y - a.y) * 0.45);

  if (horizontal && (toSide === "left" || toSide === "right")) {
    return `M ${round(a.x)} ${round(a.y)} C ${round(a.x + exitHorizontal)} ${round(a.y)}, ${round(b.x + enterHorizontal)} ${round(b.y)}, ${round(b.x)} ${round(b.y)}`;
  }
  if (!horizontal && (toSide === "top" || toSide === "bottom")) {
    return `M ${round(a.x)} ${round(a.y)} C ${round(a.x)} ${round(a.y + exitVertical)}, ${round(b.x)} ${round(b.y + enterVertical)}, ${round(b.x)} ${round(b.y)}`;
  }
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;
  return `M ${round(a.x)} ${round(a.y)} Q ${round(midX)} ${round(midY)} ${round(b.x)} ${round(b.y)}`;
}

/**
 * Setas entre elementos marcados com `data-flow-id` dentro do container.
 * As posições são medidas no DOM para acompanhar qualquer tamanho de tela.
 */
export function ShowcaseConnectors({
  containerRef,
  connectors,
  stroke = "hsl(var(--foreground) / 0.55)",
}: {
  containerRef: RefObject<HTMLDivElement | null>;
  connectors: FlowConnector[];
  stroke?: string;
}) {
  const markerId = `showcase-arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [paths, setPaths] = useState<{ d: string; dashed?: boolean }[]>([]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const base = container.getBoundingClientRect();
      if (base.width === 0 || base.height === 0) return;

      const metrics: Record<string, CardMetric> = {};
      container.querySelectorAll<HTMLElement>("[data-flow-id]").forEach((element) => {
        const id = element.dataset.flowId;
        if (!id) return;
        const rect = element.getBoundingClientRect();
        metrics[id] = {
          left: ((rect.left - base.left) / base.width) * 100,
          right: ((rect.right - base.left) / base.width) * 100,
          top: ((rect.top - base.top) / base.height) * 100,
          bottom: ((rect.bottom - base.top) / base.height) * 100,
          cx: ((rect.left + rect.width / 2 - base.left) / base.width) * 100,
          cy: ((rect.top + rect.height / 2 - base.top) / base.height) * 100,
        };
      });

      const next = connectors.flatMap((connector) => {
        const from = metrics[connector.from];
        const to = metrics[connector.to];
        if (!from || !to) return [];
        return [
          {
            d: connectorPath(
              anchorPoint(from, connector.fromSide),
              anchorPoint(to, connector.toSide),
              connector.fromSide,
              connector.toSide,
            ),
            dashed: connector.dashed,
          },
        ];
      });
      setPaths(next);
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, connectors]);

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <marker
          id={markerId}
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto-start-reverse"
          markerUnits="strokeWidth"
        >
          <path d="M0 0 L6 3 L0 6 Z" fill={stroke} />
        </marker>
      </defs>
      {paths.map((path, index) => (
        <path
          key={index}
          d={path.d}
          fill="none"
          stroke={stroke}
          strokeWidth="1.4"
          strokeDasharray={path.dashed ? "4 3" : undefined}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          markerEnd={`url(#${markerId})`}
        />
      ))}
    </svg>
  );
}
