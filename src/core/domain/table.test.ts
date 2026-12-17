import { describe, expect, it } from "vitest";
import {
  TABLE_MAX_COLUMNS,
  addTableColumn,
  addTableRow,
  clearTableCells,
  cloneTableData,
  createDefaultTable,
  createTableColumn,
  createTableRow,
  removeTableColumn,
  removeTableRow,
  sanitizeTable,
  setTableCell,
  setTableColumnName,
  tableToMarkdown,
  tableToTsv,
} from "./table";
import { nodeTexts } from "./constants";
import { createNode } from "./factories";

describe("domínio de tabela", () => {
  it("cria a tabela padrão com 3 colunas e 3 linhas vazias", () => {
    const table = createDefaultTable();
    expect(table.columns.map((column) => column.name)).toEqual([
      "Coluna 1",
      "Coluna 2",
      "Coluna 3",
    ]);
    expect(table.rows).toHaveLength(3);
    const firstRow = table.rows[0];
    expect(Object.keys(firstRow.cells).sort()).toEqual(
      table.columns.map((column) => column.id).sort(),
    );
    expect(Object.values(firstRow.cells)).toEqual(["", "", ""]);
  });

  it("sanitiza tabelas corrompidas, gera IDs e converte valores", () => {
    const sanitized = sanitizeTable({
      columns: [
        { id: "c1", name: "Item" },
        { id: "c1", name: "Duplicada" },
        { name: 42 },
        null,
      ],
      rows: [
        { id: "r1", cells: { c1: "Espada", extra: "ignorar" } },
        { cells: { c1: 10 } },
        "invalido",
      ],
    });
    expect(sanitized.columns).toHaveLength(3);
    expect(sanitized.columns[0].id).toBe("c1");
    expect(sanitized.columns[1].id).not.toBe("c1");
    expect(sanitized.columns[2].name).toBe("");
    expect(sanitized.rows).toHaveLength(2);
    expect(sanitized.rows[0].cells.c1).toBe("Espada");
    expect(sanitized.rows[0].cells[sanitized.columns[1].id]).toBe("");
    expect(sanitized.rows[1].cells.c1).toBe("10");
    expect(sanitized.rows[1].cells.extra).toBeUndefined();

    const fallback = sanitizeTable({ columns: [], rows: [] });
    expect(fallback.columns).toHaveLength(3);
    expect(fallback.rows).toHaveLength(3);
  });

  it("adiciona, renomeia, edita e remove linhas e colunas sem mutar a original", () => {
    const base = createDefaultTable();
    const renamed = setTableColumnName(base, base.columns[0].id, "Item");
    expect(renamed.columns[0].name).toBe("Item");
    expect(base.columns[0].name).toBe("Coluna 1");

    const firstRowId = base.rows[0].id;
    const firstColId = base.columns[0].id;
    const withCell = setTableCell(base, firstRowId, firstColId, "Espada");
    expect(withCell.rows[0].cells[firstColId]).toBe("Espada");
    expect(base.rows[0].cells[firstColId]).toBe("");

    const addedRow = addTableRow(withCell);
    expect(addedRow.rows).toHaveLength(4);
    expect(addedRow.rows[3].cells[firstColId]).toBe("");

    const addedColumn = addTableColumn(withCell, "Dano");
    expect(addedColumn.columns).toHaveLength(4);
    expect(addedColumn.columns[3].name).toBe("Dano");
    expect(addedColumn.rows[0].cells[firstColId]).toBe("Espada");

    const removedColumn = removeTableColumn(addedColumn, addedColumn.columns[1].id);
    expect(removedColumn.columns).toHaveLength(3);
    expect(Object.keys(removedColumn.rows[0].cells)).not.toContain(addedColumn.columns[1].id);
    expect(removedColumn.rows[0].cells[firstColId]).toBe("Espada");

    const removedRow = removeTableRow(removedColumn, firstRowId);
    expect(removedRow.rows).toHaveLength(2);
    expect(removedRow.rows.some((row) => row.id === firstRowId)).toBe(false);

    const cleared = clearTableCells(withCell);
    expect(cleared.rows[0].cells[firstColId]).toBe("");
  });

  it("não remove a última coluna e respeita os limites de colunas", () => {
    let table = { columns: [createTableColumn("Única")], rows: [createTableRow([{ id: "c", name: "Única" }], ["x"], "r")] };
    table = removeTableColumn(table, table.columns[0].id);
    expect(table.columns).toHaveLength(1);

    let wide = createDefaultTable();
    for (let index = 0; index < TABLE_MAX_COLUMNS + 5; index += 1) {
      wide = addTableColumn(wide, `Coluna extra ${index}`);
    }
    expect(wide.columns).toHaveLength(TABLE_MAX_COLUMNS);
  });

  it("clona gerando novos IDs e preservando os valores das células", () => {
    const base = createDefaultTable();
    const filled = setTableCell(base, base.rows[0].id, base.columns[0].id, "Espada");
    const cloned = cloneTableData(filled)!;
    expect(cloned).toBeDefined();
    expect(cloned.columns[0].id).not.toBe(filled.columns[0].id);
    expect(cloned.rows[0].id).not.toBe(filled.rows[0].id);
    expect(cloned.rows[0].cells[cloned.columns[0].id]).toBe("Espada");
    expect(cloned.rows[0].cells[filled.columns[0].id]).toBeUndefined();
    expect(cloneTableData(undefined)).toBeUndefined();
  });

  it("exporta Markdown e TSV escapando separadores", () => {
    const table = {
      columns: [
        { id: "c1", name: "Item" },
        { id: "c2", name: "Notas" },
      ],
      rows: [
        { id: "r1", cells: { c1: "Espada | longa", c2: "linha 1\nlinha 2" } },
        { id: "r2", cells: { c1: "Poção", c2: "cura\tdano" } },
      ],
    };
    const markdown = tableToMarkdown(table);
    expect(markdown).toContain("| Item | Notas |");
    expect(markdown).toContain("| --- | --- |");
    expect(markdown).toContain("| Espada \\| longa | linha 1<br>linha 2 |");
    expect(markdown).toContain("| Poção | cura\tdano |");

    const tsv = tableToTsv(table);
    expect(tsv.split("\n")).toEqual(["Item\tNotas", "Espada | longa\tlinha 1 linha 2", "Poção\tcura dano"]);
  });

  it("alimenta a busca global com nomes de colunas e células", () => {
    const table = createDefaultTable();
    const withCell = setTableCell(table, table.rows[0].id, table.columns[0].id, "Espada lendária");
    const node = createNode("board", { type: "table", x: 0, y: 0, title: "Balanceamento", table: withCell });
    expect(node.title).toBe("Balanceamento");
    expect(node.table?.columns).toHaveLength(3);
    expect(nodeTexts(node).join(" ")).toContain("Espada lendária");
  });
});
