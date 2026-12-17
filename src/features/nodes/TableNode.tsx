import { useRef } from "react";
import { Copy, Plus, Table2, X } from "lucide-react";
import { toast } from "sonner";
import {
  TABLE_MAX_COLUMNS,
  TABLE_MAX_ROWS,
  addTableColumn,
  addTableRow,
  createDefaultTable,
  removeTableColumn,
  removeTableRow,
  setTableCell,
  setTableColumnName,
  tableToTsv,
} from "@/core/domain/table";
import type { TableData } from "@/core/domain/types";
import { useAppStore } from "@/core/store";
import { cn } from "@/lib/utils";
import { nodeColorClass, stopDrag } from "./nodeUi";
import type { NodeProps } from "./types";

/** Elemento de tabela editável: células, cabeçalhos, linhas e colunas inline. */
export function TableNode({ node }: NodeProps) {
  const updateNode = useAppStore((state) => state.updateNode);
  const tableRef = useRef<HTMLDivElement>(null);
  const table = node.table ?? createDefaultTable();

  const commit = (next: TableData, label: string, coalesceKey?: string) => {
    if (next === table) return;
    updateNode(node.id, { table: next }, { label, coalesceKey });
  };

  const copyTable = async () => {
    try {
      await navigator.clipboard.writeText(tableToTsv(table));
      toast.success("Tabela copiada");
    } catch {
      toast.error("Não foi possível copiar para o clipboard");
    }
  };

  const focusNextRow = (rowIndex: number, columnIndex: number) => {
    const next = tableRef.current?.querySelector<HTMLInputElement>(
      `[data-table-cell="${rowIndex + 1}:${columnIndex}"]`,
    );
    if (next) {
      next.focus();
      next.select();
    }
  };

  return (
    <div
      className={cn(
        "node-surface flex h-full flex-col overflow-hidden rounded-none border",
        nodeColorClass(node.color),
      )}
    >
      <div className="flex shrink-0 items-center gap-1.5 border-b border-border/70 px-2.5 py-2">
        <Table2 className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden />
        <input
          data-no-drag
          value={node.title ?? ""}
          onChange={(event) =>
            updateNode(node.id, { title: event.target.value }, { label: "Editar tabela" })
          }
          onPointerDown={stopDrag}
          placeholder="Tabela"
          aria-label="Título da tabela"
          className="node-input min-w-0 flex-1 text-[12px] font-semibold placeholder:opacity-40"
        />
        <span className="shrink-0 text-[9.5px] font-medium tabular-nums text-muted-foreground">
          {table.columns.length}×{table.rows.length}
        </span>
      </div>

      <div
        ref={tableRef}
        data-wheel-scroll
        className="scrollbar-thin min-h-0 flex-1 overflow-auto"
      >
        <table
          className="w-full table-fixed border-collapse text-[11px]"
          style={{ minWidth: Math.max(200, table.columns.length * 112 + 28) }}
        >
          <thead className="sticky top-0 z-10">
            <tr>
              {table.columns.map((column, columnIndex) => (
                <th
                  key={column.id}
                  className="group/col border-b border-r border-border/60 p-0 text-left font-medium"
                  style={{ backgroundColor: "var(--node-bg)" }}
                >
                  <div className="flex items-center">
                    <input
                      data-no-drag
                      value={column.name}
                      onChange={(event) =>
                        commit(
                          setTableColumnName(table, column.id, event.target.value),
                          "Editar coluna",
                          `table:col:${node.id}:${column.id}`,
                        )
                      }
                      onPointerDown={stopDrag}
                      aria-label={`Nome da coluna ${columnIndex + 1}`}
                      placeholder={`Coluna ${columnIndex + 1}`}
                      className="node-input min-w-0 flex-1 px-2 py-1.5 text-[10.5px] font-semibold placeholder:opacity-40"
                    />
                    <button
                      type="button"
                      data-no-drag
                      onPointerDown={stopDrag}
                      onClick={() =>
                        commit(removeTableColumn(table, column.id), "Remover coluna")
                      }
                      disabled={table.columns.length <= 1}
                      aria-label={`Remover coluna ${column.name.trim() || columnIndex + 1}`}
                      title="Remover coluna"
                      className="mr-1 grid h-4 w-4 shrink-0 place-items-center rounded text-muted-foreground/50 opacity-0 transition-opacity hover:bg-foreground/5 hover:text-foreground focus-visible:opacity-100 disabled:pointer-events-none group-hover/col:opacity-100"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                </th>
              ))}
              <th
                className="w-7 border-b border-border/60 p-0"
                style={{ backgroundColor: "var(--node-bg)" }}
                aria-hidden="true"
              />
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={row.id} className="group/row">
                {table.columns.map((column, columnIndex) => (
                  <td
                    key={column.id}
                    className="border-b border-r border-border/60 p-0 align-top group-last/row:border-b-0"
                  >
                    <input
                      data-no-drag
                      data-table-cell={`${rowIndex}:${columnIndex}`}
                      value={row.cells[column.id] ?? ""}
                      onChange={(event) =>
                        commit(
                          setTableCell(table, row.id, column.id, event.target.value),
                          "Editar célula",
                          `table:cell:${node.id}:${row.id}:${column.id}`,
                        )
                      }
                      onPointerDown={stopDrag}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter") return;
                        event.preventDefault();
                        if (rowIndex + 1 < table.rows.length) {
                          focusNextRow(rowIndex, columnIndex);
                        } else {
                          event.currentTarget.blur();
                        }
                      }}
                      aria-label={`${column.name.trim() || `Coluna ${columnIndex + 1}`}, linha ${rowIndex + 1}`}
                      placeholder="…"
                      className="node-input block w-full px-2 py-1.5 text-[11px] leading-snug placeholder:opacity-30 focus:bg-foreground/5"
                    />
                  </td>
                ))}
                <td className="w-7 border-b border-border/60 p-0 text-center align-middle group-last/row:border-b-0">
                  <button
                    type="button"
                    data-no-drag
                    onPointerDown={stopDrag}
                    onClick={() => commit(removeTableRow(table, row.id), "Remover linha")}
                    aria-label={`Remover linha ${rowIndex + 1}`}
                    title="Remover linha"
                    className="mx-auto grid h-5 w-5 place-items-center rounded text-muted-foreground/40 opacity-40 transition-opacity hover:bg-foreground/5 hover:text-foreground hover:opacity-100 focus-visible:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {table.rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 px-3 py-5 text-center text-muted-foreground">
            <p className="text-[11px] leading-snug">
              Nenhuma linha ainda. Adicione a primeira para começar.
            </p>
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-1 border-t border-border/70 px-2 py-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-no-drag
            onPointerDown={stopDrag}
            onClick={() => commit(addTableRow(table), "Adicionar linha")}
            disabled={table.rows.length >= TABLE_MAX_ROWS}
            aria-label="Adicionar linha"
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground disabled:opacity-40"
          >
            <Plus className="h-3 w-3" /> Linha
          </button>
          <button
            type="button"
            data-no-drag
            onPointerDown={stopDrag}
            onClick={() => commit(addTableColumn(table), "Adicionar coluna")}
            disabled={table.columns.length >= TABLE_MAX_COLUMNS}
            aria-label="Adicionar coluna"
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground disabled:opacity-40"
          >
            <Plus className="h-3 w-3" /> Coluna
          </button>
        </div>
        <button
          type="button"
          data-no-drag
          onPointerDown={stopDrag}
          onClick={() => void copyTable()}
          disabled={table.columns.length === 0}
          aria-label="Copiar tabela"
          title="Copiar como TSV para planilhas"
          className="grid h-5 w-5 place-items-center rounded text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground disabled:opacity-40"
        >
          <Copy className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
