import { useRef } from "react";
import {
  Archive,
  Blocks,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Database,
  Diamond,
  Download,
  Eraser,
  FileText,
  Folder,
  FolderOpen,
  FolderTree,
  Hand,
  LayoutGrid,
  Layers,
  Link2,
  ListChecks,
  ListTodo,
  MessageSquare,
  Minus,
  MousePointer2,
  MoveUpRight,
  Pencil,
  PenTool,
  Presentation,
  Redo2,
  Search,
  Sparkles,
  Square,
  Type,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { PosterArt } from "@/landing/components/ArtTiles";
import { ShowcaseConnectors, type FlowConnector } from "@/landing/components/ShowcaseConnectors";
import { useIsNarrow } from "@/landing/components/useIsNarrow";
import type { SiteContent } from "@/landing/i18n/types";
import { cn } from "@/lib/utils";

type DrawingContent = SiteContent["home"]["showcases"]["drawing"];
type OrganizeContent = SiteContent["home"]["showcases"]["organize"];
type DataContent = SiteContent["home"]["showcases"]["data"];

/* -------------------------------------------------------------------------- */
/* Desenho e diagramas                                                        */
/* -------------------------------------------------------------------------- */

const EXCALIDRAW_NODE =
  "flex flex-col justify-center border-[1.5px] border-foreground/55 bg-card px-2 py-1.5 text-foreground shadow-node [border-radius:255px_15px_225px_15px/15px_225px_15px_255px]";

const EXCALIDRAW_CONNECTORS: FlowConnector[] = [
  { from: "input", fromSide: "right", to: "physics", toSide: "left" },
  { from: "physics", fromSide: "bottom", to: "collect", toSide: "top" },
  { from: "collect", fromSide: "right", to: "gate", toSide: "left" },
];

const EXCALIDRAW_TOOLS = [MousePointer2, Hand, Square, Diamond, Circle, MoveUpRight, Minus, Pencil, Type, Eraser];
const EXCALIDRAW_SWATCHES = ["#1e1e1e", "#e03131", "#1971c2", "#f08c00"];

export function ExcalidrawPanel({ content }: { content: DrawingContent["excalidraw"] }) {
  const narrow = useIsNarrow();
  const sceneRef = useRef<HTMLDivElement>(null);
  const nodes = content.nodes;

  return (
    <div ref={sceneRef} className="landing-canvas relative h-full w-full overflow-hidden">
      <span className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-1.5 border border-border bg-card/80 px-1.5 py-1 text-[9px] font-medium text-muted-foreground backdrop-blur-sm">
        <PenTool className="h-2.5 w-2.5 text-primary" aria-hidden />
        {content.sceneLabel}
      </span>

      <div
        className="absolute left-1/2 top-3 z-20 hidden -translate-x-1/2 items-center gap-0.5 border border-border bg-popover/95 px-1.5 py-1 shadow-floating sm:flex"
        aria-hidden="true"
      >
        {EXCALIDRAW_TOOLS.map((Icon, index) => (
          <span
            key={index}
            className={cn(
              "grid h-5 w-5 place-items-center",
              index === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className="h-3 w-3" />
          </span>
        ))}
        <span className="mx-1 h-4 w-px bg-border" />
        {EXCALIDRAW_SWATCHES.map((color) => (
          <span
            key={color}
            className="h-3 w-3 rounded-full border border-black/15"
            style={{ backgroundColor: color }}
          />
        ))}
        <span className="mx-1 h-4 w-px bg-border" />
        <span className="grid h-5 w-5 place-items-center text-muted-foreground">
          <Undo2 className="h-3 w-3" />
        </span>
        <span className="grid h-5 w-5 place-items-center text-muted-foreground">
          <Redo2 className="h-3 w-3" />
        </span>
      </div>

      {narrow ? (
        <div className="grid h-full grid-cols-2 content-center gap-2 p-3 pb-11 pt-11">
          {nodes.map((node, index) => (
            <div
              key={node.title}
              className={cn(EXCALIDRAW_NODE, ["-rotate-1", "rotate-1", "rotate-1", "-rotate-1"][index % 4])}
            >
              <p className="truncate text-[10px] font-semibold leading-tight">{node.title}</p>
              <p className="mt-0.5 truncate text-[8.5px] leading-tight text-muted-foreground">{node.detail}</p>
            </div>
          ))}
        </div>
      ) : (
        <>
          <ShowcaseConnectors containerRef={sceneRef} connectors={EXCALIDRAW_CONNECTORS} />

          <div
            data-flow-id="input"
            className={cn(EXCALIDRAW_NODE, "-rotate-1 absolute z-10")}
            style={{ left: "4%", top: "26%", width: "21%" }}
          >
            <p className="truncate text-[10.5px] font-semibold leading-tight lg:text-[12px]">{nodes[0].title}</p>
            <p className="mt-0.5 truncate text-[8.5px] leading-tight text-muted-foreground lg:text-[9.5px]">
              {nodes[0].detail}
            </p>
          </div>
          <div
            data-flow-id="physics"
            className={cn(EXCALIDRAW_NODE, "rotate-1 absolute z-10")}
            style={{ left: "29%", top: "11%", width: "20%" }}
          >
            <p className="truncate text-[10.5px] font-semibold leading-tight lg:text-[12px]">{nodes[1].title}</p>
            <p className="mt-0.5 truncate text-[8.5px] leading-tight text-muted-foreground lg:text-[9.5px]">
              {nodes[1].detail}
            </p>
          </div>
          <div
            data-flow-id="collect"
            className={cn(EXCALIDRAW_NODE, "rotate-1 absolute z-10")}
            style={{ left: "44%", top: "52%", width: "22%" }}
          >
            <p className="truncate text-[10.5px] font-semibold leading-tight lg:text-[12px]">{nodes[2].title}</p>
            <p className="mt-0.5 truncate text-[8.5px] leading-tight text-muted-foreground lg:text-[9.5px]">
              {nodes[2].detail}
            </p>
          </div>
          <div
            data-flow-id="gate"
            className={cn(EXCALIDRAW_NODE, "-rotate-1 absolute z-10")}
            style={{ left: "72%", top: "28%", width: "23%" }}
          >
            <p className="truncate text-[10.5px] font-semibold leading-tight lg:text-[12px]">{nodes[3].title}</p>
            <p className="mt-0.5 truncate text-[8.5px] leading-tight text-muted-foreground lg:text-[9.5px]">
              {nodes[3].detail}
            </p>
          </div>
        </>
      )}

      <span className="pointer-events-none absolute bottom-3 left-3 z-20 flex items-center gap-1.5 border border-border bg-card/80 px-1.5 py-1 text-[8.5px] font-medium text-muted-foreground backdrop-blur-sm">
        <Sparkles className="h-2.5 w-2.5 text-primary" aria-hidden />
        {content.footnote}
      </span>
    </div>
  );
}

function NativeSketch() {
  return (
    <svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid meet" className="block h-full w-full" aria-hidden="true">
      <rect width="240" height="160" fill="#f4efe2" />
      <path
        d="M18 132 C 44 100, 62 124, 88 96 S 130 76, 168 92 S 204 112, 224 88"
        fill="none"
        stroke="#257EF4"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="2 9"
      />
      <path
        d="M36 86 L36 44 L62 30 L88 44 L88 86 Z"
        fill="none"
        stroke="#1d2230"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M62 44 L62 86" fill="none" stroke="#1d2230" strokeWidth="3" strokeLinecap="round" opacity=".45" />
      <path
        d="M46 74 L46 60 L56 54 L56 74 Z"
        fill="#FFBF00"
        stroke="#1d2230"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M118 86 L146 52 L174 86 Z"
        fill="none"
        stroke="#D42511"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M146 52 L146 86" fill="none" stroke="#D42511" strokeWidth="3" strokeLinecap="round" opacity=".5" />
      <path
        d="M198 34 L203 46 L216 48 L206 57 L209 70 L198 63 L187 70 L190 57 L180 48 L193 46 Z"
        fill="none"
        stroke="#FFBF00"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M132 118 L168 108" fill="none" stroke="#1d2230" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M160 102 L170 108 L159 113"
        fill="none"
        stroke="#1d2230"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M206 122 L222 138 M222 122 L206 138" fill="none" stroke="#D42511" strokeWidth="4" strokeLinecap="round" />
      <circle cx="104" cy="120" r="7" fill="none" stroke="#1d2230" strokeWidth="3.5" />
    </svg>
  );
}

const NATIVE_SWATCHES = ["#1d2230", "#D42511", "#257EF4", "#FFBF00", "#2f8f6f"];

export function NativeDrawingPanel({ content }: { content: DrawingContent["native"] }) {
  return (
    <div className="landing-canvas relative h-full w-full overflow-hidden">
      <span className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-1.5 border border-border bg-card/80 px-1.5 py-1 text-[9px] font-medium text-muted-foreground backdrop-blur-sm">
        <PenTool className="h-2.5 w-2.5 text-primary" aria-hidden />
        {content.sceneTitle}
      </span>

      <figure className="node-color-none node-surface absolute left-[4%] top-[13%] z-10 w-[55%] -rotate-1 overflow-hidden border shadow-node sm:left-[6%] sm:w-[48%] lg:w-[42%]">
        <div className="aspect-[3/2] w-full">
          <NativeSketch />
        </div>
        <figcaption className="border-t px-2 py-1.5">
          <p className="truncate text-[10px] font-medium leading-tight sm:text-[11px]">{content.sceneTitle}</p>
          <p className="mt-0.5 truncate text-[8px] text-muted-foreground sm:text-[9px]">{content.sceneMeta}</p>
        </figcaption>
      </figure>

      <aside className="node-color-none node-surface absolute right-[4%] top-[16%] z-10 w-[35%] rotate-1 border p-2 shadow-node sm:right-[6%] sm:w-[32%] sm:p-2.5 lg:w-[28%]">
        <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] opacity-55 sm:text-[9px]">
          {content.paletteLabel}
        </p>
        <div className="mt-2 flex items-center gap-1.5">
          {NATIVE_SWATCHES.map((color, index) => (
            <span
              key={color}
              className={cn(
                "h-4 w-4 rounded-full border border-black/15 sm:h-5 sm:w-5",
                index === 2 && "ring-2 ring-primary ring-offset-1 ring-offset-card",
              )}
              style={{ backgroundColor: color }}
              aria-hidden
            />
          ))}
        </div>
        <ul className="mt-2.5 space-y-1.5 border-t border-border pt-2">
          {content.tags.map((tag, index) => (
            <li key={tag} className="flex items-center gap-1.5 text-[9.5px] font-medium leading-tight sm:text-[10.5px]">
              <span
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  ["bg-foreground/70", "bg-primary", "bg-amber-500"][index % 3],
                )}
                aria-hidden
              />
              <span className="truncate">{tag}</span>
            </li>
          ))}
        </ul>
      </aside>

      <div
        className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 border border-border bg-popover/95 px-2 py-1.5 shadow-floating"
        aria-hidden="true"
      >
        {[Pencil, Eraser, Square, Circle, MoveUpRight, Type].map((Icon, index) => (
          <span
            key={index}
            className={cn(
              "grid h-5 w-5 place-items-center",
              index === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className="h-3 w-3" />
          </span>
        ))}
        <span className="mx-1 h-4 w-px bg-border" />
        <span className="h-1.5 w-1.5 rounded-full bg-foreground/70" />
        <span className="h-2 w-2 rounded-full bg-foreground/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-foreground/70" />
      </div>
    </div>
  );
}

export function MergeScenesPanel({ content }: { content: DrawingContent["merge"] }) {
  return (
    <div className="landing-canvas relative grid h-full w-full place-items-center overflow-hidden p-3 sm:p-5">
      <div className="pointer-events-none absolute inset-0 bg-background/45" aria-hidden />

      <div className="pointer-events-none absolute left-[4%] top-[10%] hidden w-[24%] opacity-55 md:block" aria-hidden>
        <div className="node-color-amber node-surface border p-2 shadow-node">
          <span className="block h-1.5 w-1/2 bg-current opacity-45" />
          <span className="mt-1.5 block h-1 w-full bg-current opacity-20" />
          <span className="mt-1 block h-1 w-4/5 bg-current opacity-20" />
          <span className="mt-1 block h-1 w-2/3 bg-current opacity-20" />
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-[12%] right-[5%] hidden w-[22%] opacity-55 md:block" aria-hidden>
        <div className="node-color-lilac node-surface border p-2 shadow-node">
          <span className="block h-1.5 w-2/3 bg-current opacity-45" />
          <span className="mt-1.5 block h-1 w-full bg-current opacity-20" />
          <span className="mt-1 block h-1 w-3/4 bg-current opacity-20" />
        </div>
      </div>

      <div className="relative w-full max-w-[560px] border border-border bg-card shadow-panel">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center border border-primary/20 bg-primary/10 text-primary">
            <Blocks className="h-3 w-3" aria-hidden />
          </span>
          <p className="min-w-0 flex-1 truncate text-[11.5px] font-semibold tracking-tight sm:text-[12.5px]">
            {content.title}
          </p>
          <span className="grid h-5 w-5 shrink-0 place-items-center text-muted-foreground" aria-hidden>
            <X className="h-3 w-3" />
          </span>
        </div>

        <div className="p-3 sm:p-4">
          <p className="text-[10.5px] leading-relaxed text-muted-foreground sm:text-[11.5px]">{content.description}</p>

          <ul className="mt-3 space-y-1.5">
            {content.scenes.map((scene, index) => {
              const checked = index < 2;
              return (
                <li
                  key={scene.name}
                  className={cn(
                    "flex items-center gap-2 border px-2 py-1.5",
                    checked ? "border-primary/35 bg-primary/5" : "border-border bg-background",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-3.5 w-3.5 shrink-0 place-items-center border",
                      checked ? "border-transparent bg-primary text-primary-foreground" : "border-border",
                    )}
                    aria-hidden
                  >
                    {checked ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10.5px] font-medium leading-tight sm:text-[11.5px]">
                      {scene.name}
                    </span>
                    <span className="block truncate text-[8.5px] text-muted-foreground sm:text-[9.5px]">
                      {scene.source}
                    </span>
                  </span>
                  <span className="shrink-0 border border-border bg-background px-1.5 py-0.5 text-[8px] text-muted-foreground sm:text-[9px]">
                    {scene.count}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex h-7 items-center gap-1.5 border border-border bg-background px-2 text-[10px] font-medium text-muted-foreground sm:text-[10.5px]">
              <Upload className="h-3 w-3" aria-hidden />
              {content.importAction}
            </span>
            <span className="ml-auto inline-flex h-7 items-center gap-1.5 bg-primary px-2.5 text-[10px] font-medium text-primary-foreground sm:text-[10.5px]">
              <Layers className="h-3 w-3" aria-hidden />
              {content.mergeAction}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border pt-2.5">
            <span className="flex items-center gap-1 text-[9px] text-muted-foreground sm:text-[10px]">
              <Link2 className="h-3 w-3 shrink-0 text-primary" aria-hidden />
              {content.note}
            </span>
            <span className="ml-auto flex items-center gap-1">
              <span className="text-[8.5px] uppercase tracking-wide text-muted-foreground">{content.exportLabel}</span>
              {content.formats.map((format) => (
                <span
                  key={format}
                  className="border border-border bg-background px-1.5 py-0.5 text-[8.5px] font-medium sm:text-[9px]"
                >
                  {format}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Organização                                                                */
/* -------------------------------------------------------------------------- */

const SEARCH_ICONS = [FileText, LayoutGrid, ListChecks, MessageSquare];

export function SearchPanel({ content }: { content: OrganizeContent["search"] }) {
  return (
    <div className="landing-canvas relative h-full w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-70" aria-hidden>
        <div className="node-color-amber node-surface absolute left-[6%] top-[14%] w-[24%] border p-2 shadow-node">
          <span className="block h-1.5 w-3/5 bg-current opacity-45" />
          <span className="mt-1.5 block h-1 w-full bg-current opacity-20" />
          <span className="mt-1 block h-1 w-4/5 bg-current opacity-20" />
        </div>
        <div className="node-color-none node-surface absolute right-[8%] top-[10%] w-[22%] border p-2 shadow-node">
          <span className="block h-1.5 w-1/2 bg-current opacity-45" />
          <span className="mt-1.5 block h-8 w-full bg-current opacity-10" />
        </div>
        <div className="node-color-mint node-surface absolute bottom-[10%] left-[12%] w-[26%] border p-2 shadow-node">
          <span className="block h-1.5 w-1/2 bg-current opacity-45" />
          <span className="mt-1.5 block h-1 w-4/5 bg-current opacity-20" />
          <span className="mt-1 block h-1 w-3/5 bg-current opacity-20" />
        </div>
      </div>
      <div className="absolute inset-0 bg-background/55" aria-hidden />

      <div className="absolute left-1/2 top-1/2 w-[92%] max-w-[560px] -translate-x-1/2 -translate-y-1/2 border border-border bg-popover shadow-panel">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium sm:text-[12.5px]">{content.query}</span>
          <span className="shrink-0 border border-border bg-background px-1.5 py-0.5 font-mono text-[8px] text-muted-foreground sm:text-[9px]">
            Ctrl/Cmd + K
          </span>
        </div>

        <ul className="p-1">
          {content.results.map((result, index) => {
            const Icon = SEARCH_ICONS[index] ?? FileText;
            const active = index === 0;
            return (
              <li
                key={`${result.kind}-${result.title}`}
                className={cn(
                  "flex items-center gap-2 border-b border-border/60 px-2 py-1.5 last:border-b-0",
                  active && "border-l-2 border-l-primary bg-primary/10",
                )}
              >
                <span
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center border",
                    active
                      ? "border-primary/30 bg-primary/15 text-primary"
                      : "border-border bg-background text-muted-foreground",
                  )}
                >
                  <Icon className="h-3 w-3" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10px] font-medium leading-tight sm:text-[11.5px]">
                    {result.title}
                  </span>
                  <span className="block truncate text-[8px] text-muted-foreground sm:text-[9.5px]">
                    {result.meta}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 border px-1.5 py-0.5 text-[8px] uppercase tracking-wide sm:text-[8.5px]",
                    active
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground",
                  )}
                >
                  {result.kind}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-3 py-1.5 text-[8.5px] text-muted-foreground sm:text-[9px]">
          <span>↑↓ {content.navHint}</span>
          <span>↵ {content.openHint}</span>
          <span className="ml-auto flex items-center gap-1">
            <FolderTree className="h-2.5 w-2.5 shrink-0" aria-hidden />
            {content.scope}
          </span>
        </div>
      </div>
    </div>
  );
}

const PRIORITY_TONES = [
  "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
];

export function TaskPanel({ content }: { content: OrganizeContent["tasks"] }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-background p-3 sm:p-5">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center border border-primary/20 bg-primary/10 text-primary">
            <ListTodo className="h-3 w-3" aria-hidden />
          </span>
          <p className="min-w-0 flex-1 truncate text-[12px] font-semibold tracking-tight sm:text-[13.5px]">
            {content.title}
          </p>
          <span className="shrink-0 text-[9px] text-muted-foreground sm:text-[10px]">{content.progressLabel}</span>
        </div>

        <div className="mt-2 h-1 w-full bg-muted">
          <div className="h-full w-[62%] bg-primary" />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {content.stats.map((stat) => (
            <div key={stat.label} className="border border-border bg-card px-2 py-1.5 sm:px-3 sm:py-2">
              <p className="text-[15px] font-semibold leading-none tracking-tight sm:text-[18px]">{stat.value}</p>
              <p className="mt-1 truncate text-[8.5px] text-muted-foreground sm:text-[9.5px]">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 grid min-h-0 flex-1 gap-2 sm:grid-cols-2">
          {content.groups.map((group, groupIndex) => (
            <div key={group.label} className="flex min-h-0 flex-col border border-border bg-card">
              <p className="border-b border-border px-2 py-1.5 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:text-[9px]">
                {group.label}
              </p>
              <ul className="divide-y divide-border">
                {group.items.map((item, itemIndex) => {
                  const flatIndex = groupIndex * 2 + itemIndex;
                  const done = flatIndex === 3;
                  const tone = PRIORITY_TONES[flatIndex % PRIORITY_TONES.length];
                  return (
                    <li key={item.title} className="flex items-start gap-2 px-2 py-1.5 sm:py-2">
                      <span
                        className={cn(
                          "mt-0.5 grid h-3 w-3 shrink-0 place-items-center border",
                          done ? "border-transparent bg-primary text-primary-foreground" : "border-muted-foreground/50",
                        )}
                        aria-hidden
                      >
                        {done ? <Check className="h-2 w-2" strokeWidth={3} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate text-[10px] font-medium leading-tight sm:text-[11px]",
                            done && "text-muted-foreground line-through",
                          )}
                        >
                          {item.title}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-1">
                          <span className="text-[8px] text-muted-foreground sm:text-[8.5px]">{item.board}</span>
                          <span className={cn("border px-1 py-px text-[7.5px] leading-none sm:text-[8px]", tone)}>
                            {item.priority}
                          </span>
                          <span className="ml-auto text-[8px] text-muted-foreground sm:text-[8.5px]">{item.due}</span>
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PresentationPanel({ content }: { content: OrganizeContent["present"] }) {
  return (
    <div className="landing-canvas relative flex h-full w-full flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-background/60" aria-hidden />

      <div className="relative z-10 flex items-center gap-2 px-3 pt-3 sm:px-4">
        <span className="inline-flex items-center gap-1.5 border border-border bg-card/85 px-1.5 py-1 text-[9px] font-medium text-muted-foreground backdrop-blur-sm">
          <Presentation className="h-2.5 w-2.5 text-primary" aria-hidden />
          {content.barLabel}
        </span>
        <span className="ml-auto font-mono text-[9.5px] text-muted-foreground sm:text-[10.5px]">{content.counter}</span>
        <span
          className="grid h-5 w-5 shrink-0 place-items-center border border-border bg-card/85 text-muted-foreground"
          aria-hidden
        >
          <X className="h-2.5 w-2.5" />
        </span>
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-8 py-4 sm:px-12">
        <span
          className="absolute left-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center border border-border bg-card/90 text-muted-foreground shadow-node sm:left-4 sm:h-8 sm:w-8"
          aria-hidden
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </span>

        <div className="flex w-full max-w-[520px] overflow-hidden border border-border bg-card shadow-panel">
          <div className="min-w-0 flex-1 p-3 sm:p-4">
            <p className="text-[15px] font-semibold leading-tight tracking-tight sm:text-[18px]">
              {content.slideTitle}
            </p>
            <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground sm:text-[11px]">{content.slideBody}</p>
            <div className="mt-3 flex flex-wrap gap-1">
              {content.chips.map((chip) => (
                <span
                  key={chip}
                  className="border border-border bg-background px-1.5 py-0.5 text-[8.5px] text-muted-foreground sm:text-[9px]"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
          <div className="hidden w-[38%] shrink-0 border-l border-border sm:block">
            <PosterArt className="h-full w-full" />
          </div>
        </div>

        <span
          className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center border border-border bg-card/90 text-muted-foreground shadow-node sm:right-4 sm:h-8 sm:w-8"
          aria-hidden
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-3 pb-3 sm:pb-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((dot) => (
          <span
            key={dot}
            className={cn("h-1.5 w-1.5 rounded-full", dot === 2 ? "bg-primary" : "bg-muted-foreground/30")}
            aria-hidden
          />
        ))}
        <span className="ml-2 text-[8.5px] text-muted-foreground sm:text-[9px]">{content.hint}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Modelos e dados                                                            */
/* -------------------------------------------------------------------------- */

const MODEL_TONES = [
  "node-color-amber",
  "node-color-sky",
  "node-color-mint",
  "node-color-rose",
  "node-color-lilac",
  "node-color-sand",
];

function ModelThumb({ index }: { index: number }) {
  const variant = index % 3;
  return (
    <div
      className={cn(
        "node-surface relative h-12 w-full overflow-hidden border-b sm:h-16",
        MODEL_TONES[index % MODEL_TONES.length],
      )}
    >
      {variant === 0 ? (
        <>
          <span className="absolute left-[12%] top-[18%] h-[30%] w-[38%] border border-current opacity-50" />
          <span className="absolute right-[12%] top-[28%] h-[40%] w-[28%] border border-current opacity-40" />
          <span className="absolute bottom-[16%] left-[22%] h-[22%] w-[46%] border border-current opacity-45" />
        </>
      ) : null}
      {variant === 1 ? (
        <>
          <span className="absolute left-[14%] top-[20%] h-[56%] w-[20%] border border-current opacity-45" />
          <span className="absolute left-[40%] top-[20%] h-[56%] w-[20%] border border-current opacity-45" />
          <span className="absolute left-[66%] top-[20%] h-[56%] w-[20%] border border-current opacity-45" />
        </>
      ) : null}
      {variant === 2 ? (
        <>
          <span className="absolute left-[16%] top-[28%] h-[36%] w-[34%] border border-current opacity-45" />
          <span className="absolute right-[16%] top-[18%] h-[26%] w-[24%] border border-current opacity-40" />
          <span className="absolute bottom-[18%] right-[16%] h-[24%] w-[30%] border border-current opacity-40" />
        </>
      ) : null}
    </div>
  );
}

export function ModelsPanel({ content }: { content: DataContent["models"] }) {
  return (
    <div className="landing-canvas relative grid h-full w-full place-items-center overflow-hidden p-3 sm:p-6">
      <div className="pointer-events-none absolute inset-0 bg-background/35" aria-hidden />

      <div className="relative w-full max-w-[560px] border border-border bg-card shadow-panel">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center border border-primary/20 bg-primary/10 text-primary">
            <LayoutGrid className="h-3 w-3" aria-hidden />
          </span>
          <p className="min-w-0 flex-1 truncate text-[11.5px] font-semibold tracking-tight sm:text-[12.5px]">
            {content.title}
          </p>
          <span className="shrink-0 text-[9px] text-muted-foreground sm:text-[10px]">{content.count}</span>
        </div>

        <div className="p-3 sm:p-4">
          <div className="grid grid-cols-2 gap-2 min-[480px]:grid-cols-3">
            {content.items.map((item, index) => (
              <div
                key={item}
                className={cn(
                  "node-color-none node-surface overflow-hidden border shadow-node",
                  index === 0 && "ring-2 ring-primary ring-offset-1 ring-offset-card",
                )}
              >
                <ModelThumb index={index} />
                <p className="truncate px-2 py-1.5 text-[9.5px] font-medium sm:text-[10.5px]">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
            <p className="min-w-0 flex-1 basis-40 text-[9px] leading-snug text-muted-foreground sm:text-[10px]">
              {content.footnote}
            </p>
            <span className="inline-flex h-7 shrink-0 items-center gap-1.5 bg-primary px-2.5 text-[10px] font-medium text-primary-foreground sm:text-[10.5px]">
              <Sparkles className="h-3 w-3" aria-hidden />
              {content.action}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ObsidianImportPanel({ content }: { content: DataContent["obsidian"] }) {
  return (
    <div className="relative grid h-full w-full grid-cols-[38%_62%] overflow-hidden bg-background sm:grid-cols-[34%_66%]">
      <div className="flex min-w-0 flex-col border-r border-border bg-[hsl(var(--sidebar))] p-2.5 sm:p-3.5">
        <p className="flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:text-[9px]">
          <FolderTree className="h-2.5 w-2.5 shrink-0" aria-hidden />
          {content.vaultLabel}
        </p>
        <ul className="mt-2 space-y-1 text-[9px] sm:text-[10.5px]">
          {content.tree.map((label, index) => {
            const nested = index === 1 || index === 2;
            const Icon = index === 0 ? FolderOpen : Folder;
            return (
              <li
                key={label}
                className={cn(
                  "flex items-center gap-1.5",
                  nested && "pl-3 text-muted-foreground",
                  index === 0 && "font-medium",
                )}
              >
                <Icon className="h-3 w-3 shrink-0 opacity-60" aria-hidden />
                <span className="truncate">{label}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto hidden items-center gap-1 border-t border-border pt-2 text-[8px] text-muted-foreground sm:flex">
          <Database className="h-2.5 w-2.5 shrink-0" aria-hidden />
          SQLite
        </div>
      </div>

      <div className="flex min-w-0 flex-col p-3 sm:p-4">
        <p className="text-[12px] font-semibold tracking-tight sm:text-[13.5px]">{content.title}</p>
        <p className="mt-1.5 text-[9.5px] leading-relaxed text-muted-foreground sm:text-[11px]">{content.description}</p>

        <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
          {content.stats.map((stat) => (
            <div key={stat.label} className="border border-border bg-card px-1.5 py-2 text-center sm:px-2">
              <p className="text-[15px] font-semibold leading-none tracking-tight sm:text-[18px]">{stat.value}</p>
              <p className="mt-1 truncate text-[8px] text-muted-foreground sm:text-[9px]">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
          <span className="inline-flex items-center gap-1 border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[8px] text-emerald-600 dark:text-emerald-400 sm:text-[9px]">
            <Check className="h-2.5 w-2.5" aria-hidden />
            {content.badge}
          </span>
          <span className="ml-auto inline-flex h-7 items-center gap-1.5 bg-primary px-2.5 text-[10px] font-medium text-primary-foreground sm:text-[10.5px]">
            <Download className="h-3 w-3" aria-hidden />
            {content.action}
          </span>
        </div>
      </div>
    </div>
  );
}

export function BackupPanel({ content }: { content: DataContent["backup"] }) {
  return (
    <div className="grid h-full w-full grid-rows-2 overflow-hidden bg-background sm:grid-cols-2 sm:grid-rows-1">
      <div className="flex min-h-0 flex-col border-b border-border p-3 sm:border-b-0 sm:border-r sm:p-4">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center border border-primary/20 bg-primary/10 text-primary">
            <Archive className="h-3 w-3" aria-hidden />
          </span>
          <p className="min-w-0 flex-1 truncate text-[11px] font-semibold tracking-tight sm:text-[12px]">
            {content.title}
          </p>
          <span className="inline-flex h-6 shrink-0 items-center gap-1 bg-primary px-2 text-[8.5px] font-medium text-primary-foreground sm:text-[9px]">
            <Database className="h-2.5 w-2.5" aria-hidden />
            {content.action}
          </span>
        </div>

        <ul className="mt-2.5 space-y-1.5">
          {content.rows.map((row, index) => (
            <li key={row.when} className="flex items-center gap-2 border border-border bg-card px-2 py-1.5">
              <span
                className={cn("h-1.5 w-1.5 shrink-0 rounded-full", index === 0 ? "bg-primary" : "bg-primary/40")}
                aria-hidden
              />
              <span className="min-w-0 flex-1 truncate text-[9.5px] sm:text-[10.5px]">{row.when}</span>
              <span className="shrink-0 font-mono text-[8px] text-muted-foreground sm:text-[8.5px]">{row.size}</span>
              <span className="shrink-0 border border-border bg-background px-1.5 py-0.5 text-[8px] text-primary sm:text-[8.5px]">
                {content.restore}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-auto border-t border-border pt-2 text-[8.5px] leading-snug text-muted-foreground sm:text-[9.5px]">
          {content.note}
        </p>
      </div>

      <div className="flex min-h-0 flex-col p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center border border-primary/20 bg-primary/10 text-primary">
            <Download className="h-3 w-3" aria-hidden />
          </span>
          <p className="min-w-0 flex-1 truncate text-[11px] font-semibold tracking-tight sm:text-[12px]">
            {content.exportTitle}
          </p>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {content.formats.map((format, index) => (
            <div
              key={format.label}
              className={cn(
                "border px-2 py-1.5",
                index === 0 ? "border-primary bg-primary/10 text-primary" : "border-border bg-card",
              )}
            >
              <p className="text-[10px] font-semibold leading-none sm:text-[11px]">{format.label}</p>
              <p
                className={cn(
                  "mt-1 truncate text-[8px] leading-tight sm:text-[8.5px]",
                  index === 0 ? "text-primary/75" : "text-muted-foreground",
                )}
              >
                {format.hint}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-auto flex justify-end pt-2.5">
          <span className="inline-flex h-7 items-center gap-1.5 border border-border bg-background px-2.5 text-[10px] font-medium sm:text-[10.5px]">
            <Download className="h-3 w-3" aria-hidden />
            {content.exportAction}
          </span>
        </div>
      </div>
    </div>
  );
}
