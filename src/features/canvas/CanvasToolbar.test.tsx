import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAppStore } from "@/core/store";
import { makePayload } from "@/test/fixtures";
import { CanvasToolbar } from "./CanvasToolbar";

describe("barra do canvas", () => {
  it("seleciona a ferramenta de paleta", async () => {
    const test = makePayload();
    useAppStore.getState().hydrate(test.payload);
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <CanvasToolbar />
      </TooltipProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Paleta" }));
    expect(useAppStore.getState().activeTool).toBe("palette");
  });

  it("seleciona a ferramenta de tabela", async () => {
    const test = makePayload();
    useAppStore.getState().hydrate(test.payload);
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <CanvasToolbar />
      </TooltipProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Tabela" }));
    expect(useAppStore.getState().activeTool).toBe("table");
  });

  it("cria um painel colorido de fundo", async () => {
    const test = makePayload();
    useAppStore.getState().hydrate(test.payload);
    const user = userEvent.setup();

    render(
      <TooltipProvider>
        <CanvasToolbar />
      </TooltipProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Painel colorido" }));
    await user.click(screen.getByRole("button", { name: "Cor Verde" }));
    await user.click(screen.getByRole("button", { name: "Criar painel" }));

    const panel = Object.values(useAppStore.getState().boards[test.boardId].nodes).find(
      (node) => node.type === "panel",
    );
    expect(panel).toMatchObject({
      type: "panel",
      title: "Painel",
      backgroundColor: "#2f5d3a",
      z: 0,
      parentId: null,
    });
  });
});
