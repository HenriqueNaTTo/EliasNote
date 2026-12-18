import type { AlignmentGuide } from "@/core/domain/alignment";

/** Desenha as linhas de guias inteligentes em coordenadas do mundo. */
export function AlignmentGuides({ guides }: { guides: readonly AlignmentGuide[] }) {
  if (guides.length === 0) return null;
  return (
    <svg
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width={1}
      height={1}
      aria-hidden
      data-alignment-guides
    >
      {guides.map((guide, index) => {
        const vertical = guide.axis === "x";
        return (
          <line
            key={`${guide.axis}-${guide.position}-${guide.start}-${guide.end}-${index}`}
            x1={vertical ? guide.position : guide.start}
            y1={vertical ? guide.start : guide.position}
            x2={vertical ? guide.position : guide.end}
            y2={vertical ? guide.end : guide.position}
            stroke="#ff3b7f"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            shapeRendering="crispEdges"
          />
        );
      })}
    </svg>
  );
}
