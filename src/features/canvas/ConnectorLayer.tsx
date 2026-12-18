import { useMemo } from "react";
import type { Board, ID } from "@/core/domain/types";
import { CONNECTOR_COLORS } from "@/core/domain/constants";
import { resolveConnectorGeometry } from "@/core/domain/connectors";
import { arrowHeadPath, connectorGeometry } from "@/lib/geometry";
import { useAppStore } from "@/core/store";
import { cn } from "@/lib/utils";
import type { ConnectorDraft } from "./canvasTypes";

interface ConnectorLayerProps {
  board: Board;
  draft: ConnectorDraft | null;
  selectedConnectors: ID[];
  showLabels: boolean;
  /** Quando um filtro de etiqueta está ativo, esconde conectores de nós filtrados. */
  visibleNodeIds?: ReadonlySet<ID> | null;
  /** Apresentação: desenha setas sem permitir seleção/edição. */
  readOnly?: boolean;
}

/** Desenha conectores e setas em coordenadas do mundo. */
export function ConnectorLayer({ board, draft, selectedConnectors, showLabels, visibleNodeIds, readOnly = false }: ConnectorLayerProps) {
  const selectConnector = useAppStore((state) => state.selectConnector);
  const connectors = useMemo(() => Object.values(board.connectors), [board.connectors]);
  const resolved = useMemo(
    () =>
      connectors
        .filter((connector) => {
          if (!visibleNodeIds) return true;
          if (connector.from.nodeId && !visibleNodeIds.has(connector.from.nodeId)) return false;
          if (connector.to.nodeId && !visibleNodeIds.has(connector.to.nodeId)) return false;
          return true;
        })
        .map((connector) => ({ connector, geometry: resolveConnectorGeometry(connector, board.nodes) }))
        .filter(({ geometry }) => Number.isFinite(geometry.from.x) && Number.isFinite(geometry.to.x)),
    [connectors, board.nodes, visibleNodeIds],
  );

  return (
    <svg
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width={1}
      height={1}
      aria-hidden
    >
      {resolved.map(({ connector, geometry }) => {
        const selected = selectedConnectors.includes(connector.id);
        const stroke = CONNECTOR_COLORS[connector.color];
        return (
          <g
            key={connector.id}
            data-connector-id={connector.id}
            className={readOnly ? "pointer-events-none" : "pointer-events-auto cursor-pointer"}
            onPointerDown={
              readOnly
                ? undefined
                : (event) => {
                    if (event.button !== 0) return;
                    event.stopPropagation();
                    const additive = event.shiftKey || event.metaKey || event.ctrlKey;
                    selectConnector(connector.id, additive);
                  }
            }
            onDoubleClick={
              readOnly
                ? undefined
                : (event) => {
                    event.stopPropagation();
                    selectConnector(connector.id);
                    useAppStore.getState().setInspectorTab("props");
                  }
            }
          >
            <path
              d={geometry.path}
              fill="none"
              stroke="transparent"
              strokeWidth={16}
              className="cursor-pointer"
            />
            {selected ? (
              <path
                d={geometry.path}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeOpacity={0.35}
                strokeWidth={7}
                strokeLinecap="round"
              />
            ) : null}
            <path
              d={geometry.path}
              fill="none"
              stroke={stroke}
              strokeWidth={selected ? 2.2 : 1.6}
              strokeLinecap="round"
              strokeDasharray={connector.dashed ? "6 5" : undefined}
            />
            {connector.arrowEnd !== false ? (
              <path
                d={arrowHeadPath(geometry.to, geometry.endAngle, 8)}
                fill="none"
                stroke={stroke}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            ) : null}
            {connector.arrowStart ? (
              <path
                d={arrowHeadPath(geometry.from, geometry.startAngle, 8)}
                fill="none"
                stroke={stroke}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            ) : null}
            {showLabels && connector.label ? (
              <g transform={`translate(${geometry.labelPoint.x}, ${geometry.labelPoint.y})`}>
                <rect
                  x={-Math.max(18, connector.label.length * 3.4)}
                  y={-9}
                  width={Math.max(36, connector.label.length * 6.8)}
                  height={18}
                  rx={2}
                  fill="#1f2937"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={10}
                  fill="#ffffff"
                  style={{ userSelect: "none" }}
                >
                  {connector.label}
                </text>
              </g>
            ) : null}
          </g>
        );
      })}

      {draft ? (
        <g>
          <path
            d={connectorGeometry(draft.from, draft.to, { kind: "curve" }).path}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
          <circle cx={draft.to.x} cy={draft.to.y} r={4} fill="hsl(var(--primary))" />
        </g>
      ) : null}
    </svg>
  );
}

export function ConnectorLabelBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("rounded bg-popover px-1.5 py-0.5 text-[10px] font-medium shadow-sm", className)}>
      {label}
    </span>
  );
}
