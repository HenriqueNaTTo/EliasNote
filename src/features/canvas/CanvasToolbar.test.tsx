import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAppStore } from "@/core/store";
import { makePayload } from "@/test/fixtures";
import { CanvasToolbar } from "./CanvasToolbar";

describe("barra do canvas", () => {
  it("cria um painel colorido com título e fundo escolhidos", async () => {
    const test = makePayload();
    useAppStore.getState().hydrate(test.payload);
    const user = userEvent.setup();

    render(
      <TooltipProvider>
        <CanvasToolbar />
      </TooltipProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Painel colorido" }));
    const title = screen.getByLabelText("Título");
    await user.clear(title);
    await user.type(title, "Inimigos");
    await user.click(screen.getByRole("button", { name: "Cor Verde" }));
    await user.click(screen.getByRole("button", { name: "Criar painel" }));

    const panel = Object.values(useAppStore.getState().boards[test.boardId].nodes).find(
      (node) => node.panel,
    );
    expect(panel).toMatchObject({
      type: "column",
      title: "Inimigos",
      panel: true,
      backgroundColor: "#2f5d3a",
      z: 0,
    });
  });
});
