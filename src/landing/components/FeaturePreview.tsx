import type { ReactNode } from "react";
import { AppMark } from "@/components/brand/AppMark";
import { HorizonArt } from "@/landing/components/ArtTiles";
import type { FeatureMeta } from "@/landing/data";
import { cn } from "@/lib/utils";

const NODE_CLASS = {
  none: "node-color-none",
  amber: "node-color-amber",
  rose: "node-color-rose",
  sky: "node-color-sky",
  mint: "node-color-mint",
  lilac: "node-color-lilac",
  sand: "node-color-sand",
  slate: "node-color-slate",
} as const;

type NodeTone = keyof typeof NODE_CLASS;

function MiniNode({
  tone = "none",
  className,
  children,
}: {
  tone?: NodeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        NODE_CLASS[tone],
        "node-surface flex flex-col overflow-hidden border p-1 text-[5px] leading-[1.35]",
        className,
      )}
    >
      {children}
    </div>
  );
}

function MiniCheck({ done = false, children }: { done?: boolean; children: ReactNode }) {
  return (
    <span className="flex items-center gap-0.5">
      <span
        className={cn(
          "grid h-1.5 w-1.5 place-items-center border",
          done ? "border-transparent bg-[var(--node-accent)] text-white" : "border-current opacity-40",
        )}
      >
        {done ? <span className="text-[3px] leading-none">✓</span> : null}
      </span>
      <span className={cn(done && "line-through opacity-60")}>{children}</span>
    </span>
  );
}

function MiniChip({ active = false, children }: { active?: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center border px-1 py-0.5 text-[4.5px] leading-none",
        active ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

function MiniButton({ primary = false, children }: { primary?: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-3.5 items-center justify-center px-1.5 text-[4.5px] font-medium leading-none",
        primary ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground",
      )}
    >
      {children}
    </span>
  );
}

function MiniBar({ value = 60, className }: { value?: number; className?: string }) {
  return (
    <span className={cn("block h-0.5 w-full bg-black/10", className)}>
      <span className="block h-full bg-[var(--node-accent)]" style={{ width: `${value}%` }} />
    </span>
  );
}

function SidebarRow({
  label,
  dot,
  active = false,
  indent = false,
}: {
  label: string;
  dot: string;
  active?: boolean;
  indent?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-0.5 px-0.5 py-[2px] text-[4.5px] leading-none",
        indent && "pl-2",
        active ? "bg-muted/70 font-medium" : "text-muted-foreground",
      )}
    >
      <span className={cn("h-0.5 w-0.5 shrink-0 rounded-full", dot)} />
      <span className="truncate">{label}</span>
    </div>
  );
}

function MiniSidebar() {
  return (
    <div className="hidden w-[58px] shrink-0 flex-col border-r border-border bg-[hsl(var(--sidebar))] p-1 sm:flex">
      <div className="flex items-center gap-0.5 border border-border bg-background px-0.5 py-0.5">
        <span className="h-1 w-1 shrink-0 rounded-full bg-violet-400" />
        <span className="truncate text-[4.5px] font-medium">Estúdio</span>
      </div>
      <p className="mt-1 px-0.5 text-[4px] font-semibold uppercase tracking-wider text-muted-foreground">Quadros</p>
      <SidebarRow label="Pesquisa" dot="bg-sky-400" active />
      <SidebarRow label="Identidade" dot="bg-violet-400" indent />
      <SidebarRow label="Referências" dot="bg-amber-400" indent />
      <SidebarRow label="Lançamento" dot="bg-emerald-400" />
      <div className="mt-auto border-t border-border pt-0.5 text-[4px] text-muted-foreground">Salvo agora</div>
    </div>
  );
}

function PreviewShell({
  tab,
  sidebar = true,
  children,
}: {
  tab: string;
  sidebar?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex h-5 shrink-0 items-center gap-1 border-b border-border bg-[hsl(var(--sidebar))] px-1.5">
        <AppMark className="h-2 w-2 shrink-0 text-foreground" />
        <span className="text-[6px] font-semibold tracking-tight">EliasNote</span>
        <span className="truncate text-[5.5px] text-muted-foreground">/ {tab}</span>
        <span className="ml-auto flex items-center gap-1 text-muted-foreground">
          <span className="h-1 w-1 rounded-full bg-current opacity-40" />
          <span className="h-1 w-1 rounded-full bg-current opacity-40" />
          <span className="h-1 w-1 rounded-full bg-current opacity-40" />
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        {sidebar ? <MiniSidebar /> : null}
        <div className="relative min-w-0 flex-1 overflow-hidden">{children}</div>
      </div>
    </div>
  );
}

function MiniToolbar() {
  const tools = ["bg-primary", "bg-muted-foreground/30", "bg-muted-foreground/30", "bg-muted-foreground/30", "bg-muted-foreground/30"];
  return (
    <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-0.5 border border-border bg-popover/95 p-0.5 shadow-sm">
      {tools.map((tone, index) => (
        <span key={index} className={cn("h-2 w-2", tone)} />
      ))}
      <span className="mx-0.5 h-2 w-px bg-border" />
      <span className="px-0.5 text-[4px] text-muted-foreground">100%</span>
    </div>
  );
}

function MiniMinimap() {
  return (
    <div className="absolute bottom-1 right-1 h-4 w-6 border border-border bg-popover/85 p-0.5">
      <div className="relative h-full w-full bg-muted/70">
        <span className="absolute inset-x-0.5 inset-y-0 border border-primary/60" />
      </div>
    </div>
  );
}

/* ------------------------------- Canvas ---------------------------------- */

function CanvasInfiniteScene() {
  return (
    <PreviewShell tab="Pesquisa de campo">
      <div className="landing-canvas absolute inset-0">
        <span className="absolute left-1 top-1 z-10 border border-border bg-popover px-1 py-0.5 text-[3.8px] text-muted-foreground shadow-sm">
          Espaço + arrastar · pan
        </span>
        <div className="absolute right-1 top-1 z-10 flex items-center gap-0.5 border border-border bg-popover px-1 py-0.5 text-[4px] shadow-sm">
          <span>−</span>
          <span className="font-medium">100%</span>
          <span>+</span>
        </div>
        <MiniNode tone="amber" className="absolute left-[8%] top-[14%] w-[36%]">
          <p className="text-[5px] font-semibold leading-none">Mapa da semana</p>
          <p className="mt-0.5 text-[4px] opacity-70">Segunda → sexta, sem sair do quadro</p>
        </MiniNode>
        <MiniNode tone="none" className="absolute left-[48%] top-[28%] w-[30%]">
          <p className="text-[5px] font-semibold leading-none">Referências</p>
          <div className="mt-0.5 h-3.5 w-full bg-gradient-to-br from-sky-200 to-emerald-100" />
        </MiniNode>
        <MiniNode tone="mint" className="absolute left-[12%] top-[52%] w-[32%]">
          <p className="text-[5px] font-semibold leading-none">Checklist</p>
          <div className="mt-0.5 space-y-0.5 text-[4px]">
            <MiniCheck done>Organizar</MiniCheck>
            <MiniCheck>Publicar</MiniCheck>
          </div>
        </MiniNode>
        <MiniNode tone="lilac" className="absolute right-[5%] top-[6%] w-[22%]">
          <p className="text-[5px] font-semibold leading-none">Quadro</p>
          <div className="mt-1 flex gap-0.5">
            <span className="h-3 flex-1 border border-white/50 bg-white/60" />
            <span className="h-3 flex-1 border border-white/50 bg-white/30" />
          </div>
        </MiniNode>
        <span className="absolute bottom-1.5 left-1 border border-border bg-popover px-1 py-0.5 text-[3.6px] text-muted-foreground shadow-sm">
          zoom 25%–200% · Shift+1 enquadra
        </span>
        <MiniToolbar />
        <MiniMinimap />
      </div>
    </PreviewShell>
  );
}

function SnapGridScene() {
  return (
    <PreviewShell tab="Pesquisa de campo">
      <div className="landing-feature-grid absolute inset-0">
        <span className="pointer-events-none absolute left-[14%] top-0 h-full w-px bg-primary/50" />
        <span className="pointer-events-none absolute left-0 top-[22%] h-px w-full bg-primary/50" />
        <MiniNode tone="amber" className="absolute left-[17%] top-[25%] w-[36%] shadow-sm">
          <p className="text-[5px] font-semibold leading-none">Nota alinhada</p>
          <p className="mt-0.5 text-[4px] opacity-70">Encaixa na grade de 16 px</p>
        </MiniNode>
        <span className="absolute left-[17%] top-[17%] border border-primary bg-primary px-1 py-0.5 text-[3.4px] text-primary-foreground">
          16 px
        </span>
        <div className="absolute right-1 top-1 w-[38%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[4.2px] font-semibold">Grade</p>
          <div className="mt-0.5 flex gap-0.5">
            <MiniChip>8</MiniChip>
            <MiniChip active>16</MiniChip>
            <MiniChip>24</MiniChip>
          </div>
          <p className="mt-1 text-[3.8px] font-semibold">Alinhadores</p>
          <div className="mt-0.5 grid grid-cols-3 gap-0.5">
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className="grid h-2.5 place-items-center border border-border bg-background text-[3.4px] text-muted-foreground">
                {["⇤", "↔", "⇥", "⇧", "↕", "⇩"][index]}
              </span>
            ))}
          </div>
        </div>
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 border border-border bg-popover px-1 py-0.5 text-[3.8px] text-muted-foreground shadow-sm">
          Setas movem 1 px · Shift move 10 px
        </span>
      </div>
    </PreviewShell>
  );
}

function MultiSelectScene() {
  return (
    <PreviewShell tab="Pesquisa de campo">
      <div className="landing-canvas absolute inset-0">
        <MiniNode tone="amber" className="absolute left-[5%] top-[8%] w-[34%]">
          <p className="text-[4.8px] font-semibold">Perguntas</p>
          <p className="mt-0.5 text-[4px] opacity-70">Roteiro da entrevista</p>
        </MiniNode>
        <MiniNode tone="none" className="absolute left-[43%] top-[10%] w-[30%]">
          <p className="text-[4.8px] font-semibold">Moodboard</p>
          <div className="mt-0.5 h-3.5 w-full bg-gradient-to-br from-sky-200 to-emerald-100" />
        </MiniNode>
        <div className="pointer-events-none absolute left-[2%] top-[4%] h-[48%] w-[76%] border border-primary">
          <span className="absolute -left-0.5 -top-0.5 h-1 w-1 border border-primary bg-background" />
          <span className="absolute -right-0.5 -top-0.5 h-1 w-1 border border-primary bg-background" />
          <span className="absolute -bottom-0.5 -left-0.5 h-1 w-1 border border-primary bg-background" />
          <span className="absolute -bottom-0.5 -right-0.5 h-1 w-1 border border-primary bg-background" />
          <span className="absolute -top-3 left-0 bg-primary px-1 py-0.5 text-[3.8px] text-primary-foreground">2 selecionados</span>
        </div>
        <MiniNode tone="lilac" className="absolute bottom-[10%] right-[5%] w-[32%]">
          <p className="text-[4.8px] font-semibold">Identidade</p>
          <p className="mt-0.5 text-[4px] opacity-70">Fora da seleção</p>
        </MiniNode>
        <div className="absolute bottom-1.5 left-1 flex items-center gap-0.5 border border-border bg-popover px-1 py-0.5 shadow-panel">
          {["Duplicar", "Bloquear", "Ocultar", "Ordenar"].map((action, index) => (
            <span key={action} className={cn("px-1 py-0.5 text-[3.6px]", index === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
              {action}
            </span>
          ))}
        </div>
        <span className="absolute bottom-1.5 right-1 border border-border bg-popover px-1 py-0.5 text-[3.4px] text-muted-foreground shadow-sm">
          Shift + clique · Ctrl/Cmd + A
        </span>
      </div>
    </PreviewShell>
  );
}

function MoveBetweenBoardsScene() {
  return (
    <PreviewShell tab="Lançamento">
      <div className="landing-canvas absolute inset-0">
        <div className="absolute left-[4%] top-[10%] w-[38%] -rotate-2">
          <MiniNode tone="mint" className="shadow-panel">
            <p className="text-[5px] font-semibold">Checklist de lançamento</p>
            <div className="mt-0.5 space-y-0.5 text-[4px]">
              <MiniCheck done>Revisar protótipo</MiniCheck>
              <MiniCheck>Publicar</MiniCheck>
            </div>
          </MiniNode>
          <span className="absolute -bottom-1.5 right-2 border border-primary bg-primary px-1 py-0.5 text-[3.4px] text-primary-foreground">
            Arrastando
          </span>
        </div>
        <div className="absolute right-[5%] top-[8%] flex h-[32%] w-[42%] flex-col items-center justify-center border border-dashed border-primary/60 bg-primary/5 text-center text-[3.8px] text-primary">
          <span>Solte aqui</span>
          <span className="font-semibold">Identidade visual</span>
        </div>
        <div className="absolute bottom-[18%] right-[14%] flex h-[24%] w-[32%] items-center justify-center border border-dashed border-primary/50 bg-primary/5 text-[3.8px] text-primary">
          Lançamento
        </div>
        <div className="absolute bottom-[8%] left-1 w-[42%] border border-border bg-popover p-1 text-[3.6px] shadow-panel">
          <p className="font-semibold">Árvore lateral</p>
          <p className="mt-0.5 flex items-center justify-between text-muted-foreground">Lançamento <span className="text-primary">soltar</span></p>
          <p className="flex items-center justify-between text-muted-foreground">Identidade visual <span>abrir</span></p>
        </div>
        <span className="absolute bottom-1.5 right-1 border border-border bg-popover px-1 py-0.5 text-[3.6px] text-muted-foreground shadow-sm">
          Alt copia em vez de mover
        </span>
      </div>
    </PreviewShell>
  );
}

/* ------------------------------ Elementos -------------------------------- */

const ELEMENT_TYPES: [string, string][] = [
  ["Nota", "bg-amber-400"],
  ["Texto", "bg-slate-400"],
  ["Tarefa", "bg-sky-400"],
  ["Checklist", "bg-emerald-400"],
  ["Imagem", "bg-violet-400"],
  ["Vídeo", "bg-rose-400"],
  ["Arquivo", "bg-orange-300"],
  ["Link", "bg-sky-400"],
  ["Quadro", "bg-violet-400"],
  ["Coluna", "bg-emerald-400"],
  ["Comentário", "bg-amber-400"],
  ["Desenho", "bg-rose-400"],
  ["Código", "bg-sky-400"],
  ["Tabela", "bg-cyan-400"],
];

function ElementTypesScene() {
  return (
    <PreviewShell tab="Pesquisa de campo" sidebar={false}>
      <div className="landing-canvas absolute inset-0 grid place-items-center p-2">
        <div className="absolute inset-0 bg-background/35" />
        <div className="relative w-[88%] border border-border bg-card p-1.5 shadow-panel">
          <div className="flex items-center justify-between">
            <p className="text-[5px] font-semibold">Inserir elemento</p>
            <span className="text-[3.8px] text-muted-foreground">14 tipos</span>
          </div>
          <div className="mt-1 grid grid-cols-4 gap-0.5">
            {ELEMENT_TYPES.map(([label, dot]) => (
              <span key={label} className="flex items-center gap-0.5 border border-border bg-background px-1 py-0.5 text-[4px]">
                <span className={cn("h-1 w-1 shrink-0 rounded-sm", dot)} />
                <span className="truncate">{label}</span>
              </span>
            ))}
          </div>
          <div className="mt-1 flex items-center justify-between text-[3.6px] text-muted-foreground">
            <span>Arraste do sistema ou use o atalho</span>
            <MiniButton primary>Nova nota · N</MiniButton>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function MarkdownNotesScene() {
  return (
    <PreviewShell tab="Leitura" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <MiniNode tone="amber" className="mx-auto h-full w-[86%]">
          <div className="flex items-center gap-0.5 border-b border-black/10 pb-0.5 text-[4px] font-semibold opacity-60">
            <span className="border border-black/10 px-0.5 font-bold">B</span>
            <span className="border border-black/10 px-0.5 italic">I</span>
            <span className="border border-black/10 px-0.5">H2</span>
            <span className="border border-black/10 px-0.5">•</span>
            <span className="border border-black/10 px-0.5">{"</>"}</span>
            <span className="ml-auto flex items-center gap-0.5 opacity-70">
              <span className="border border-black/10 px-0.5">⤢</span> expandir
            </span>
          </div>
          <p className="mt-1 text-[7px] font-semibold leading-none">Resumo do capítulo 3</p>
          <p className="mt-1 text-[4.8px] leading-[1.5] opacity-80">
            A ideia central é simples: <span className="font-semibold">anotar é reduzir</span>. Três argumentos sustentam a tese ao longo do texto.
          </p>
          <div className="mt-1 flex gap-1">
            <div className="relative h-[34px] w-[38%] shrink-0 overflow-hidden border border-black/10 bg-gradient-to-br from-amber-200 via-orange-100 to-rose-200">
              <span className="absolute bottom-0.5 left-0.5 bg-black/45 px-0.5 text-[3.2px] text-white">figura 1</span>
            </div>
            <div className="space-y-0.5 text-[4.4px] opacity-75">
              <p>1. Primeiro argumento</p>
              <p>2. Exemplo prático</p>
              <p>3. Contra-argumento</p>
              <p className="text-[3.8px] opacity-60">miniatura inserida pelo drop</p>
            </div>
          </div>
          <p className="mt-auto flex items-center justify-between text-[3.8px] opacity-55">
            <span>112 palavras · markdown</span>
            <span>salvo automaticamente</span>
          </p>
        </MiniNode>
      </div>
    </PreviewShell>
  );
}

function LivePreviewScene() {
  return (
    <PreviewShell tab="Leitura" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <MiniNode tone="amber" className="mx-auto h-full w-[86%]">
          <p className="text-[6.5px] font-semibold leading-none">Roteiro de estudo</p>
          <p className="mt-1 text-[4.4px] leading-none opacity-80">
            <span className="font-semibold">1. Objetivos</span> · <span className="italic">revisar</span> e{" "}
            <span className="underline">praticar</span>
          </p>
          <div className="mt-1 flex items-center gap-0.5 border-l-2 border-primary bg-primary/10 px-1 py-0.5 font-mono text-[4.4px]">
            <span className="text-primary">##</span>
            <span className="font-semibold">**Semana 2**</span>
            <span className="h-2 w-px animate-pulse bg-primary" />
          </div>
          <div className="mt-1 flex items-center gap-0.5 text-[4.2px] opacity-70">
            <span className="border border-black/10 bg-white/40 px-0.5">☑</span>
            <span>Ler o capítulo</span>
            <span className="ml-auto font-mono text-[3.6px] opacity-60">- [x]</span>
          </div>
          <p className="mt-1 text-[3.8px] opacity-55">Fora da linha ativa, a marcação some — como no Obsidian.</p>
          <div className="mt-auto flex items-center justify-between border-t border-black/10 pt-1">
            <div className="flex gap-0.5">
              {["bg-current", "bg-rose-500", "bg-sky-500", "bg-emerald-600"].map((tone) => (
                <span key={tone} className={cn("h-1.5 w-1.5 rounded-full", tone)} />
              ))}
            </div>
            <span className="text-[3.6px] opacity-55">cor do texto · barra inferior</span>
          </div>
        </MiniNode>
        <div className="absolute right-1 top-[44%] w-[32%] border border-border bg-popover p-1 text-[3.6px] shadow-panel">
          <p className="font-semibold">Sugestões ortográficas</p>
          <p className="mt-0.5 text-muted-foreground">ortografia do sistema</p>
          <p className="mt-0.5 border border-primary/40 bg-primary/10 px-1 py-0.5 text-[3.2px] text-primary">substituir seleção</p>
        </div>
      </div>
    </PreviewShell>
  );
}

function CodeSnippetScene() {
  return (
    <PreviewShell tab="Projeto" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <div className="mx-auto flex h-full w-[86%] flex-col overflow-hidden border border-border bg-card shadow-node">
          <div className="flex items-center gap-1 border-b border-border bg-[hsl(var(--sidebar))] px-1.5 py-1">
            <span className="h-1 w-1 rounded-full bg-sky-400" />
            <span className="font-mono text-[4.5px] font-medium">player.gd</span>
            <span className="border border-border bg-background px-0.5 text-[3.4px] text-muted-foreground">GDScript</span>
            <span className="ml-auto border border-border bg-background px-1 py-0.5 text-[3.6px]">Copiar</span>
          </div>
          <div className="flex-1 space-y-0.5 p-1.5 font-mono text-[4.8px] leading-[1.65]">
            <p>
              <span className="mr-1 text-muted-foreground/60">1</span>
              <span className="text-rose-600 dark:text-rose-400">extends</span> CharacterBody2D
            </p>
            <p>
              <span className="mr-1 text-muted-foreground/60">2</span>
              <span className="text-rose-600 dark:text-rose-400">const</span> VELOCIDADE = <span className="text-sky-600 dark:text-sky-400">320.0</span>
            </p>
            <p>
              <span className="mr-1 text-muted-foreground/60">3</span>
            </p>
            <p>
              <span className="mr-1 text-muted-foreground/60">4</span>
              <span className="text-rose-600 dark:text-rose-400">func</span>{" "}
              <span className="text-amber-600 dark:text-amber-400">_physics_process</span>(delta):
            </p>
            <p>
              <span className="mr-1 text-muted-foreground/60">5</span>  velocity.x = input * VELOCIDADE
            </p>
            <p>
              <span className="mr-1 text-muted-foreground/60">6</span>  <span className="text-rose-600 dark:text-rose-400">move_and_slide</span>()
            </p>
            <p>
              <span className="mr-1 text-muted-foreground/60">7</span>
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-border px-1.5 py-0.5 text-[3.4px] text-muted-foreground">
            <span>linguagem pela extensão do título</span>
            <span>realce + cópia em 1 clique</span>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function TextFormatScene() {
  return (
    <PreviewShell tab="Pesquisa de campo" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <span className="absolute right-1 top-1 border border-border bg-popover px-1 py-0.5 text-[3.6px] text-muted-foreground">
          Ctrl+B · Ctrl+I · Ctrl+U
        </span>
        <div className="absolute left-[8%] top-[16%] w-[72%]">
          <p className="text-[13px] font-semibold leading-none tracking-tight">
            <span className="underline decoration-primary decoration-2 underline-offset-2">Texto</span>{" "}
            <span className="italic">livre</span>
          </p>
          <p className="mt-2 text-[7px] leading-snug">
            No canvas, sem cartão: cresce com o <span className="font-semibold">conteúdo</span> e aceita{" "}
            <span className="line-through opacity-60">estilos</span>.
          </p>
          <p className="mt-1 font-mono text-[5.5px] text-muted-foreground">sans · serif · mono · 10–96 px</p>
        </div>
        <div className="absolute bottom-[14%] left-1/2 flex -translate-x-1/2 items-center gap-0.5 border border-border bg-popover px-1 py-0.5 shadow-panel">
          <span className="border border-border px-0.5 text-[4.2px] font-bold">B</span>
          <span className="border border-border px-0.5 text-[4.2px] italic">I</span>
          <span className="border border-primary bg-primary/10 px-0.5 text-[4.2px] text-primary underline">U</span>
          <span className="border border-border px-0.5 text-[4.2px] line-through">S</span>
          <span className="mx-0.5 h-2 w-px bg-border" />
          <span className="text-[3.8px]">24 px</span>
          <span className="border border-border px-0.5 text-[3.6px]">Serif</span>
          <span className="mx-0.5 h-2 w-px bg-border" />
          <span className="border border-border px-0.5 text-[3.8px]">≡</span>
          <span className="border border-primary bg-primary/10 px-0.5 text-[3.8px] text-primary">≡</span>
        </div>
        <span className="absolute bottom-1.5 left-1 border border-border bg-popover px-1 py-0.5 text-[3.4px] text-muted-foreground">
          barra flutuante ou inspector
        </span>
      </div>
    </PreviewShell>
  );
}

function TasksScene() {
  return (
    <PreviewShell tab="Meu plano">
      <div className="landing-canvas absolute inset-0 p-1.5">
        <MiniNode tone="sky" className="absolute left-[4%] top-[6%] w-[48%]">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 shrink-0 border border-current opacity-60" />
            <span className="text-[4.8px] font-medium leading-none">Enviar proposta revisada</span>
          </span>
          <div className="mt-1 flex items-center gap-0.5">
            <span className="border border-black/10 bg-black/5 px-0.5 text-[3.6px]">Alta</span>
            <span className="ml-auto text-[3.6px] opacity-60">Sex</span>
          </div>
        </MiniNode>
        <MiniNode tone="mint" className="absolute left-[6%] top-[43%] w-[48%]">
          <p className="text-[4.8px] font-semibold leading-none">Próximos passos</p>
          <div className="mt-1 space-y-0.5 text-[4px]">
            <MiniCheck done>Fechar escopo</MiniCheck>
            <MiniCheck done>Revisar texto</MiniCheck>
            <MiniCheck>Publicar</MiniCheck>
          </div>
          <MiniBar value={66} className="mt-1" />
          <p className="mt-0.5 text-[3.6px] opacity-50">2 de 3 concluídos</p>
        </MiniNode>
        <div className="absolute right-[4%] top-[14%] w-[40%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[4.2px] font-semibold">Nova tarefa</p>
          <p className="mt-0.5 border border-border bg-background px-1 py-0.5 text-[3.8px] text-muted-foreground">
            Enter cria a próxima
          </p>
          <div className="mt-0.5 flex gap-0.5">
            <MiniChip active>Alta</MiniChip>
            <MiniChip>Média</MiniChip>
          </div>
          <p className="mt-1 text-[3.4px] text-muted-foreground">prioridade · prazo</p>
        </div>
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap border border-border bg-popover px-1 py-0.5 text-[3.6px] text-muted-foreground shadow-sm">
          tarefa e checklist convivem no quadro
        </span>
      </div>
    </PreviewShell>
  );
}

function MediaLocalScene() {
  return (
    <PreviewShell tab="Referências">
      <div className="landing-canvas absolute inset-0 p-1.5">
        <figure className="absolute left-[4%] top-[6%] w-[46%] overflow-hidden border border-border bg-card shadow-node">
          <div className="relative h-[54px] w-full overflow-hidden">
            <HorizonArt className="h-full w-full" />
            <span className="absolute left-1 top-1 border border-white/25 bg-black/50 px-0.5 text-[3.2px] text-white">
              local · sem upload
            </span>
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-3 w-3 place-items-center rounded-full bg-black/50 text-[4px] text-white">▶</span>
            </span>
          </div>
          <figcaption className="border-t px-1 py-0.5">
            <p className="truncate text-[4.2px] font-medium">Horizonte retrô</p>
            <p className="text-[3.4px] text-muted-foreground">vídeo · 0:14 · legenda</p>
          </figcaption>
        </figure>
        <div className="absolute right-[4%] top-[8%] w-[43%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[4.2px] font-semibold">Anexos no dispositivo</p>
          <div className="mt-0.5 space-y-0.5 text-[3.7px]">
            <p className="flex items-center gap-0.5 border border-border bg-background px-1 py-0.5">
              <span className="h-1.5 w-1.5 shrink-0 bg-sky-300" /> IMG_4821.jpg <span className="ml-auto text-muted-foreground">2,4 MB</span>
            </p>
            <p className="flex items-center gap-0.5 border border-border bg-background px-1 py-0.5">
              <span className="h-1.5 w-1.5 shrink-0 bg-rose-300" /> briefing.pdf <span className="ml-auto text-muted-foreground">840 KB</span>
            </p>
          </div>
          <div className="mt-1 flex gap-0.5">
            <MiniChip active>Preencher</MiniChip>
            <MiniChip>Conter</MiniChip>
          </div>
        </div>
        <div className="absolute bottom-[10%] left-[5%] flex items-center gap-1 border border-border bg-popover px-1 py-0.5 text-[3.6px] text-muted-foreground">
          <span className="h-2 w-2 border border-border bg-gradient-to-br from-sky-200 to-emerald-100" />
          duplo clique abre o lightbox
        </div>
        <span className="absolute bottom-1.5 right-2 border border-border bg-popover px-1 py-0.5 text-[3.4px] text-muted-foreground">
          imagem · vídeo · arquivo
        </span>
      </div>
    </PreviewShell>
  );
}

const PALETTE_ROWS: [string, string][] = [
  ["#FFBF00", "Manhã"],
  ["#D42511", "Coral"],
  ["#257EF4", "Cobalto"],
  ["#1F6B4F", "Bosque"],
];

function PaletteScene() {
  return (
    <PreviewShell tab="Moodboard">
      <div className="landing-canvas absolute inset-0 p-1.5">
        <MiniNode tone="none" className="absolute left-[5%] top-[7%] w-[56%]">
          <p className="flex items-center gap-1 text-[4.8px] font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Paleta da marca
          </p>
          <div className="mt-1 divide-y divide-border">
            {PALETTE_ROWS.map(([hex, name]) => (
              <div key={hex} className="flex items-center gap-1 py-0.5">
                <span className="h-3 w-4 shrink-0 border border-black/10" style={{ backgroundColor: hex }} />
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[3.4px] leading-tight text-muted-foreground">{hex}</span>
                  <span className="block text-[3.5px] leading-tight">{name}</span>
                </span>
                <span className="border border-border px-0.5 text-[3px] text-muted-foreground">copiar</span>
              </div>
            ))}
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-border pt-0.5 text-[3.5px]">
            <span className="text-primary">+ adicionar cor</span>
            <span className="text-muted-foreground">copiar paleta</span>
          </div>
        </MiniNode>
        <div className="absolute right-[4%] top-[12%] w-[33%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[3.8px] font-semibold">Exportação</p>
          <p className="mt-0.5 text-[3.5px] leading-relaxed text-muted-foreground">
            Cores e nomes entram junto do Markdown do quadro.
          </p>
          <p className="mt-1 flex items-center gap-0.5 text-[3.5px]">
            <span className="h-1 w-1 rounded-full bg-emerald-500" /> 4 tons
          </p>
        </div>
      </div>
    </PreviewShell>
  );
}

function ColumnsScene() {
  return (
    <PreviewShell tab="Meu plano">
      <div className="landing-canvas absolute inset-0 p-1.5">
        <div className="absolute left-[4%] top-[6%] h-[82%] w-[60%] border border-white/15 bg-[#2f5d3a] p-1.5 text-white/95 shadow-node">
          <div className="flex items-center gap-1 text-[4px]">
            <span>▾</span>
            <span className="font-semibold">Semana 1</span>
            <span className="ml-auto border border-white/20 px-0.5">⋯</span>
          </div>
          <div className="mt-1 flex flex-col gap-1">
            <MiniNode tone="mint" className="h-[28px]">
              <p className="text-[4.2px] font-semibold">Checklist</p>
              <MiniCheck done>Organizar</MiniCheck>
            </MiniNode>
            <MiniNode tone="none" className="h-[24px]">
              <p className="text-[4.2px] font-medium">Definir projeto</p>
            </MiniNode>
            <MiniNode tone="amber" className="h-[22px]">
              <p className="text-[4.2px]">Referências</p>
            </MiniNode>
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-white/15 pt-0.5 text-[3.4px]">
            <span>+ adicionar</span>
            <span>3 itens</span>
          </div>
        </div>
        <span className="absolute left-[65.2%] top-1/2 h-4 w-1 -translate-y-1/2 border border-border bg-popover" />
        <div className="absolute right-[4%] top-[12%] w-[31%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[4px] font-semibold">Coluna + painel</p>
          <p className="mt-0.5 text-[3.5px] leading-relaxed text-muted-foreground">
            Painel colorido atrás e coluna que move os filhos.
          </p>
          <div className="mt-1 space-y-0.5 text-[3.5px] text-muted-foreground">
            <p>↕ reordenar</p>
            <p>⊟ recolher</p>
            <p>↔ redimensionar</p>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function CommentsScene() {
  return (
    <PreviewShell tab="Pesquisa" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <MiniNode tone="none" className="absolute left-[4%] top-[8%] w-[66%]">
          <div className="flex items-center gap-1">
            <span className="grid h-3 w-3 place-items-center rounded-full bg-primary/15 text-[3.6px] font-semibold text-primary">
              A
            </span>
            <span className="text-[4.4px] font-medium">Ana Souza</span>
            <span className="text-[3.6px] text-muted-foreground">agora</span>
            <span className="ml-auto border border-emerald-500/30 bg-emerald-500/10 px-0.5 text-[3.2px] text-emerald-600 dark:text-emerald-400">
              aberto
            </span>
          </div>
          <p className="mt-1 text-[4.4px] leading-relaxed opacity-75">
            Esse bloco pode virar um subquadro para não poluir o canvas principal?
          </p>
          <div className="mt-1 border-l border-border pl-1">
            <p className="text-[3.6px] font-medium text-muted-foreground">Você</p>
            <p className="mt-0.5 text-[4.1px] opacity-70">Sim, vou separar em Identidade visual.</p>
          </div>
          <div className="mt-1 flex gap-1">
            <MiniButton>Responder</MiniButton>
            <MiniButton primary>Resolver</MiniButton>
          </div>
        </MiniNode>
        <div className="absolute right-[4%] top-[16%] w-[26%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[3.8px] font-semibold">Comentários</p>
          <p className="mt-0.5 text-[3.4px] text-muted-foreground">autor local · sem conta</p>
          <p className="mt-1 border border-border bg-background px-1 py-0.5 text-[3.4px]">2 respostas</p>
          <p className="mt-0.5 border border-emerald-500/30 bg-emerald-500/10 px-1 py-0.5 text-[3.4px] text-emerald-600 dark:text-emerald-400">
            resolvido
          </p>
        </div>
      </div>
    </PreviewShell>
  );
}

function ConnectorsScene() {
  return (
    <PreviewShell tab="Pesquisa de campo" sidebar={false}>
      <div className="landing-canvas absolute inset-0">
        <MiniNode tone="amber" className="absolute left-[6%] top-[22%] w-[28%]">
          <p className="text-[4.8px] font-semibold leading-none">Pesquisa</p>
          <p className="mt-0.5 text-[4px] opacity-70">entrevistas</p>
        </MiniNode>
        <MiniNode tone="lilac" className="absolute right-[8%] top-[46%] w-[28%]">
          <p className="text-[4.8px] font-semibold leading-none">Protótipo</p>
          <p className="mt-0.5 text-[4px] opacity-70">wireframes</p>
        </MiniNode>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 180" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <marker id="feat-connectors-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
              <path d="M0 0 L5 2.5 L0 5 Z" fill="hsl(var(--primary))" />
            </marker>
          </defs>
          <path
            d="M104 58 C 144 50, 160 92, 190 98"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="1.4"
            markerEnd="url(#feat-connectors-arrow)"
          />
        </svg>
        <span className="absolute left-[43%] top-[27%] border border-border bg-foreground px-1 py-0.5 text-[3.6px] text-background">
          depende de
        </span>
        <div className="absolute right-1 top-1 flex gap-0.5 border border-border bg-popover p-0.5 shadow-sm">
          <MiniChip active>curva</MiniChip>
          <MiniChip>reta</MiniChip>
          <MiniChip>cotovelo</MiniChip>
        </div>
        <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1 border border-border bg-popover px-1 py-0.5 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="text-[3.6px]">cor</span>
          <span className="h-px w-3 border-t border-dashed border-foreground" />
          <span className="text-[3.6px]">tracejado</span>
          <span className="text-[3.6px]">→ seta nas pontas</span>
        </div>
      </div>
    </PreviewShell>
  );
}

/* ------------------------------- Desenho --------------------------------- */

function ExcalidrawScene() {
  const tools = ["↖", "✋", "▭", "◇", "◯", "→", "／", "✎", "T", "⌫"];
  return (
    <PreviewShell tab="Fluxo de ideias" sidebar={false}>
      <div className="absolute inset-0 flex flex-col bg-background">
        <div className="flex items-center gap-0.5 border-b border-border bg-card px-1 py-0.5">
          <span className="border border-border bg-muted/70 px-1 py-0.5 text-[3.6px] font-medium">Cena ▾</span>
          {tools.map((tool, index) => (
            <span
              key={index}
              className={cn(
                "grid h-2.5 w-2.5 place-items-center text-[3.8px]",
                index === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {tool}
            </span>
          ))}
          <span className="ml-auto flex items-center gap-0.5 text-[3.4px] text-muted-foreground">
            <span className="h-1 w-1 rounded-full bg-emerald-500" /> Salvo
          </span>
        </div>
        <div className="landing-canvas relative flex-1 overflow-hidden">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 140" preserveAspectRatio="none" aria-hidden="true">
            <rect x="30" y="28" width="72" height="36" rx="3" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.2" />
            <text x="48" y="50" fontSize="7" fill="hsl(var(--foreground))" stroke="none">ideia</text>
            <ellipse cx="212" cy="46" rx="42" ry="22" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.2" />
            <text x="194" y="49" fontSize="7" fill="hsl(var(--foreground))" stroke="none">projeto</text>
            <path d="M106 46 C 130 46, 146 46, 166 46" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.2" />
            <path d="M162 43 L168 46 L162 49" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.2" />
            <path d="M44 98 q 16 -16 32 0 t 32 0" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.2" />
            <path d="M172 100 l 26 -12 l 4 26 z" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.2" />
          </svg>
          <span className="absolute right-1 top-1 border border-border bg-popover px-1 py-0.5 text-[3.4px] text-muted-foreground">
            tela cheia · todas as ferramentas
          </span>
          <div className="absolute bottom-1 left-1 flex items-center gap-1 border border-border bg-popover/95 p-1 shadow-sm">
            <span className="text-[3.4px] font-medium text-muted-foreground">Biblioteca local</span>
            <span className="h-3 w-3 border border-border" />
            <span className="h-3 w-3 rounded-full border border-border" />
            <span className="h-3 w-3 rotate-45 border border-border" />
            <span className="h-3 w-3 border border-border bg-sky-100" />
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function NativeDrawingScene() {
  const tools = ["✎", "⌫", "▭", "◯", "→", "T", "▣"];
  return (
    <PreviewShell tab="Desenho" sidebar={false}>
      <div className="absolute inset-0 bg-background">
        <div className="flex items-center gap-1 border-b border-border bg-card px-1 py-0.5 text-[3.8px]">
          <span className="font-semibold">Desenho nativo</span>
          <span className="text-muted-foreground">SVG</span>
          <span className="ml-auto border border-border px-1">100%</span>
          <span className="border border-border px-1">Camadas</span>
          <span className="border border-border px-1">Fundo</span>
        </div>
        <div className="absolute left-0 top-4 flex flex-col gap-0.5 border-b border-r border-border bg-card p-0.5">
          {tools.map((tool, index) => (
            <span
              key={index}
              className={cn(
                "grid h-2.5 w-2.5 place-items-center text-[3.8px]",
                index === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {tool}
            </span>
          ))}
        </div>
        <div className="absolute left-[16%] top-[18%] h-[60%] w-[54%] border border-border bg-[#f4efe2] shadow-node">
          <svg viewBox="0 0 200 100" className="h-full w-full" aria-hidden="true">
            <path d="M24 72 C 42 46, 62 68, 82 44 S 126 30, 158 50" fill="none" stroke="#257EF4" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 7" />
            <path d="M34 52 L60 26 L86 52 Z" fill="none" stroke="#1d2230" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M126 30 L158 18 L166 48 L132 56 Z" fill="rgba(37,126,244,0.14)" stroke="#257EF4" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="112" cy="70" r="9" fill="none" stroke="#D42511" strokeWidth="3" />
          </svg>
          <span className="absolute left-[62%] top-[16%] h-1 w-1 border border-primary bg-background" />
          <span className="absolute left-[84%] top-[16%] h-1 w-1 border border-primary bg-background" />
          <span className="absolute left-[62%] top-[55%] h-1 w-1 border border-primary bg-background" />
          <span className="absolute left-[84%] top-[55%] h-1 w-1 border border-primary bg-background" />
        </div>
        <div className="absolute right-1 top-[16%] w-[27%] border border-border bg-popover p-1 text-[3.5px] shadow-panel">
          <p className="text-[3.9px] font-semibold">Propriedades</p>
          <p className="mt-0.5 text-muted-foreground">traço</p>
          <div className="mt-0.5 flex gap-0.5">
            {["bg-foreground", "bg-rose-500", "bg-sky-500", "bg-amber-500"].map((tone, index) => (
              <span key={tone} className={cn("h-1.5 w-1.5 rounded-full", tone, index === 1 && "ring-1 ring-primary ring-offset-1")} />
            ))}
          </div>
          <p className="mt-1 text-muted-foreground">opacidade</p>
          <div className="mt-0.5 h-0.5 w-full bg-muted">
            <div className="h-full w-3/4 bg-primary" />
          </div>
          <p className="mt-1 flex items-center gap-0.5">
            <span className="h-1.5 w-1.5 border border-border bg-[#f4efe2]" /> cor de fundo
          </p>
          <p className="mt-0.5 text-muted-foreground">texto · imagens coladas</p>
        </div>
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap border border-border bg-popover px-1 py-0.5 text-[3.4px] text-muted-foreground shadow-sm">
          alças redimensionam · camadas · desfazer
        </span>
      </div>
    </PreviewShell>
  );
}

function MergeScenesScene() {
  return (
    <PreviewShell tab="Cena" sidebar={false}>
      <div className="absolute inset-0 flex gap-1.5 bg-background p-2">
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <div className="flex items-center justify-center gap-1">
            <div className="relative h-10 w-[42%] overflow-hidden border border-border bg-card">
              <div className="absolute inset-1 grid grid-cols-2 gap-0.5">
                <span className="bg-sky-200" />
                <span className="bg-emerald-100" />
              </div>
              <span className="absolute bottom-0 left-0 bg-background/85 px-0.5 text-[3.1px]">Cena atual</span>
            </div>
            <span className="text-[7px] text-muted-foreground">＋</span>
            <div className="relative h-10 w-[42%] overflow-hidden border border-border bg-card">
              <div className="absolute inset-1 rounded-full border border-amber-300 bg-amber-100" />
              <span className="absolute bottom-0 left-0 bg-background/85 px-0.5 text-[3.1px]">Outra cena</span>
            </div>
          </div>
          <div className="mt-0.5 text-center text-[5px] text-primary">↓</div>
          <div className="mt-0.5 h-9 overflow-hidden border border-border bg-gradient-to-r from-sky-100 via-violet-100 to-amber-100">
            <span className="block bg-background/80 px-0.5 text-center text-[3.1px]">Cena combinada</span>
          </div>
          <span className="mt-1 text-center text-[3.3px] text-muted-foreground">2 cenas → 1 desenho</span>
        </div>
        <div className="w-[42%] self-center border border-border bg-popover p-1 shadow-panel">
          <p className="text-[4px] font-semibold">Trazer para a cena</p>
          <p className="mt-0.5 border border-border bg-background px-1 py-0.5 text-[3.6px]">Colar cena</p>
          <p className="mt-0.5 border border-border bg-background px-1 py-0.5 text-[3.6px]">Importar .excalidraw</p>
          <p className="mt-0.5 border border-primary bg-primary/10 px-1 py-0.5 text-[3.6px] text-primary">
            Mesclar do workspace
          </p>
          <p className="mt-0.5 text-[3.2px] leading-snug text-muted-foreground">bindings e imagens preservados</p>
        </div>
      </div>
    </PreviewShell>
  );
}

function ExportDrawingScene() {
  return (
    <PreviewShell tab="Desenho" sidebar={false}>
      <div className="absolute inset-0 bg-background">
        <div className="landing-canvas absolute inset-0 opacity-60">
          <div className="m-[9%] h-[70%] border border-border bg-[#f4efe2]">
            <svg viewBox="0 0 200 100" className="h-full w-full" aria-hidden="true">
              <path d="M30 70 C 60 30, 90 70, 130 40 S 170 50, 182 30" fill="none" stroke="#257EF4" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-0 bg-background/50" />
        <div className="absolute left-1/2 top-1/2 w-[76%] -translate-x-1/2 -translate-y-1/2 border border-border bg-card p-1.5 shadow-panel">
          <div className="flex items-center justify-between">
            <p className="text-[4.8px] font-semibold">Exportar desenho</p>
            <span className="text-[3.5px] text-muted-foreground">só o desenho</span>
          </div>
          <div className="mt-1 grid grid-cols-3 gap-0.5">
            <div className="border border-primary bg-primary/10 px-1 py-0.5 text-center">
              <p className="text-[4.3px] font-semibold text-primary">PNG</p>
              <p className="text-[3px] text-primary/75">imagem</p>
            </div>
            <div className="border border-border px-1 py-0.5 text-center">
              <p className="text-[4.3px] font-semibold">SVG</p>
              <p className="text-[3px] text-muted-foreground">vetor</p>
            </div>
            <div className="border border-border px-1 py-0.5 text-center">
              <p className="text-[4.3px] font-semibold">PDF</p>
              <p className="text-[3px] text-muted-foreground">documento</p>
            </div>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <div className="flex gap-0.5">
              <MiniChip>1x</MiniChip>
              <MiniChip active>2x</MiniChip>
              <MiniChip>3x</MiniChip>
            </div>
            <MiniButton primary>Exportar</MiniButton>
          </div>
          <p className="mt-1 border-t border-border pt-0.5 text-[3.3px] text-muted-foreground">
            a cena original continua no quadro
          </p>
        </div>
      </div>
    </PreviewShell>
  );
}

/* ------------------------------ Organização ------------------------------ */

function NestedBoardsScene() {
  return (
    <PreviewShell tab="Projetos">
      <div className="landing-canvas absolute inset-0 p-1.5">
        <div className="absolute left-[4%] top-1 border border-border bg-popover/90 px-1 py-0.5 text-[3.5px] text-muted-foreground">
          Projetos / Identidade / <span className="font-medium text-foreground">Referências</span>
        </div>
        <MiniNode tone="lilac" className="absolute left-[5%] top-[18%] w-[56%]">
          <p className="flex items-center gap-1 text-[4.6px] font-semibold">
            Quadro Identidade
            <span className="ml-auto border border-black/10 bg-white/30 px-0.5 text-[3.1px]">3 subquadros</span>
          </p>
          <div className="mt-1 grid grid-cols-3 gap-0.5">
            {["Cores", "Tipografia", "Logotipo"].map((name) => (
              <span key={name} className="border border-white/50 bg-white/25 px-0.5 py-1 text-center text-[3.2px]">
                {name}
              </span>
            ))}
          </div>
          <p className="mt-1 border-t border-black/10 pt-0.5 text-[3.2px] opacity-60">174 itens · tiles coloridos</p>
        </MiniNode>
        <div className="absolute bottom-[8%] left-[16%] flex h-[20%] w-[32%] items-center justify-center border border-dashed border-primary/50 bg-primary/5 text-[3.5px] text-primary">
          + subquadro
        </div>
        <div className="absolute right-[4%] top-[15%] w-[33%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[3.8px] font-semibold">Árvore de quadros</p>
          <div className="mt-0.5 space-y-0.5 text-[3.5px]">
            <p className="flex items-center justify-between">▾ Projetos <span className="text-muted-foreground">⋮⋮</span></p>
            <p className="flex items-center justify-between pl-1.5">▾ Identidade <span className="text-muted-foreground">⋮⋮</span></p>
            <p className="ml-2.5 bg-primary/10 px-1 text-primary">Referências</p>
            <p className="ml-2.5">Cores</p>
          </div>
          <p className="mt-1 border-t border-border pt-0.5 text-[3.1px] text-muted-foreground">
            arraste para ordenar · duplique
          </p>
        </div>
      </div>
    </PreviewShell>
  );
}

function WorkspacesTabsScene() {
  return (
    <PreviewShell tab="Pesquisa" sidebar={false}>
      <div className="absolute inset-0 flex flex-col bg-background">
        <div className="flex items-center gap-0.5 border-b border-border px-1 py-0.5">
          <span className="flex items-center gap-0.5 border border-border bg-muted/70 px-1 py-0.5 text-[3.8px] font-medium">
            <span className="h-0.5 w-0.5 rounded-full bg-sky-400" /> Pesquisa <span className="opacity-50">×</span>
          </span>
          <span className="flex items-center gap-0.5 px-1 py-0.5 text-[3.8px] text-muted-foreground">
            <span className="h-0.5 w-0.5 rounded-full bg-rose-400" /> Moodboard
          </span>
          <span className="flex items-center gap-0.5 px-1 py-0.5 text-[3.8px] text-muted-foreground">
            <span className="h-0.5 w-0.5 rounded-full bg-amber-400" /> Estudos
          </span>
          <span className="text-[5px] text-muted-foreground">+</span>
          <span className="ml-auto text-[3.3px] text-muted-foreground">Ctrl/Cmd + W</span>
        </div>
        <div className="landing-canvas relative flex-1 p-1.5">
          <MiniNode tone="amber" className="absolute left-[4%] top-[14%] w-[38%]">
            <p className="text-[4.4px] font-semibold">Quadro em aba</p>
            <p className="mt-0.5 text-[3.5px] opacity-70">Cada quadro mantém a própria viewport e histórico.</p>
          </MiniNode>
          <div className="absolute right-[4%] top-[8%] w-[44%] border border-border bg-popover p-1 shadow-panel">
            <p className="text-[3.8px] font-semibold">Workspace ▾</p>
            <p className="mt-0.5 flex items-center justify-between border border-primary bg-primary/10 px-1 py-0.5 text-[3.5px] text-primary">
              Pessoal <span>✓</span>
            </p>
            <p className="mt-0.5 px-1 py-0.5 text-[3.5px] text-muted-foreground">Trabalho</p>
            <p className="px-1 py-0.5 text-[3.5px] text-muted-foreground">Estudos</p>
          </div>
          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap border border-border bg-popover px-1 py-0.5 text-[3.4px] text-muted-foreground">
            workspaces independentes · clique do meio fecha a aba
          </span>
        </div>
      </div>
    </PreviewShell>
  );
}

function GlobalSearchScene() {
  const results: [string, string, string, string][] = [
    ["Nota", "Identidade visual", "Pesquisa de campo › Identidade", "bg-amber-400"],
    ["Quadro", "Identidade", "3 subquadros", "bg-violet-400"],
    ["Tarefa", "Revisar identidade", "Prioridade alta · Sex", "bg-sky-400"],
    ["Etiqueta", "#identidade", "4 elementos", "bg-emerald-400"],
  ];
  return (
    <PreviewShell tab="Busca global" sidebar={false}>
      <div className="landing-canvas absolute inset-0">
        <div className="absolute inset-0 bg-background/45" />
        <div className="absolute left-1/2 top-1/2 w-[88%] -translate-x-1/2 -translate-y-1/2 border border-border bg-popover shadow-panel">
          <div className="flex items-center gap-1 border-b border-border px-1.5 py-1">
            <span className="text-[5px] text-primary">⌕</span>
            <span className="text-[4.8px]">ident</span>
            <span className="ml-auto text-[3.5px] text-muted-foreground">Ctrl/Cmd + K</span>
          </div>
          <div className="flex flex-wrap gap-0.5 border-b border-border px-1.5 py-0.5 text-[3.1px] text-muted-foreground">
            <span>Títulos</span><span>·</span><span>Notas</span><span>·</span><span>Tarefas</span><span>·</span>
            <span>Checklists</span><span>·</span><span>Links</span><span>·</span><span>Comentários</span><span>·</span>
            <span>Etiquetas</span><span>·</span><span>Quadros</span>
          </div>
          <div className="p-0.5">
            {results.map(([kind, title, meta, dot], index) => (
              <div key={title} className={cn("flex items-center gap-1 px-1 py-0.5", index === 0 && "bg-primary/10")}>
                <span className={cn("h-1 w-1 shrink-0 rounded-full", dot)} />
                <span className="min-w-0 flex-1 truncate text-[3.8px] font-medium">
                  {title} <span className="font-normal text-muted-foreground">· {meta}</span>
                </span>
                <span className="border border-border px-0.5 text-[3px] text-muted-foreground">{kind}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 border-t border-border px-1.5 py-0.5 text-[3.2px] text-muted-foreground">
            <span>↑↓ navegar</span>
            <span>Enter abrir</span>
            <span className="ml-auto">todos os workspaces</span>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function TaskOverviewScene() {
  const cards = [
    { title: "Enviar relatório mensal", due: "Atrasada · 14 nov", priority: "Alta", tone: "text-destructive", board: "Trabalho" },
    { title: "Revisar anotações da aula", due: "Hoje", priority: "Média", tone: "text-amber-600", board: "Estudos" },
    { title: "Testar contraste da paleta", due: "Amanhã", priority: "Baixa", tone: "text-muted-foreground", board: "Identidade" },
    { title: "Ajustar curva de dificuldade", due: "28 nov", priority: "Média", tone: "text-muted-foreground", board: "Projeto" },
  ];
  return (
    <PreviewShell tab="Tarefas" sidebar={false}>
      <div className="absolute inset-0 bg-background p-1.5">
        <div className="flex items-start gap-1 border-b border-border pb-1">
          <span className="grid h-4 w-4 shrink-0 place-items-center border border-primary/25 bg-primary/10 text-[5px] text-primary">
            ✓
          </span>
          <div className="min-w-0">
            <p className="text-[5px] font-semibold leading-none">Painel de tarefas</p>
            <p className="mt-0.5 text-[3.6px] text-muted-foreground">Do mais próximo ao mais distante</p>
          </div>
          <span className="ml-auto shrink-0 border border-border px-1 py-0.5 text-[3.2px] text-muted-foreground">
            Ctrl+Shift+P
          </span>
        </div>
        <div className="mt-1 flex gap-0.5 overflow-hidden">
          <MiniChip active>Em aberto 4</MiniChip>
          <MiniChip>Atrasadas 1</MiniChip>
          <MiniChip>Hoje 1</MiniChip>
        </div>
        <div className="mt-1 flex gap-1 overflow-hidden">
          {cards.map((card) => (
            <div
              key={card.title}
              className="flex h-[104px] min-w-0 flex-1 flex-col border border-border bg-card p-1 text-left"
            >
              <div className="flex items-center justify-between gap-0.5">
                <span className={cn("truncate text-[3.2px] font-medium", card.tone)}>{card.due}</span>
                <span className="h-1.5 w-1.5 shrink-0 border border-border" />
              </div>
              <span className="mt-0.5 w-fit border border-border px-0.5 text-[2.9px] text-muted-foreground">
                {card.priority}
              </span>
              <span className="mt-1 line-clamp-2 text-[4px] font-medium leading-[1.25]">{card.title}</span>
              <span className="mt-auto truncate text-[3px] text-muted-foreground">{card.board}</span>
            </div>
          ))}
        </div>
        <div className="mt-0.5 flex items-center justify-between text-[3.1px] text-muted-foreground">
          <span>4 tarefas</span>
          <span>clique conclui ou abre no quadro</span>
        </div>
      </div>
    </PreviewShell>
  );
}

function TableScene() {
  const rows = [
    ["Espada", "8", "20"],
    ["Poção", "—", "10"],
    ["Escudo", "2", "15"],
  ];
  return (
    <PreviewShell tab="GDD" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <div className="absolute left-[6%] top-[8%] w-[88%] border border-border bg-card shadow-node">
          <div className="flex items-center justify-between border-b border-border px-1.5 py-1">
            <span className="flex items-center gap-0.5 text-[4.4px] font-semibold">
              <span className="h-1.5 w-1.5 border border-muted-foreground/40" /> Tabela · Balanceamento inicial
            </span>
            <span className="text-[3.2px] text-muted-foreground">3×3</span>
          </div>
          <table className="w-full table-fixed border-collapse text-[3.6px]">
            <thead>
              <tr>
                {["Item", "Dano", "Custo"].map((name) => (
                  <th
                    key={name}
                    className="border-b border-r border-border/70 bg-muted/60 px-1 py-[1.5px] text-left font-semibold last:border-r-0"
                  >
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td
                      key={index}
                      className="border-b border-r border-border/70 px-1 py-[1.5px] last:border-r-0"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-border px-1.5 py-0.5 text-[3.1px] text-muted-foreground">
            <span>+ linha · + coluna</span>
            <span>copiar TSV</span>
          </div>
        </div>
        <div className="absolute bottom-1 right-1 border border-border bg-popover px-1 py-0.5 text-[3.1px] text-muted-foreground">
          edite células e cabeçalhos direto no quadro
        </div>
      </div>
    </PreviewShell>
  );
}

function AutoLayoutScene() {
  return (
    <PreviewShell tab="Sistemas" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <span className="absolute left-1.5 top-1.5 border border-primary/40 bg-primary/10 px-1 py-0.5 text-[3.2px] font-medium text-primary">
          Auto-layout · árvore
        </span>
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 100 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M30 30 C 38 30, 38 16, 46 16" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="0.45" />
          <path d="M30 30 C 38 30, 38 44, 46 44" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="0.45" />
          <path d="M70 16 C 76 16, 76 10, 82 10" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="0.45" />
        </svg>
        <div className="absolute left-[5%] top-[38%] w-[24%] border border-border bg-card p-1 shadow-node">
          <p className="text-[4px] font-semibold">Combate</p>
          <p className="text-[3px] text-muted-foreground">raiz</p>
        </div>
        <div className="absolute left-[46%] top-[12%] w-[24%] border border-border bg-card p-1 shadow-node">
          <p className="text-[4px] font-semibold">Dano</p>
          <p className="text-[3px] text-muted-foreground">nível 1</p>
        </div>
        <div className="absolute left-[46%] top-[58%] w-[24%] border border-border bg-card p-1 shadow-node">
          <p className="text-[4px] font-semibold">Turnos</p>
          <p className="text-[3px] text-muted-foreground">nível 1</p>
        </div>
        <div className="absolute right-[3%] top-[8%] w-[16%] border border-border bg-card p-1 shadow-node">
          <p className="text-[3.6px] font-semibold">Crítico</p>
          <p className="text-[2.8px] text-muted-foreground">nível 2</p>
        </div>
      </div>
    </PreviewShell>
  );
}

function TagsScene() {
  return (
    <PreviewShell tab="Pesquisa" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <MiniNode tone="amber" className="absolute left-[4%] top-[8%] w-[46%]">
          <p className="text-[4.8px] font-semibold">Ideias para a semana</p>
          <p className="mt-0.5 text-[3.8px] opacity-70">Três rascunhos e uma pergunta.</p>
          <div className="mt-1 flex flex-wrap gap-0.5">
            <MiniChip active>#ideia</MiniChip>
            <MiniChip>#urgente</MiniChip>
          </div>
        </MiniNode>
        <MiniNode tone="sky" className="absolute bottom-[22%] left-[9%] w-[38%]">
          <p className="text-[4.5px] font-semibold">Referências</p>
          <div className="mt-0.5 flex gap-0.5">
            <MiniChip>#pesquisa</MiniChip>
          </div>
        </MiniNode>
        <div className="absolute right-[4%] top-[6%] w-[40%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[3.8px] font-semibold">Inspector · etiquetas</p>
          <div className="mt-0.5 flex flex-wrap gap-0.5">
            <MiniChip active>#ideia ×</MiniChip>
            <MiniChip>#urgente ×</MiniChip>
          </div>
          <p className="mt-0.5 border border-border bg-background px-1 py-0.5 text-[3.3px] text-muted-foreground">
            + nova etiqueta
          </p>
          <p className="mt-0.5 text-[3.1px] text-muted-foreground">sugestões: #pesquisa · #arte</p>
        </div>
        <div className="absolute bottom-[6%] right-[4%] w-[40%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[3.8px] font-semibold">Filtrar por etiqueta</p>
          <p className="mt-0.5 flex justify-between border border-primary bg-primary/10 px-1 py-0.5 text-[3.4px] text-primary">
            #ideia <span>1</span>
          </p>
          <p className="mt-0.5 flex justify-between px-1 py-0.5 text-[3.4px] text-muted-foreground">
            #pesquisa <span>1</span>
          </p>
          <p className="mt-0.5 text-[3px] text-muted-foreground">filtro de visão · dados intactos</p>
        </div>
      </div>
    </PreviewShell>
  );
}

function PresentationScene() {
  return (
    <PreviewShell tab="Apresentação" sidebar={false}>
      <div className="relative h-full w-full overflow-hidden bg-[hsl(var(--canvas))]">
        <div className="landing-canvas absolute inset-0 p-3">
          <div className="mx-auto mt-1 flex h-[78%] w-[74%] flex-col justify-center border border-border bg-card p-2 shadow-panel">
            <p className="text-[3.5px] font-semibold uppercase tracking-[0.14em] text-primary">3 / 7</p>
            <p className="mt-1 text-[7.5px] font-semibold leading-tight">Visão do projeto</p>
            <p className="mt-1 text-[4.2px] leading-relaxed text-muted-foreground">
              Um cartão por vez, sem barras, inspetor nem distrações.
            </p>
            <div className="mt-1.5 h-1 w-[78%] bg-primary/20" />
            <div className="mt-1 h-1 w-[56%] bg-muted-foreground/15" />
          </div>
        </div>
        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 border border-border bg-popover px-1 py-2 text-[5px]">‹</span>
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 border border-border bg-popover px-1 py-2 text-[5px]">›</span>
        <span className="absolute right-1.5 top-1.5 border border-border bg-popover px-1 py-0.5 text-[3.4px] text-muted-foreground">
          Sair · Esc
        </span>
        <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1 border border-border bg-popover px-1.5 py-0.5 text-[3.5px] shadow-panel">
          <span>←</span>
          <span>árvore do workspace</span>
          <span>→</span>
          <span className="ml-1 text-muted-foreground">setas navegam</span>
        </div>
      </div>
    </PreviewShell>
  );
}

function ReferencesScene() {
  return (
    <PreviewShell tab="Pesquisa">
      <div className="landing-canvas absolute inset-0">
        <MiniNode tone="amber" className="absolute left-[4%] top-[10%] w-[42%]">
          <p className="text-[4.8px] font-semibold">Identidade visual</p>
          <p className="mt-0.5 text-[3.8px] opacity-70">Nota com referências bidirecionais.</p>
          <span className="mt-1 inline-flex w-fit items-center gap-0.5 border border-black/10 bg-white/30 px-1 py-0.5 text-[3.2px]">
            → refs: 2
          </span>
        </MiniNode>
        <div className="absolute right-0 top-0 h-full w-[50%] border-l border-border bg-card p-1.5">
          <p className="text-[4.3px] font-semibold">Inspector · Referências</p>
          <p className="mt-1 text-[3.3px] font-semibold uppercase tracking-wider text-muted-foreground">Refs</p>
          <div className="mt-0.5 flex flex-wrap gap-0.5">
            <MiniChip active>Moodboard</MiniChip>
            <MiniChip>Lançamento</MiniChip>
            <MiniChip>+ quadro</MiniChip>
          </div>
          <p className="mt-1 text-[3.3px] font-semibold uppercase tracking-wider text-muted-foreground">Backlinks (2)</p>
          <div className="mt-0.5 space-y-0.5 text-[3.4px]">
            <p className="border border-border bg-background px-1 py-0.5">Pesquisa de campo</p>
            <p className="border border-border bg-background px-1 py-0.5">Reunião de kickoff</p>
          </div>
          <span className="mt-1 inline-flex border border-primary/30 bg-primary/10 px-1 py-0.5 text-[3.3px] text-primary">
            estes 2 apontam para você
          </span>
        </div>
      </div>
    </PreviewShell>
  );
}

const TEMPLATE_TILES: [string, string][] = [
  ["Brainstorm", "from-amber-200 to-amber-100"],
  ["Projeto", "from-sky-200 to-sky-100"],
  ["Kanban", "from-emerald-200 to-emerald-100"],
  ["Ata de reunião", "from-rose-200 to-rose-100"],
  ["Pesquisa", "from-violet-200 to-violet-100"],
  ["Moodboard", "from-pink-200 to-rose-100"],
  ["Semana", "from-orange-200 to-amber-100"],
  ["Roteiro", "from-cyan-200 to-sky-100"],
  ["Retrospectiva", "from-lime-200 to-emerald-100"],
];

function TemplatesScene() {
  return (
    <PreviewShell tab="Modelos" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <div className="absolute inset-0 bg-background/35" />
        <div className="relative mx-auto w-[92%] border border-border bg-card p-1.5 shadow-panel">
          <div className="flex items-center gap-1">
            <p className="text-[4.8px] font-semibold">Escolha um modelo</p>
            <span className="ml-auto text-[3.5px] text-muted-foreground">9 prontos</span>
          </div>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {TEMPLATE_TILES.map(([label, gradient], index) => (
              <div key={label} className={cn("border", index === 0 ? "border-primary" : "border-border")}>
                <div className={cn("h-4 w-full bg-gradient-to-br", gradient)} />
                <p className="truncate px-0.5 py-0.5 text-[3.4px]">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[3.1px] text-muted-foreground">quadros, notas e tarefas já montados</span>
            <MiniButton primary>Usar modelo</MiniButton>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function GameTemplatesScene() {
  const packs: [string, string, string][] = [
    ["GDD", "documento + pilares", "bg-amber-50"],
    ["Level design", "mapa + encontros", "bg-sky-50"],
    ["Sistemas & mecânicas", "tabelas + notas", "bg-emerald-50"],
    ["Sprint de jogo", "kanban + prazos", "bg-rose-50"],
  ];
  return (
    <PreviewShell tab="Modelos para game dev" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <div className="absolute inset-0 bg-background/35" />
        <div className="relative mx-auto w-[92%] border border-border bg-card p-1.5 shadow-panel">
          <div className="flex items-center gap-1">
            <span className="grid h-3 w-3 place-items-center border border-primary/25 bg-primary/10 text-[3.4px] font-semibold text-primary">
              G
            </span>
            <p className="text-[4.8px] font-semibold">Pacote para game dev</p>
            <span className="ml-auto border border-border bg-background px-1 text-[3.1px] text-muted-foreground">
              4 modelos
            </span>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1">
            {packs.map(([title, sub, bg]) => (
              <div key={title} className="border border-border bg-background p-1">
                <div className={cn("flex h-4 w-full items-center gap-0.5 border border-border/60 p-0.5", bg)}>
                  <span className="h-1.5 w-1.5 bg-primary/40" />
                  <span className="h-1 flex-1 bg-muted-foreground/20" />
                  <span className="h-1 w-2 bg-muted-foreground/15" />
                </div>
                <p className="mt-0.5 text-[3.8px] font-semibold">{title}</p>
                <p className="text-[3.1px] text-muted-foreground">{sub}</p>
              </div>
            ))}
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-mono text-[3.1px] text-muted-foreground">snippets GDScript · JSON · shader</span>
            <MiniButton primary>Usar modelo</MiniButton>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

/* --------------------------------- Dados --------------------------------- */

function AutosaveScene() {
  return (
    <PreviewShell tab="Autosave">
      <div className="landing-canvas absolute inset-0 p-2">
        <div className="absolute left-[5%] top-[10%] w-[54%] border border-border bg-card p-1.5 shadow-panel">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            <p className="text-[4.8px] font-semibold">Salvo agora</p>
            <span className="ml-auto border border-border bg-background px-1 py-0.5 text-[3.3px] text-muted-foreground">
              SQLite
            </span>
          </div>
          <p className="mt-1 text-[3.6px] text-muted-foreground">Incremental por quadro · debounce 700 ms</p>
          <div className="mt-1.5 space-y-0.5 font-mono text-[3.3px]">
            <p className="flex items-center gap-1">
              <span className="text-emerald-600 dark:text-emerald-400">✓</span> quadro "Pesquisa"
              <span className="ml-auto text-muted-foreground">há 0,3 s</span>
            </p>
            <p className="flex items-center gap-1">
              <span className="text-emerald-600 dark:text-emerald-400">✓</span> quadro "Moodboard"
              <span className="ml-auto text-muted-foreground">há 2 s</span>
            </p>
            <p className="flex items-center gap-1">
              <span className="text-primary">↻</span> quadro "Estudos"
              <span className="ml-auto text-muted-foreground">gravando…</span>
            </p>
          </div>
          <div className="mt-1 flex gap-0.5">
            <span className="h-0.5 flex-1 bg-emerald-500" />
            <span className="h-0.5 flex-1 bg-emerald-500/70" />
            <span className="h-0.5 flex-1 bg-border" />
          </div>
        </div>
        <div className="absolute right-[5%] top-[40%] w-[35%] border border-border bg-popover p-1 shadow-panel">
          <p className="text-[3.6px] font-semibold">Desktop · SQLite</p>
          <p className="mt-0.5 text-[3.2px] text-muted-foreground">arquivo local no disco</p>
          <p className="mt-1 text-[3.6px] font-semibold">Navegador · IndexedDB</p>
          <p className="mt-0.5 text-[3.2px] text-muted-foreground">mesma persistência local</p>
          <p className="mt-1 text-[3.2px] text-muted-foreground">sem conta · sem nuvem</p>
        </div>
        <span className="absolute bottom-1.5 left-[5%] border border-border bg-popover px-1 py-0.5 text-[3.4px] text-muted-foreground">
          só o quadro alterado é gravado
        </span>
      </div>
    </PreviewShell>
  );
}

function BackupsScene() {
  const rows: [string, string, string][] = [
    ["Hoje · 12:40", "1,8 MB", "automático"],
    ["Hoje · 12:20", "1,8 MB", "automático"],
    ["Hoje · 12:00", "1,7 MB", "manual"],
    ["Ontem · 23:40", "1,7 MB", "automático"],
  ];
  return (
    <PreviewShell tab="Backups" sidebar={false}>
      <div className="absolute inset-0 bg-background p-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[5px] font-semibold">Backups automáticos</p>
            <p className="mt-0.5 text-[3.4px] text-muted-foreground">A cada 20 min ou manual · retenção de 20 snapshots</p>
          </div>
          <MiniButton primary>Backup agora</MiniButton>
        </div>
        <div className="mt-1.5 space-y-0.5">
          {rows.map(([when, size, kind], index) => (
            <div
              key={when}
              className={cn(
                "flex items-center gap-1 border px-1 py-1 text-[3.8px]",
                index === 0 ? "border-primary bg-primary/10" : "border-border bg-card",
              )}
            >
              <span className={cn("h-1 w-1 shrink-0 rounded-full", index === 0 ? "bg-primary" : "bg-primary/40")} />
              <span className="font-medium">{when}</span>
              <span className="border border-border bg-background px-0.5 text-[3px] text-muted-foreground">{kind}</span>
              <span className="ml-auto text-muted-foreground">{size}</span>
              <span
                className={cn(
                  "border px-1 py-0.5 text-[3.1px]",
                  index === 0 ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-primary",
                )}
              >
                Restaurar
              </span>
            </div>
          ))}
        </div>
        <div className="mt-1 flex items-center justify-between text-[3.2px] text-muted-foreground">
          <span>restauração pelo painel · estado atual preservado</span>
          <span>20 / 20</span>
        </div>
      </div>
    </PreviewShell>
  );
}

function ExportImportScene() {
  return (
    <PreviewShell tab="Exportar e importar" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <div className="absolute inset-0 bg-background/35" />
        <div className="relative flex h-full gap-1.5">
          <div className="flex w-[58%] flex-col border border-border bg-card p-1.5 shadow-panel">
            <p className="text-[4.6px] font-semibold">Exportar quadro</p>
            <div className="mt-1 grid flex-1 grid-cols-2 gap-1">
              {[
                ["PNG", "imagem"],
                ["PDF", "documento"],
                ["Markdown", "colunas e notas"],
                ["JSON", "reimportável"],
              ].map(([format, hint], index) => (
                <div
                  key={format}
                  className={cn(
                    "flex flex-col justify-center border px-1 py-1",
                    index === 0 ? "border-primary bg-primary/10 text-primary" : "border-border bg-background",
                  )}
                >
                  <p className="text-[4.1px] font-semibold">{format}</p>
                  <p className="text-[3px] opacity-70">{hint}</p>
                </div>
              ))}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <div className="flex gap-0.5">
                <MiniChip active>1x</MiniChip>
                <MiniChip>2x</MiniChip>
              </div>
              <MiniButton primary>Exportar</MiniButton>
            </div>
          </div>
          <div className="flex w-[42%] flex-col border border-dashed border-primary/50 bg-primary/5 p-1.5">
            <p className="text-[4.4px] font-semibold text-primary">Importar</p>
            <div className="mt-1 flex flex-1 flex-col items-center justify-center gap-0.5 border border-dashed border-primary/40 bg-background/60 text-center">
              <span className="text-[7px] text-primary">⇩</span>
              <p className="text-[3.8px] font-medium">Solte arquivos aqui</p>
              <p className="text-[3.1px] text-muted-foreground">.json · .excalidraw · .md · imagens</p>
            </div>
            <p className="mt-1 text-center text-[3.1px] text-muted-foreground">arraste do sistema para o canvas</p>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function ObsidianScene() {
  return (
    <PreviewShell tab="Importar cofre" sidebar={false}>
      <div className="grid h-full grid-cols-[38%_62%]">
        <div className="border-r border-border bg-[hsl(var(--sidebar))] p-1.5">
          <p className="text-[3.4px] font-semibold uppercase tracking-wider text-muted-foreground">Cofre</p>
          <div className="mt-1 space-y-0.5 text-[3.6px]">
            <p className="font-medium">▾ Projetos</p>
            <p className="pl-2 text-muted-foreground">Pesquisa</p>
            <p className="pl-2 text-muted-foreground">Identidade</p>
            <p>▾ Diário</p>
            <p>▾ Referências</p>
            <p>▸ Anexos</p>
          </div>
          <div className="mt-1 text-[3.1px] text-muted-foreground">.md · .canvas · .excalidraw</div>
        </div>
        <div className="flex flex-col bg-background p-1.5">
          <p className="text-[4.6px] font-semibold">Importar como workspace</p>
          <div className="mt-1 grid grid-cols-3 gap-0.5 text-center">
            {[
              ["64", "notas"],
              ["8", "quadros"],
              ["12", "anexos"],
            ].map(([value, label]) => (
              <div key={label} className="border border-border bg-card py-0.5">
                <p className="text-[5px] font-semibold leading-none">{value}</p>
                <p className="text-[3px] text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
          <ul className="mt-1 space-y-0.5 text-[3.3px] text-muted-foreground">
            <li>→ Pastas viram quadros aninhados</li>
            <li>→ Notas viram Markdown com wiki-links</li>
            <li>→ .canvas vira subquadro com conectores</li>
            <li>→ Anexos ficam locais · original intacto</li>
          </ul>
          <div className="mt-auto flex items-center justify-between gap-1 pt-1">
            <span className="border border-emerald-500/30 bg-emerald-500/10 px-1 py-0.5 text-[3px] text-emerald-600 dark:text-emerald-400">
              sem upload
            </span>
            <MiniButton primary>Importar cofre</MiniButton>
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function AppearanceScene() {
  return (
    <PreviewShell tab="Aparência" sidebar={false}>
      <div className="grid h-full grid-cols-[56%_44%]">
        <div className="flex flex-col gap-1 bg-background p-1.5">
          <p className="text-[4.6px] font-semibold">Aparência</p>
          <div>
            <p className="text-[3.3px] uppercase tracking-wider text-muted-foreground">Tema</p>
            <div className="mt-0.5 flex gap-0.5">
              <MiniChip>Claro</MiniChip>
              <MiniChip active>Escuro</MiniChip>
              <MiniChip>Sistema</MiniChip>
            </div>
          </div>
          <div>
            <p className="text-[3.3px] uppercase tracking-wider text-muted-foreground">Cor de destaque</p>
            <div className="mt-0.5 flex gap-0.5">
              {["bg-sky-500", "bg-emerald-500", "bg-rose-500", "bg-amber-500", "bg-slate-500", "bg-violet-500"].map(
                (tone, index) => (
                  <span
                    key={tone}
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      tone,
                      index === 0 && "ring-1 ring-foreground/50 ring-offset-1",
                    )}
                  />
                ),
              )}
            </div>
          </div>
          <div>
            <p className="text-[3.3px] uppercase tracking-wider text-muted-foreground">Densidade</p>
            <div className="mt-0.5 flex gap-0.5">
              <MiniChip active>Conforto</MiniChip>
              <MiniChip>Compacta</MiniChip>
            </div>
          </div>
          <div>
            <p className="text-[3.3px] uppercase tracking-wider text-muted-foreground">Escala da interface</p>
            <div className="mt-0.5 flex items-center gap-1">
              <span className="h-0.5 flex-1 bg-muted">
                <span className="block h-full w-3/5 bg-primary" />
              </span>
              <span className="text-[3px] text-muted-foreground">100%</span>
            </div>
          </div>
          <p className="mt-auto text-[3.1px] text-primary">Atalhos remapeáveis →</p>
        </div>
        <div className="landing-canvas border-l border-border p-1.5">
          <div className="node-color-lilac node-surface border p-1 shadow-node">
            <p className="text-[4.2px] font-semibold">Prévia</p>
            <p className="mt-0.5 text-[3.3px] opacity-60">tema, densidade e escala aplicados</p>
          </div>
          <div className="mt-1 border border-border bg-card p-1">
            <p className="text-[3.3px] font-semibold uppercase tracking-wider text-muted-foreground">
              Textura do canvas
            </p>
            <div className="mt-0.5 flex gap-0.5">
              <MiniChip active>Pontos</MiniChip>
              <MiniChip>Grade</MiniChip>
              <MiniChip>Linhas</MiniChip>
            </div>
            <div className="landing-feature-grid mt-1 h-5 w-full border border-border" />
          </div>
        </div>
      </div>
    </PreviewShell>
  );
}

function HistoryScene() {
  return (
    <PreviewShell tab="Histórico" sidebar={false}>
      <div className="landing-canvas absolute inset-0 p-2">
        <MiniNode tone="amber" className="absolute left-[5%] top-[10%] w-[42%]">
          <p className="text-[4.4px] font-semibold">Anotações da reunião</p>
          <p className="mt-0.5 text-[3.5px] opacity-70">Decisões, próximos passos e responsáveis.</p>
          <div className="mt-1 flex gap-0.5">
            <MiniChip>#projeto</MiniChip>
          </div>
        </MiniNode>
        <div className="absolute right-1 top-1 w-[41%] border border-border bg-card p-1 shadow-panel">
          <p className="text-[4px] font-semibold">Histórico</p>
          <p className="mt-0.5 text-[3.1px] text-muted-foreground">transações agrupadas</p>
          <div className="mt-1 space-y-0.5 text-[3.3px]">
            <p className="flex justify-between border border-primary/40 bg-primary/10 px-1 py-0.5 text-primary">
              <span>Edição de texto</span>
              <span>agora</span>
            </p>
            <p className="flex justify-between border border-border px-1 py-0.5">
              <span>Arraste (1 entrada)</span>
              <span className="text-muted-foreground">12:41</span>
            </p>
            <p className="flex justify-between border border-border px-1 py-0.5">
              <span>Criação de nota</span>
              <span className="text-muted-foreground">12:40</span>
            </p>
          </div>
          <div className="mt-1 flex gap-0.5">
            <MiniChip active>↶ Desfazer</MiniChip>
            <MiniChip>↷ Refazer</MiniChip>
          </div>
        </div>
        <div className="absolute bottom-[10%] left-[4%] w-[48%] space-y-0.5 text-[3.4px]">
          <p className="border border-border bg-popover px-1 py-0.5 shadow-sm">↶ Arraste desfeito · Ctrl/Cmd+Z</p>
          <p className="border border-border bg-popover px-1 py-0.5 text-muted-foreground shadow-sm">
            digitação agrupada · sem ruído
          </p>
        </div>
        <span className="absolute bottom-1 right-2 border border-border bg-popover px-1 py-0.5 text-[3.1px] text-muted-foreground">
          desfazer / refazer confiáveis
        </span>
      </div>
    </PreviewShell>
  );
}

function sceneFor(feature: FeatureMeta) {
  switch (feature.id) {
    case "canvas-infinito":
      return <CanvasInfiniteScene />;
    case "encaixe-grade":
      return <SnapGridScene />;
    case "selecao-multipla":
      return <MultiSelectScene />;
    case "mover-entre-quadros":
      return <MoveBetweenBoardsScene />;
    case "tipos-de-elementos":
      return <ElementTypesScene />;
    case "notas-markdown":
      return <MarkdownNotesScene />;
    case "notas-live-preview":
      return <LivePreviewScene />;
    case "codigo-snippets":
      return <CodeSnippetScene />;
    case "texto-formatado":
      return <TextFormatScene />;
    case "tarefas-checklists":
      return <TasksScene />;
    case "midia-local":
      return <MediaLocalScene />;
    case "paletas":
      return <PaletteScene />;
    case "tabelas":
      return <TableScene />;
    case "colunas":
      return <ColumnsScene />;
    case "comentarios":
      return <CommentsScene />;
    case "conectores":
      return <ConnectorsScene />;
    case "auto-layout":
      return <AutoLayoutScene />;
    case "excalidraw":
      return <ExcalidrawScene />;
    case "desenho-nativo":
      return <NativeDrawingScene />;
    case "mesclar-cenas":
      return <MergeScenesScene />;
    case "exportar-desenho":
      return <ExportDrawingScene />;
    case "quadros-aninhados":
      return <NestedBoardsScene />;
    case "workspaces-abas":
      return <WorkspacesTabsScene />;
    case "busca-global":
      return <GlobalSearchScene />;
    case "painel-tarefas":
      return <TaskOverviewScene />;
    case "etiquetas":
      return <TagsScene />;
    case "apresentacao":
      return <PresentationScene />;
    case "referencias":
      return <ReferencesScene />;
    case "modelos":
      return <TemplatesScene />;
    case "modelos-jogo":
      return <GameTemplatesScene />;
    case "autosave":
      return <AutosaveScene />;
    case "backups":
      return <BackupsScene />;
    case "exportar-importar":
      return <ExportImportScene />;
    case "obsidian":
      return <ObsidianScene />;
    case "personalizacao":
      return <AppearanceScene />;
    case "historico":
      return <HistoryScene />;
    default:
      return <CanvasInfiniteScene />;
  }
}

export function FeaturePreview({ feature }: { feature: FeatureMeta }) {
  return <div className="h-full w-full">{sceneFor(feature)}</div>;
}
