import {
  ChevronsUpDown,
  CircleCheck,
  Database,
  Image,
  Link2,
  ListChecks,
  MoreHorizontal,
  MousePointer2,
  PanelRight,
  PenTool,
  Plus,
  Search,
  Settings,
  StickyNote,
  Sun,
  X,
} from "lucide-react";
import { AppMark } from "@/components/brand/AppMark";
import { HorizonArt, PosterArt } from "@/landing/components/ArtTiles";
import { cn } from "@/lib/utils";

function SidebarRow({
  label,
  dot,
  indent = false,
  active = false,
}: {
  label: string;
  dot: string;
  indent?: boolean;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-1.5 py-1 text-[10px] leading-none",
        indent && "pl-4",
        active ? "bg-muted/70 font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dot)} aria-hidden />
      <span className="truncate">{label}</span>
    </div>
  );
}

function CanvasTool({ icon: Icon, active = false }: { icon: typeof PenTool; active?: boolean }) {
  return (
    <span
      className={cn(
        "grid h-6 w-6 place-items-center",
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground",
      )}
      aria-hidden
    >
      <Icon className="h-3.5 w-3.5" />
    </span>
  );
}

/** Mini fluxograma desenhado à mão dentro do cartão Excalidraw. */
function SketchFlow() {
  return (
    <svg
      viewBox="0 0 220 96"
      preserveAspectRatio="xMidYMid meet"
      className="block h-full w-full text-foreground/70"
      aria-hidden
    >
      <rect
        x="8"
        y="14"
        width="62"
        height="30"
        rx="7"
        fill="hsl(var(--primary) / 0.08)"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M70 29 L104 29" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 3" />
      <path d="M99 25 L105 29 L99 33" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M132 10 L158 29 L132 48 L106 29 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M158 29 L186 29" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 3" />
      <path d="M181 25 L187 29 L181 33" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="188" y="16" width="26" height="26" rx="13" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M132 48 C 132 66, 96 62, 82 74"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <rect x="18" y="66" width="64" height="22" rx="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M77 70 L83 74 L77 78" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Janela larga do app usada no hero da home; puramente decorativa. */
export function AppPreview() {
  return (
    <div className="relative mx-auto w-full max-w-5xl select-none" aria-hidden="true">
      <div className="landing-preview-frame overflow-hidden border border-border bg-background shadow-panel">
        {/* Barra de título */}
        <div className="flex h-9 items-center gap-2 border-b border-border bg-[hsl(var(--sidebar))] px-3">
          <span className="grid h-5 w-5 place-items-center rounded-sm border border-border bg-card text-foreground">
            <AppMark className="h-3 w-3" />
          </span>
          <span className="text-[11px] font-semibold tracking-tight">EliasNote</span>
          <span className="hidden text-[9.5px] text-muted-foreground sm:inline">Canvas local-first</span>
          <span className="ml-auto flex items-center gap-2 text-muted-foreground">
            <Search className="h-3 w-3" />
            <Sun className="h-3 w-3" />
            <Settings className="h-3 w-3" />
          </span>
        </div>

        <div className="flex h-[340px] sm:h-[420px] lg:h-[470px]">
          {/* Barra lateral */}
          <div className="hidden w-48 shrink-0 flex-col border-r border-border bg-[hsl(var(--sidebar))] p-2 md:flex lg:w-52">
            <div className="flex h-8 items-center gap-1.5 border border-border bg-background px-2">
              <span className="h-2 w-2 rounded-full bg-violet-400" aria-hidden />
              <span className="truncate text-[10.5px] font-medium">Estúdio Elias</span>
              <ChevronsUpDown className="ml-auto h-3 w-3 text-muted-foreground" />
            </div>

            <p className="mt-3 px-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Quadros
            </p>
            <div className="mt-1 space-y-px">
              <SidebarRow label="Pesquisa de campo" dot="bg-sky-400" active />
              <SidebarRow label="Identidade visual" dot="bg-violet-400" indent />
              <SidebarRow label="Referências" dot="bg-amber-400" indent />
              <SidebarRow label="Lançamento" dot="bg-emerald-400" />
              <SidebarRow label="Reuniões" dot="bg-orange-300" />
            </div>

            <div className="mt-auto border-t border-border pt-2">
              <p className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                <CircleCheck className="h-3 w-3 animate-pulse text-emerald-500" /> Salvo agora
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[9px] text-muted-foreground/70">
                <Database className="h-3 w-3" /> SQLite local
              </p>
            </div>
          </div>

          {/* Área principal */}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-9 items-center gap-1.5 border-b border-border px-2">
              <div className="flex h-6 items-center gap-1.5 border border-border bg-muted/60 px-2 text-[10px] font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" aria-hidden />
                Pesquisa de campo
                <X className="h-2.5 w-2.5 text-muted-foreground" />
              </div>
              <div className="flex h-6 items-center gap-1.5 px-2 text-[10px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400" aria-hidden />
                Moodboard
              </div>
              <Plus className="h-3 w-3 text-muted-foreground" />
              <div className="ml-auto flex items-center gap-2 text-muted-foreground">
                <PanelRight className="h-3 w-3" />
                <MoreHorizontal className="h-3 w-3" />
              </div>
            </div>

            {/* Canvas */}
            <div className="landing-canvas relative min-h-0 flex-1 overflow-hidden">
              {/* Conectores entre cartões */}
              <span
                className="absolute left-[14%] top-[45%] hidden h-[7%] border-l border-dashed border-muted-foreground/45 sm:block"
                aria-hidden
              />
              <span
                className="absolute left-[57%] top-[20%] hidden w-[4%] border-t border-dashed border-muted-foreground/45 sm:block"
                aria-hidden
              />
              <span
                className="absolute left-[70%] top-[45%] hidden h-[7%] border-l border-dashed border-muted-foreground/45 lg:block"
                aria-hidden
              />
              <span className="absolute left-[14%] top-[45%] hidden h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-primary sm:block" aria-hidden />
              <span className="absolute left-[57%] top-[20%] hidden h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-primary sm:block" aria-hidden />

              {/* Nota */}
              <div className="node-color-amber node-surface absolute left-[4%] top-[6%] flex h-[120px] w-[44%] flex-col border p-2 sm:left-[3%] sm:h-[150px] sm:w-[23%] sm:p-2.5 lg:h-[165px]">
                <p className="text-[10.5px] font-semibold leading-none sm:text-[11px]">Perguntas da entrevista</p>
                <p className="mt-1.5 line-clamp-4 text-[9px] leading-[1.5] opacity-70 sm:text-[10px]">
                  O que as pessoas fazem antes de abrir o computador? Onde as ideias se perdem entre a reunião e a
                  execução?
                </p>
                <p className="mt-auto text-[8px] opacity-50 sm:text-[9px]">62 palavras · markdown</p>
              </div>

              {/* Cena Excalidraw */}
              <div className="node-color-none node-surface absolute left-[30%] top-[6%] hidden h-[150px] w-[27%] flex-col border p-2 sm:flex sm:p-2.5 lg:h-[165px]">
                <div className="flex items-center gap-1.5">
                  <PenTool className="h-3 w-3 text-primary" />
                  <p className="text-[10.5px] font-semibold leading-none">Loop principal</p>
                </div>
                <div className="mt-1.5 min-h-0 flex-1">
                  <SketchFlow />
                </div>
                <p className="mt-1 text-[8px] text-muted-foreground sm:text-[9px]">Cena editável · Excalidraw</p>
              </div>

              {/* Cartão com referência visual */}
              <div className="node-color-none node-surface absolute left-[52%] top-[6%] flex h-[120px] w-[44%] flex-col border p-2 sm:left-[61%] sm:h-[150px] sm:w-[20%] sm:p-2.5 lg:h-[165px]">
                <p className="text-[10.5px] font-semibold leading-none sm:text-[11px]">Moodboard</p>
                <div className="relative mt-1.5 min-h-0 flex-1 overflow-hidden border border-black/5 bg-muted">
                  <HorizonArt className="h-full w-full" />
                  <span className="absolute bottom-1 left-1 flex items-center gap-1 border border-white/20 bg-black/45 px-1 py-[2px] text-[7.5px] leading-none text-white/90 backdrop-blur-sm">
                    <Image className="h-2.5 w-2.5" /> 8 referências
                  </span>
                </div>
                <p className="mt-1 text-[8px] text-muted-foreground sm:text-[9px]">Anexos locais</p>
              </div>

              {/* Paleta */}
              <div className="node-color-none node-surface absolute left-[84%] top-[6%] hidden h-[165px] w-[13%] flex-col border p-2 lg:flex">
                <p className="text-[10px] font-semibold leading-none">Paleta</p>
                <div className="mt-2 space-y-1.5">
                  {[
                    { hex: "#FFBF00", name: "Sol" },
                    { hex: "#D42511", name: "Lava" },
                    { hex: "#257EF4", name: "Céu" },
                    { hex: "#1F6B4F", name: "Musgo" },
                  ].map((swatch) => (
                    <div key={swatch.hex} className="flex items-center gap-1.5">
                      <span
                        className="h-4 w-4 shrink-0 border border-black/10"
                        style={{ backgroundColor: swatch.hex }}
                        aria-hidden
                      />
                      <span className="truncate font-mono text-[7.5px] text-muted-foreground">{swatch.hex}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-auto text-[8px] text-muted-foreground">4 cores</p>
              </div>

              {/* Checklist */}
              <div className="node-color-mint node-surface absolute left-[4%] top-[52%] flex h-[104px] w-[44%] flex-col border p-2 sm:left-[3%] sm:h-[118px] sm:w-[23%] sm:p-2.5 lg:h-[135px]">
                <div className="flex items-center gap-1.5">
                  <ListChecks className="h-3 w-3 opacity-70" />
                  <p className="text-[10px] font-semibold leading-none sm:text-[10.5px]">Checklist de lançamento</p>
                </div>
                <ul className="mt-1.5 space-y-1 text-[8.5px] leading-none sm:text-[9.5px]">
                  <li className="flex items-center gap-1.5 opacity-70">
                    <span className="grid h-2.5 w-2.5 shrink-0 place-items-center bg-[var(--node-accent)] text-white">
                      <span className="text-[6px] leading-none">✓</span>
                    </span>
                    <span className="line-through">Fechar escopo</span>
                  </li>
                  <li className="flex items-center gap-1.5 opacity-70">
                    <span className="grid h-2.5 w-2.5 shrink-0 place-items-center bg-[var(--node-accent)] text-white">
                      <span className="text-[6px] leading-none">✓</span>
                    </span>
                    <span className="line-through">Revisar protótipo</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 shrink-0 border border-current opacity-60" />
                    Publicar landing
                  </li>
                </ul>
                <div className="mt-auto">
                  <div className="h-1 w-full bg-black/10">
                    <div className="h-full w-2/3 bg-[var(--node-accent)]" />
                  </div>
                  <p className="mt-1 hidden text-[8px] opacity-55 sm:block">2 de 3 concluídos</p>
                </div>
              </div>

              {/* Quadro aninhado */}
              <div className="node-color-lilac node-surface absolute left-[52%] top-[52%] flex h-[104px] w-[44%] flex-col border p-2 sm:left-[30%] sm:h-[118px] sm:w-[27%] sm:p-2.5 lg:h-[135px]">
                <p className="text-[10.5px] font-semibold leading-none">Identidade visual</p>
                <div className="mt-1.5 flex min-h-0 flex-1 gap-1.5">
                  <div className="flex-1 overflow-hidden border border-white/50">
                    <PosterArt className="h-full w-full" />
                  </div>
                  <div className="flex flex-1 flex-col border border-white/50">
                    <span className="flex-1 bg-[#FFBF00]" aria-hidden />
                    <span className="flex-1 bg-[#D42511]" aria-hidden />
                    <span className="flex-1 bg-[#257EF4]" aria-hidden />
                  </div>
                  <div className="flex-1 overflow-hidden border border-white/50">
                    <HorizonArt className="h-full w-full" />
                  </div>
                </div>
                <p className="mt-1 text-[8px] opacity-55 sm:text-[9px]">12 elementos · 3 subquadros</p>
              </div>

              {/* Link de referência */}
              <div className="node-color-sand node-surface absolute left-[61%] top-[52%] hidden h-[135px] w-[36%] flex-col border p-2.5 lg:flex">
                <div className="flex items-center gap-1.5">
                  <Link2 className="h-3 w-3 opacity-70" />
                  <p className="text-[10.5px] font-semibold leading-none">Referência rápida</p>
                </div>
                <p className="mt-1.5 truncate border border-black/10 bg-black/5 px-1.5 py-1 font-mono text-[8.5px]">
                  excalidraw.com/libraries
                </p>
                <p className="mt-1.5 text-[9px] leading-relaxed opacity-70">
                  Links viram cartões com título e favicon. Abrem no navegador padrão, sem sair do quadro.
                </p>
                <p className="mt-auto text-[8px] opacity-55">Link · salvo localmente</p>
              </div>

              {/* Tarefa */}
              <div className="node-color-sky node-surface absolute left-[4%] top-[88%] flex h-7 w-[92%] items-center gap-2 border px-2 sm:left-[3%] sm:top-[85%] sm:h-8 sm:w-[38%]">
                <span className="h-3 w-3 shrink-0 border border-current opacity-60" />
                <p className="truncate text-[9.5px] font-medium sm:text-[10px]">Enviar convite para a entrevista</p>
                <span className="ml-auto shrink-0 border border-black/10 bg-black/5 px-1.5 py-[2px] text-[7.5px]">
                  Alta
                </span>
                <span className="shrink-0 text-[7.5px] opacity-60">Sex</span>
              </div>

              {/* Barra flutuante */}
              <div className="absolute bottom-2 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-0.5 border border-border bg-popover/95 p-1 shadow-floating sm:flex">
                <CanvasTool icon={MousePointer2} active />
                <CanvasTool icon={StickyNote} />
                <CanvasTool icon={ListChecks} />
                <CanvasTool icon={Image} />
                <CanvasTool icon={PenTool} />
                <span className="mx-1 h-4 w-px bg-border" />
                <span className="px-1 text-[9px] text-muted-foreground">100%</span>
              </div>

              {/* Minimapa */}
              <div className="absolute bottom-2 right-2 z-20 hidden h-12 w-20 border border-border bg-popover/85 p-1 shadow-floating sm:block">
                <div className="relative h-full w-full bg-muted/60">
                  <span className="absolute inset-x-1.5 inset-y-1 border border-primary/60" />
                  <span className="absolute left-2 top-1.5 h-1.5 w-5 bg-amber-300" />
                  <span className="absolute right-2 top-1.5 h-1.5 w-3 bg-violet-300" />
                  <span className="absolute bottom-1.5 left-3 h-1.5 w-6 bg-emerald-300" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Etiquetas flutuantes */}
      <div className="landing-float absolute -left-4 top-20 hidden items-center gap-1.5 border border-border bg-popover/95 px-2 py-1 text-[10px] text-muted-foreground shadow-floating backdrop-blur xl:flex">
        <Database className="h-3 w-3 text-primary" />
        SQLite local
      </div>
      <div
        className="landing-float absolute -right-3 bottom-24 hidden items-center gap-1.5 border border-border bg-popover/95 px-2 py-1 text-[10px] text-muted-foreground shadow-floating backdrop-blur xl:flex"
        style={{ animationDelay: "1.2s" }}
      >
        <PenTool className="h-3 w-3 text-primary" />
        Excalidraw nativo
      </div>
    </div>
  );
}