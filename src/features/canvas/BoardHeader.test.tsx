import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAppStore } from "@/core/store";
import { makePayload } from "@/test/fixtures";
import { BoardHeader } from "./BoardHeader";

describe("cabeçalho do quadro", () => {
  it("usa fundo translúcido com blur atrás dos textos", () => {
    const test = makePayload();
    useAppStore.getState().hydrate(test.payload);

    const { container } = render(
      <TooltipProvider>
        <BoardHeader board={test.payload.boards[test.boardId]} />
      </TooltipProvider>,
    );

    const header = container.querySelector("[data-canvas-ui]");
    expect(header).not.toBeNull();
    expect(header?.className).toContain("backdrop-blur-md");
    expect(header?.className).toContain("bg-background/60");
  });
});
