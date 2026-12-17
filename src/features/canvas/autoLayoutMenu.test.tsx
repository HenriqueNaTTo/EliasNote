import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "@/core/store";
import { createConnector } from "@/core/domain/factories";
import { addNodeToPayload, makePayload } from "@/test/fixtures";
import { CanvasNodeView } from "./CanvasNodeView";

describe("auto-layout pelo menu de contexto", () => {
  it("organiza o diagrama em árvore usando os conectores da seleção", async () => {
    const test = makePayload();
    const root = addNodeToPayload(test, {
      type: "note",
      x: 0,
      y: 0,
      w: 200,
      h: 100,
      title: "Raiz",
      content: "",
    });
    const child = addNodeToPayload(test, {
      type: "note",
      x: 500,
      y: 300,
      w: 200,
      h: 100,
      title: "Filho",
      content: "",
    });
    const board = test.payload.boards[test.boardId];
    const connector = createConnector(board.id, root.id, child.id);
    board.connectors[connector.id] = connector;
    useAppStore.getState().hydrate(test.payload);
    useAppStore.getState().select([root.id, child.id]);
    const user = userEvent.setup();

    render(
      <CanvasNodeView
        node={useAppStore.getState().boards[test.boardId].nodes[root.id]}
        zoom={1}
        connectorMode={false}
        getWorldPoint={() => ({ x: 0, y: 0 })}
        onStartConnector={() => undefined}
      />,
    );

    fireEvent.contextMenu(screen.getByText("Raiz"));
    await user.click(await screen.findByText("Organizar em árvore"));

    const afterRoot = useAppStore.getState().boards[test.boardId].nodes[root.id];
    const afterChild = useAppStore.getState().boards[test.boardId].nodes[child.id];
    expect(afterRoot.x).toBe(0);
    expect(afterChild.x).toBeGreaterThan(afterRoot.x + afterRoot.w);
    expect(useAppStore.getState().history.past.at(-1)?.label).toBe("Auto-layout em árvore");
  });
});
