import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { createSketch, createSketchStyle, type SketchDocument, type SketchElement } from "@/core/domain/sketch";
import { SketchEditor } from "./SketchEditor";

function Harness({ tool }: { tool: "pen" | "text" }) {
  const [doc, setDoc] = useState<SketchDocument>(createSketch());
  return (
    <SketchEditor
      doc={doc}
      tool={tool}
      style={createSketchStyle()}
      selectedIds={[]}
      fitNonce={0}
      onToolChange={vi.fn()}
      onSelectionChange={vi.fn()}
      onChange={(elements: SketchElement[]) =>
        setDoc((current) => ({ ...current, elements }))
      }
    />
  );
}

describe("ferramentas do desenho nativo", () => {
  it("acumula os pontos da caneta em vez de virar linha reta", () => {
    const onChange = vi.fn();
    const { container } = render(
      <SketchEditor
        doc={createSketch()}
        tool="pen"
        style={createSketchStyle()}
        selectedIds={[]}
        fitNonce={0}
        onToolChange={vi.fn()}
        onSelectionChange={vi.fn()}
        onChange={onChange}
      />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;
    fireEvent.pointerDown(svg, { button: 0, clientX: 10, clientY: 10, pointerId: 1 });
    for (let index = 1; index <= 6; index += 1) {
      fireEvent.pointerMove(svg, { clientX: 10 + index * 8, clientY: 10 + index * 4, pointerId: 1 });
    }
    fireEvent.pointerUp(svg, { clientX: 58, clientY: 34, pointerId: 1 });

    const [elements] = onChange.mock.calls.at(-1) as [SketchElement[]];
    const stroke = elements.find((element) => element.kind === "stroke");
    expect(stroke?.kind).toBe("stroke");
    if (stroke?.kind === "stroke") {
      expect(stroke.points.length).toBeGreaterThanOrEqual(5);
    }
  });

  it("abre a caixa de texto ao clicar com a ferramenta texto", () => {
    const { container } = render(<Harness tool="text" />);
    const svg = container.querySelector("svg") as SVGSVGElement;
    fireEvent.pointerDown(svg, { button: 0, clientX: 40, clientY: 40, pointerId: 2 });
    fireEvent.pointerUp(svg, { clientX: 40, clientY: 40, pointerId: 2 });

    expect(screen.getByLabelText("Editar texto do desenho")).toBeInTheDocument();
  });
});
