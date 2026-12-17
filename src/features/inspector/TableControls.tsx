import { Copy, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  TABLE_MAX_COLUMNS,
  TABLE_MAX_ROWS,
  addTableColumn,
  addTableRow,
  clearTableCells,
  removeTableColumn,
  setTableColumnName,
  tableToTsv,
} from "@/core/domain/table";
import type { CanvasNode, TableData } from "@/core/domain/types";
import { useAppStore } from "@/core/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Controles de estrutura de uma tabela no inspector do nó. */
export function TableControls({ node }: { node: CanvasNode }) {
  const updateNode = useAppStore((state) => state.updateNode);
  const table = node.table ?? { columns: [], rows: [] };

  const commit = (next: TableData, label = "Editar tabela") => {
    if (next === table) return;
    updateNode(node.id, { table: next }, { label });
  };

  const hasCells = table.rows.some((row) =>
    table.columns.some((column) => (row.cells[column.id] ?? "").trim() !== ""),
  );

  const copyTsv = async () => {
    try {
      await navigator.clipboard.writeText(tableToTsv(table));
      toast.success("Tabela copiada");
    } catch {
      toast.error("Não foi possível copiar para o clipboard");
    }
  };

  return (
    <div>
      <p className="mb-1.5 mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Tabela
      </p>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10.5px] text-muted-foreground">
          {table.rows.length} {table.rows.length === 1 ? "linha" : "linhas"} · {table.columns.length}{" "}
          de {TABLE_MAX_COLUMNS} colunas
        </span>
        <Button
          variant="outline"
          size="xs"
          onClick={() => void copyTsv()}
          disabled={table.columns.length === 0}
        >
          <Copy className="h-3 w-3" /> Copiar
        </Button>
      </div>

      <div className="mb-2 grid grid-cols-2 gap-1.5">
        <Button
          variant="subtle"
          size="xs"
          aria-label="Adicionar linha"
          onClick={() => commit(addTableRow(table), "Adicionar linha")}
          disabled={table.rows.length >= TABLE_MAX_ROWS}
        >
          <Plus className="h-3 w-3" /> Linha
        </Button>
        <Button
          variant="subtle"
          size="xs"
          aria-label="Adicionar coluna"
          onClick={() => commit(addTableColumn(table), "Adicionar coluna")}
          disabled={table.columns.length >= TABLE_MAX_COLUMNS}
        >
          <Plus className="h-3 w-3" /> Coluna
        </Button>
      </div>

      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Colunas
      </p>
      <ul className="space-y-1.5">
        {table.columns.map((column, index) => (
          <li
            key={column.id}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-card p-1.5"
          >
            <span className="w-4 shrink-0 text-center text-[10px] tabular-nums text-muted-foreground">
              {index + 1}
            </span>
            <Input
              value={column.name}
              onChange={(event) =>
                commit(
                  setTableColumnName(table, column.id, event.target.value),
                  "Editar nome da coluna",
                )
              }
              aria-label={`Nome da coluna ${index + 1}`}
              placeholder={`Coluna ${index + 1}`}
              className="h-6 px-1.5 text-[10.5px]"
            />
            <button
              type="button"
              onClick={() => commit(removeTableColumn(table, column.id), "Remover coluna")}
              disabled={table.columns.length <= 1}
              aria-label={`Remover coluna ${column.name.trim() || index + 1}`}
              title="Remover coluna"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-start justify-between gap-2">
        <p className="text-[10px] leading-snug text-muted-foreground">
          Edite as células e remova linhas direto na tabela do quadro. Duplo clique não abre editor:
          a edição é toda inline.
        </p>
        {hasCells ? (
          <Button
            variant="ghost"
            size="xs"
            className="shrink-0 text-muted-foreground"
            onClick={() => commit(clearTableCells(table), "Limpar células")}
          >
            Limpar células
          </Button>
        ) : null}
      </div>
    </div>
  );
}
