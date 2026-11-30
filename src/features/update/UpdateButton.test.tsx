import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";

vi.mock("./updateService", () => ({
  useUpdateCheck: vi.fn(),
  useUpdate: () => ({
    status: "available",
    currentVersion: "0.8.0",
    error: null,
    info: {
      version: "9.9.9",
      tag: "v9.9.9",
      name: "EliasNote v9.9.9",
      url: "https://github.com/HenriqueNaTTo/EliasNote/releases/tag/v9.9.9",
      publishedAt: null,
      assets: [],
    },
  }),
  installUpdate: vi.fn(() => Promise.resolve()),
}));

import { installUpdate } from "./updateService";
import { UpdateButton } from "./UpdateButton";

describe("botão de atualização", () => {
  it("baixa o instalador ao clicar, sem abrir o GitHub", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <UpdateButton />
      </TooltipProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Atualizar para a versão 9.9.9" }));

    await waitFor(() => expect(vi.mocked(installUpdate)).toHaveBeenCalledTimes(1));
  });
});
