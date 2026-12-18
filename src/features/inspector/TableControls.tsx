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
import { useT } from "@/features/i18n/useT";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Controles de estrutura de uma tabela no inspector do nó. */
export function TableControls({ node }: { node: CanvasNode }) {
  const t = useT();
  const updateNode = useAppStore((state) => state.updateNode);
  const table = node.table ?? { columns: [], rows: [] };

  const commit = (next: TableData, label = t("inspector.action.editTable")) => {
    if (next === table) return;
    updateNode(node.id, { table: next }, { label });
  };

  const hasCells = table.rows.some((row) =>
    table.columns.some((column) => (row.cells[column.id] ?? "").trim() !== ""),
  );

  const copyTsv = async () => {
    try {
      await navigator.clipboard.writeText(tableToTsv(table));
      toast.success(t("inspector.table.copied"));
    } catch {
      toast.error(t("inspector.copyFailed"));
    }
  };

  return (
    <div>
      <p className="mb-1.5 mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t("inspector.table.title")}
      </p>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10.5px] text-muted-foreground">
          {t(
            table.rows.length === 1 ? "inspector.table.countSingular" : "inspector.table.count",
            {
              rows: table.rows.length,
              cols: table.columns.length,
              max: TABLE_MAX_COLUMNS,
            },
          )}
        </span>
        <Button
          variant="outline"
          size="xs"
          onClick={() => void copyTsv()}
          disabled={table.columns.length === 0}
        >
          <Copy className="h-3 w-3" /> {t("common.copy")}
        </Button>
      </div>

      <div className="mb-2 grid grid-cols-2 gap-1.5">
        <Button
          variant="subtle"
          size="xs"
          aria-label={t("inspector.table.addRow")}
          onClick={() => commit(addTableRow(table), t("inspector.table.addRow"))}
          disabled={table.rows.length >= TABLE_MAX_ROWS}
        >
          <Plus className="h-3 w-3" /> {t("inspector.table.row")}
        </Button>
        <Button
          variant="subtle"
          size="xs"
          aria-label={t("inspector.table.addColumn")}
          onClick={() => commit(addTableColumn(table), t("inspector.table.addColumn"))}
          disabled={table.columns.length >= TABLE_MAX_COLUMNS}
        >
          <Plus className="h-3 w-3" /> {t("inspector.table.column")}
        </Button>
      </div>

      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t("inspector.table.columnsTitle")}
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
                  t("inspector.action.editColumnName"),
                )
              }
              aria-label={t("inspector.table.columnNameAria", { index: index + 1 })}
              placeholder={t("inspector.table.columnPlaceholder", { index: index + 1 })}
              className="h-6 px-1.5 text-[10.5px]"
            />
            <button
              type="button"
              onClick={() => commit(removeTableColumn(table, column.id), t("inspector.table.removeColumnTitle"))}
              disabled={table.columns.length <= 1}
              aria-label={t("inspector.table.removeColumnAria", {
                name: column.name.trim() || String(index + 1),
              })}
              title={t("inspector.table.removeColumnTitle")}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-start justify-between gap-2">
        <p className="text-[10px] leading-snug text-muted-foreground">
          {t("inspector.table.hint")}
        </p>
        {hasCells ? (
          <Button
            variant="ghost"
            size="xs"
            className="shrink-0 text-muted-foreground"
            onClick={() => commit(clearTableCells(table), t("inspector.table.clearCells"))}
          >
            {t("inspector.table.clearCells")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
