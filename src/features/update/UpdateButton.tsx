import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { installUpdate, useUpdate, useUpdateCheck } from "./updateService";

/**
 * Botão do topo direito que só aparece quando existe uma versão mais nova
 * publicada no GitHub. O clique baixa e abre o instalador da plataforma atual.
 */
export function UpdateButton() {
  useUpdateCheck();
  const { status, info } = useUpdate();
  const downloading = status === "downloading";

  if (!info || (status !== "available" && !downloading)) return null;

  const download = () => {
    void installUpdate()
      .then(() => {
        toast.success("Instalador baixado", {
          description: "O instalador foi aberto. Siga as etapas para atualizar o EliasNote.",
        });
      })
      .catch((error) => {
        toast.error("Não foi possível baixar a atualização", {
          description: error instanceof Error ? error.message : String(error),
        });
      });
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={downloading}
          onClick={download}
          className="h-7 shrink-0 gap-1.5 border-primary/40 bg-primary/10 px-2 text-[11px] font-medium text-primary hover:bg-primary/20 hover:text-primary"
          aria-label={`Atualizar para a versão ${info.version}`}
        >
          {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{downloading ? "Baixando…" : "Atualizar"}</span>
          <span className="rounded bg-primary/15 px-1 text-[10px] font-semibold tabular-nums">
            v{info.version}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {downloading
          ? "Baixando o instalador…"
          : `Nova versão v${info.version} disponível — clique para baixar e abrir o instalador`}
      </TooltipContent>
    </Tooltip>
  );
}
