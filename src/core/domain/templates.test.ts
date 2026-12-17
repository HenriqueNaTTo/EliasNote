import { describe, expect, it } from "vitest";
import { TEMPLATES, boardToTemplatePayload, instantiateTemplate, templateCategories } from "./templates";
import { createBoard, createWorkspace } from "./factories";
import { TEMPLATE_PAYLOAD } from "@/test/fixtures";
import type { CanvasNode } from "./types";

function board() {
  const workspace = createWorkspace("Teste");
  return createBoard({ workspaceId: workspace.id, title: "Origem" });
}

describe("templates", () => {
  it("instancia colunas com filhos posicionados e conectores", () => {
    const target = board();
    const { nodes, connectors } = instantiateTemplate(target, TEMPLATE_PAYLOAD, { x: 100, y: 50 });
    expect(nodes).toHaveLength(4);
    expect(connectors).toHaveLength(1);
    const column = nodes.find((node) => node.type === "column") as CanvasNode;
    const children = nodes.filter((node) => node.parentId === column.id);
    expect(children).toHaveLength(2);
    expect(children[0].x).toBe(column.x + 12);
    expect(children[0].y).toBe(column.y + 46 + 12);
    expect(children[1].y).toBeGreaterThan(children[0].y);
    expect(column.h).toBeGreaterThanOrEqual(children[1].y + children[1].h - column.y);
    expect(connectors[0].from.nodeId).toBe(column.id);
  });

  it("mantém todos os templates embutidos válidos e com conteúdo", () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(8);
    for (const template of TEMPLATES) {
      const payload = template.build();
      expect(payload.items.length).toBeGreaterThan(0);
      const target = board();
      const { nodes } = instantiateTemplate(target, payload, { x: 0, y: 0 });
      expect(nodes.length).toBeGreaterThan(0);
      for (const node of nodes) {
        expect(Number.isFinite(node.x)).toBe(true);
        expect(node.w).toBeGreaterThan(0);
      }
    }
  });

  it("traz templates de jogo com snippets prontos", () => {
    const gameTemplates = TEMPLATES.filter((template) => template.category === "jogo");
    expect(gameTemplates.length).toBeGreaterThanOrEqual(4);
    expect(templateCategories().some((category) => category.id === "jogo")).toBe(true);

    for (const template of gameTemplates) {
      const target = board();
      const { nodes } = instantiateTemplate(target, template.build(), { x: 0, y: 0 });
      const codeNodes = nodes.filter((node) => node.type === "code");
      expect(codeNodes.length).toBeGreaterThan(0);
      for (const node of codeNodes) {
        expect(node.content?.length ?? 0).toBeGreaterThan(0);
        expect(node.language).toBeTruthy();
      }
    }
  });

  it("inclui um nó de paleta editável no modelo de moodboard", () => {
    const moodboard = TEMPLATES.find((template) => template.id === "moodboard");
    expect(moodboard).toBeDefined();
    const payload = moodboard?.build();
    const paletteItem = payload?.items.find((item) => item.type === "palette");
    expect(paletteItem?.fields?.palette?.length).toBe(3);
    const target = board();
    const { nodes } = instantiateTemplate(target, payload!, { x: 0, y: 0 });
    const palette = nodes.find((node) => node.type === "palette");
    expect(palette?.palette?.map((swatch) => swatch.color)).toEqual([
      "#ffbf00",
      "#d42511",
      "#257ef4",
    ]);
    expect(palette?.palette?.every((swatch) => Boolean(swatch.id))).toBe(true);
  });

  it("inclui uma tabela editável no modelo de GDD e preserva no round-trip de modelo", () => {
    const gdd = TEMPLATES.find((template) => template.id === "gdd");
    expect(gdd).toBeDefined();
    const payload = gdd!.build();
    const tableItem = payload.items.find((item) => item.type === "table");
    expect(tableItem?.fields?.table?.columns.map((column) => column.name)).toEqual([
      "Item",
      "Dano",
      "Custo",
    ]);
    const target = board();
    const { nodes } = instantiateTemplate(target, payload, { x: 0, y: 0 });
    const table = nodes.find((node) => node.type === "table");
    expect(table?.title).toBe("Balanceamento inicial");
    expect(table?.table?.rows).toHaveLength(2);
    const columns = table?.table?.columns ?? [];
    expect(columns).toHaveLength(3);
    expect(table?.table?.rows[0].cells[columns[0].id]).toBe("Espada");

    for (const node of nodes) target.nodes[node.id] = node;
    const exported = boardToTemplatePayload(target, "GDD");
    const exportedTable = exported.items.find((item) => item.type === "table");
    expect(exportedTable?.fields?.table?.rows).toHaveLength(2);
    const second = board();
    const reimported = instantiateTemplate(second, exported, { x: 0, y: 0 });
    const reimportedTable = reimported.nodes.find((node) => node.type === "table");
    const reimportedColumns = reimportedTable?.table?.columns ?? [];
    expect(reimportedTable?.table?.rows[0].cells[reimportedColumns[0].id]).toBe("Espada");
  });

  it("exporta o quadro como modelo e reimporta preservando conteúdo", () => {
    const target = board();
    const payload = TEMPLATE_PAYLOAD;
    const { nodes } = instantiateTemplate(target, payload, { x: 0, y: 0 });
    for (const node of nodes) target.nodes[node.id] = node;

    const exported = boardToTemplatePayload(target, "Meu modelo");
    expect(exported.items.length).toBe(2);
    const columnItem = exported.items.find((item) => item.type === "column");
    expect(columnItem?.children).toHaveLength(2);
    expect(exported.items.every((item) => !("content" in (item.fields ?? {}) && item.fields?.content === undefined))).toBe(true);
    expect(exported.title).toBe("Meu modelo");

    const second = board();
    const reimported = instantiateTemplate(second, exported, { x: 20, y: 20 });
    expect(reimported.nodes).toHaveLength(4);
    const note = reimported.nodes.find((node) => node.type === "note" && node.title === "Nota solta");
    expect(note?.content).toBe("Texto");
  });
});
