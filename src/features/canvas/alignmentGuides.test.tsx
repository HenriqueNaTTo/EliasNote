import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import type { AlignmentGuide } from "@/core/domain/alignment";
import { CanvasNodeView } from "./CanvasNodeView";
import { AlignmentGuides } from "./AlignmentGuides";

function setup() {
  const test = makePayload("Guias");
  const target = addNodeToPayload(test, { type: "note", x: 300, y: 100, w: 100, h: 80, title: "Alvo" });
  const moving = addNodeToPayload(test, { type: "note", x: 100, y: 300, w: 100, h: 80, title: "Mover" });
  useAppStore.getState().hydrate(test.payload);
  return { test, target, moving };
}

describe("guias inteligentes no canvas", () => {
  it("desenha linhas verticais e horizontais", () => {
    const { container } = render(
      <AlignmentGuides
        guides={[
          { axis: "x", position: 100, start: 0, end: 200 },
          { axis: "y", position: 50, start: 10, end: 300 },
        ]}
      />,
    );
    const lines = container.querySelectorAll("[data-alignment-guides] line");
    expect(lines).toHaveLength(2);
    expect(lines[0].getAttribute("x1")).toBe("100");
    expect(lines[0].getAttribute("y1")).toBe("0");
    expect(lines[1].getAttribute("y1")).toBe("50");
    expect(lines[1].getAttribute("x2")).toBe("300");
  });

  it("encaixa o elemento arrastado na borda do vizinho e exibe a guia até soltar", async () => {
    const { test, moving } = setup();
    const guidesLog: AlignmentGuide[][] = [];
    const user = userEvent.setup();

    render(
      <CanvasNodeView
        node={useAppStore.getState().boards[test.boardId].nodes[moving.id]}
        zoom={1}
        connectorMode={false}
        getWorldPoint={(x, y) => ({ x, y })}
        onStartConnector={() => undefined}
        onGuidesChange={(guides) => guidesLog.push(guides)}
      />,
    );

    const element = screen.getByText("Mover");
    await user.pointer([
      { keys: "[MouseLeft>]", target: element, coords: { clientX: 0, clientY: 0 } },
      { target: document.body, coords: { clientX: 196, clientY: 0 } },
      { keys: "[/MouseLeft]", target: document.body, coords: { clientX: 196, clientY: 0 } },
    ]);

    expect(useAppStore.getState().boards[test.boardId].nodes[moving.id].x).toBe(300);
    expect(
      guidesLog.some((guides) =>
        guides.some((guide) => guide.axis === "x" && guide.position === 300),
      ),
    ).toBe(true);
    expect(guidesLog[guidesLog.length - 1]).toEqual([]);
  });

  it("não encaixa quando as guias inteligentes estão desligadas", async () => {
    const { test, moving } = setup();
    useAppStore.getState().updateSettings({ smartGuides: false });
    const user = userEvent.setup();

    render(
      <CanvasNodeView
        node={useAppStore.getState().boards[test.boardId].nodes[moving.id]}
        zoom={1}
        connectorMode={false}
        getWorldPoint={(x, y) => ({ x, y })}
        onStartConnector={() => undefined}
      />,
    );

    const element = screen.getByText("Mover");
    await user.pointer([
      { keys: "[MouseLeft>]", target: element, coords: { clientX: 0, clientY: 0 } },
      { target: document.body, coords: { clientX: 196, clientY: 0 } },
      { keys: "[/MouseLeft]", target: document.body, coords: { clientX: 196, clientY: 0 } },
    ]);

    expect(useAppStore.getState().boards[test.boardId].nodes[moving.id].x).toBe(296);
  });
});
