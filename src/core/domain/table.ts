import { t } from "@/lib/i18n";
import { uid } from "@/lib/utils";
import type { TableColumn, TableData, TableRow } from "./types";

/** Limites de um elemento de tabela. */
export const TABLE_MAX_COLUMNS = 12;
export const TABLE_MAX_ROWS = 100;
export const TABLE_COLUMN_NAME_MAX = 80;
export const TABLE_CELL_MAX_LENGTH = 2000;

export function createTableColumn(
  name = t("core.table.defaultColumnName"),
  id: string = uid("col"),
): TableColumn {
  return { id, name: name.slice(0, TABLE_COLUMN_NAME_MAX) };
}

export function createTableRow(
  columns: readonly TableColumn[],
  values: readonly string[] = [],
  id: string = uid("row"),
): TableRow {
  const cells: Record<string, string> = {};
  columns.forEach((column, index) => {
    cells[column.id] = (values[index] ?? "").slice(0, TABLE_CELL_MAX_LENGTH);
  });
  return { id, cells };
}

/** Tabela inicial de um novo elemento: 3 colunas de exemplo e 3 linhas vazias. */
export function createDefaultTable(): TableData {
  const columns = [1, 2, 3].map((index) =>
    createTableColumn(t("core.table.columnName", { number: index })),
  );
  const rows = [0, 1, 2].map(() => createTableRow(columns));
  return { columns, rows };
}

/** Valida e normaliza tabelas lidas do disco, importação ou templates. */
export function sanitizeTable(raw: unknown): TableData {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rawColumns = Array.isArray(record.columns) ? record.columns : [];
  const columns: TableColumn[] = [];
  const seenColumns = new Set<string>();
  for (const item of rawColumns) {
    if (columns.length >= TABLE_MAX_COLUMNS) break;
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    const rawId = typeof entry.id === "string" ? entry.id.trim() : "";
    const id = rawId && !seenColumns.has(rawId) ? rawId : uid("col");
    seenColumns.add(id);
    const name = typeof entry.name === "string" ? entry.name.slice(0, TABLE_COLUMN_NAME_MAX) : "";
    columns.push({ id, name });
  }
  if (columns.length === 0) return createDefaultTable();

  const rawRows = Array.isArray(record.rows) ? record.rows : [];
  const rows: TableRow[] = [];
  const seenRows = new Set<string>();
  for (const item of rawRows) {
    if (rows.length >= TABLE_MAX_ROWS) break;
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    const rawId = typeof entry.id === "string" ? entry.id.trim() : "";
    const id = rawId && !seenRows.has(rawId) ? rawId : uid("row");
    seenRows.add(id);
    const rawCells =
      entry.cells && typeof entry.cells === "object" ? (entry.cells as Record<string, unknown>) : {};
    const cells: Record<string, string> = {};
    for (const column of columns) {
      const value = rawCells[column.id];
      cells[column.id] =
        typeof value === "string"
          ? value.slice(0, TABLE_CELL_MAX_LENGTH)
          : typeof value === "number" && Number.isFinite(value)
            ? String(value)
            : "";
    }
    rows.push({ id, cells });
  }
  return { columns, rows };
}

/** Clona a tabela gerando novos IDs de colunas, linhas e células. */
export function cloneTableData(table: TableData | undefined): TableData | undefined {
  if (!table) return undefined;
  const idMap = new Map<string, string>();
  const columns = table.columns.map((column) => {
    const id = uid("col");
    idMap.set(column.id, id);
    return { id, name: column.name };
  });
  const rows = table.rows.map((row) => {
    const cells: Record<string, string> = {};
    for (const column of table.columns) {
      const nextId = idMap.get(column.id);
      if (nextId) cells[nextId] = row.cells[column.id] ?? "";
    }
    return { id: uid("row"), cells };
  });
  return { columns, rows };
}

export function addTableColumn(table: TableData, name?: string): TableData {
  if (table.columns.length >= TABLE_MAX_COLUMNS) return table;
  const nextName = (
    name ?? t("core.table.columnName", { number: table.columns.length + 1 })
  ).slice(0, TABLE_COLUMN_NAME_MAX);
  const column = createTableColumn(nextName);
  return {
    columns: [...table.columns, column],
    rows: table.rows.map((row) => ({
      ...row,
      cells: { ...row.cells, [column.id]: row.cells[column.id] ?? "" },
    })),
  };
}

export function addTableRow(table: TableData, values: readonly string[] = []): TableData {
  if (table.rows.length >= TABLE_MAX_ROWS) return table;
  return {
    columns: table.columns,
    rows: [...table.rows, createTableRow(table.columns, values)],
  };
}

export function removeTableColumn(table: TableData, columnId: string): TableData {
  if (table.columns.length <= 1) return table;
  if (!table.columns.some((column) => column.id === columnId)) return table;
  return {
    columns: table.columns.filter((column) => column.id !== columnId),
    rows: table.rows.map((row) => {
      const cells = { ...row.cells };
      delete cells[columnId];
      return { ...row, cells };
    }),
  };
}

export function removeTableRow(table: TableData, rowId: string): TableData {
  if (!table.rows.some((row) => row.id === rowId)) return table;
  return { ...table, rows: table.rows.filter((row) => row.id !== rowId) };
}

export function setTableColumnName(table: TableData, columnId: string, name: string): TableData {
  const nextName = name.slice(0, TABLE_COLUMN_NAME_MAX);
  if (!table.columns.some((column) => column.id === columnId && column.name !== nextName)) return table;
  return {
    ...table,
    columns: table.columns.map((column) =>
      column.id === columnId ? { ...column, name: nextName } : column,
    ),
  };
}

export function setTableCell(
  table: TableData,
  rowId: string,
  columnId: string,
  value: string,
): TableData {
  const row = table.rows.find((candidate) => candidate.id === rowId);
  if (!row || !table.columns.some((column) => column.id === columnId)) return table;
  const nextValue = value.slice(0, TABLE_CELL_MAX_LENGTH);
  if ((row.cells[columnId] ?? "") === nextValue) return table;
  return {
    ...table,
    rows: table.rows.map((candidate) =>
      candidate.id === rowId
        ? { ...candidate, cells: { ...candidate.cells, [columnId]: nextValue } }
        : candidate,
    ),
  };
}

export function clearTableCells(table: TableData): TableData {
  return {
    ...table,
    rows: table.rows.map((row) => ({
      ...row,
      cells: Object.fromEntries(table.columns.map((column) => [column.id, ""])),
    })),
  };
}

function columnName(column: TableColumn, index: number): string {
  return column.name.trim() || t("core.table.columnName", { number: index + 1 });
}

function escapeMarkdownCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>").trim();
}

/** Tabela em Markdown (GFM), usada na exportação do quadro. */
export function tableToMarkdown(table: TableData): string {
  if (table.columns.length === 0) return "";
  const header = `| ${table.columns.map((column, index) => escapeMarkdownCell(columnName(column, index))).join(" | ")} |`;
  const separator = `| ${table.columns.map(() => "---").join(" | ")} |`;
  const rows = table.rows.map(
    (row) =>
      `| ${table.columns
        .map((column) => escapeMarkdownCell(row.cells[column.id] ?? ""))
        .join(" | ")} |`,
  );
  return [header, separator, ...rows].join("\n");
}

/** Tabela em TSV (colunas separadas por tabulação), pronta para colar em planilhas. */
export function tableToTsv(table: TableData): string {
  if (table.columns.length === 0) return "";
  const clean = (value: string) => value.replace(/\t/g, " ").replace(/\r?\n/g, " ").trim();
  const header = table.columns.map((column, index) => clean(columnName(column, index))).join("\t");
  const rows = table.rows.map((row) =>
    table.columns.map((column) => clean(row.cells[column.id] ?? "")).join("\t"),
  );
  return [header, ...rows].join("\n");
}
