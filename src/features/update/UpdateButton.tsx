import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useT } from "@/features/i18n/useT";
import { installUpdate, useUpdate, useUpdateCheck } from "./updateService";

/**
 * Botão do topo direito que só aparece quando existe uma versão mais nova
 * publicada no GitHub. O clique baixa e abre o instalador da plataforma atual.
 */
export function UpdateButton() {
  useUpdateCheck();
  const t = useT();
  const { status, info } = useUpdate();
  const downloading = status === "downloading";

  if (!info || (status !== "available" && !downloading)) return null;

  const download = () => {
    void installUpdate()
      .then(() => {
        toast.success(t("update.toast.downloadedTitle"), {
          description: t("update.toast.downloadedDescription"),
        });
      })
      .catch((error) => {
        toast.error(t("update.toast.failedTitle"), {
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
          aria-label={t("update.button.ariaLabel", { version: info.version })}
        >
          {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">
            {downloading ? t("update.button.downloading") : t("update.button.update")}
          </span>
          <span className="rounded bg-primary/15 px-1 text-[10px] font-semibold tabular-nums">
            v{info.version}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {downloading
          ? t("update.tooltip.downloading")
          : t("update.tooltip.available", { version: info.version })}
      </TooltipContent>
    </Tooltip>
  );
}
