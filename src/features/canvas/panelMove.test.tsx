import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import { CanvasNodeView } from "./CanvasNodeView";

describe("painel de fundo", () => {
  it("move junto os elementos que estão sobre ele", async () => {
    const test = makePayload();
    const panel = addNodeToPayload(test, {
      type: "panel",
      x: 0,
      y: 0,
      w: 400,
      h: 300,
      title: "Inimigos",
      backgroundColor: "#2f5d3a",
    });
    const note = addNodeToPayload(test, {
      type: "note",
      x: 40,
      y: 40,
      w: 120,
      h: 80,
      title: "Sobre o painel",
    });
    const partial = addNodeToPayload(test, {
      type: "note",
      x: 350,
      y: 40,
      w: 120,
      h: 80,
      title: "Parcialmente fora",
    });
    useAppStore.getState().hydrate(test.payload);
    const user = userEvent.setup();

    const { container } = render(
      <CanvasNodeView
        node={useAppStore.getState().boards[test.boardId].nodes[panel.id]}
        zoom={1}
        connectorMode={false}
        getWorldPoint={(x, y) => ({ x, y })}
        onStartConnector={() => undefined}
      />,
    );

    const surface = container.querySelector(".node-panel");
    expect(surface).not.toBeNull();

    await user.pointer([
      { keys: "[MouseLeft>]", target: surface as Element, coords: { clientX: 0, clientY: 0 } },
      { target: document.body, coords: { clientX: 120, clientY: 80 } },
      { keys: "[/MouseLeft]", target: document.body, coords: { clientX: 120, clientY: 80 } },
    ]);

    const nodes = useAppStore.getState().boards[test.boardId].nodes;
    expect(nodes[panel.id].x).toBe(120);
    expect(nodes[panel.id].y).toBe(80);
    expect(nodes[note.id].x).toBe(160);
    expect(nodes[note.id].y).toBe(120);
    expect(nodes[partial.id].x).toBe(350);
    expect(nodes[partial.id].y).toBe(40);
  });
});
