import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  Check,
  GitBranch,
  Image as ImageIcon,
  Keyboard,
  Link2,
  ListChecks,
  MousePointer2,
  NotebookPen,
  Palette,
  Play,
  RotateCcw,
  StickyNote,
} from "lucide-react";
import { AppMark } from "@/components/brand/AppMark";
import { Reveal } from "@/landing/components/animate";
import { BubblesArt, HorizonArt, OrbitArt, PixelHeroArt, PosterArt } from "@/landing/components/ArtTiles";
import { Container, SectionHeading } from "@/landing/components/ui";
import { useContent } from "@/landing/i18n/LocaleContext";
import type { SiteContent } from "@/landing/i18n/types";
import { cn } from "@/lib/utils";

type BoardMode = "moodboard" | "story" | "notes";
type AnchorSide = "left" | "right" | "top" | "bottom";

interface Position {
  /** Percentual da largura do quadro. */
  x: number;
  /** Percentual da altura do quadro. */
  y: number;
}

interface CardLayout extends Position {
  id: string;
  /** Largura em percentual do quadro. */
  w: number;
}

interface Connector {
  from: string;
  fromSide: AnchorSide;
  to: string;
  toSide: AnchorSide;
}

interface Point {
  x: number;
  y: number;
}

interface CardMetric {
  left: number;
  right: number;
  top: number;
  bottom: number;
  cx: number;
  cy: number;
}

type ShowcaseContent = SiteContent["home"]["showcase"];

const MOODBOARD_LAYOUT: CardLayout[] = [
  { id: "poster", x: 3, y: 6, w: 20 },
  { id: "note", x: 14, y: 38, w: 21 },
  { id: "orbit", x: 30, y: 4, w: 15 },
  { id: "palette", x: 50, y: 4, w: 16 },
  { id: "checklist", x: 74, y: 4, w: 22 },
  { id: "horizon", x: 48, y: 47, w: 22 },
  { id: "video", x: 72, y: 45, w: 25 },
];

const MOODBOARD_CONNECTORS: Connector[] = [
  { from: "note", fromSide: "right", to: "palette", toSide: "left" },
  { from: "palette", fromSide: "bottom", to: "horizon", toSide: "top" },
  { from: "checklist", fromSide: "bottom", to: "video", toSide: "top" },
];

const STORY_LAYOUT: CardLayout[] = [
  { id: "loop", x: 4, y: 10, w: 23 },
  { id: "scene1", x: 35, y: 4, w: 24 },
  { id: "scene2", x: 34, y: 41, w: 24 },
  { id: "scene3", x: 65, y: 45, w: 24 },
  { id: "sprite", x: 66, y: 3, w: 14 },
  { id: "task", x: 4, y: 62, w: 25 },
];

const STORY_CONNECTORS: Connector[] = [
  { from: "loop", fromSide: "right", to: "scene1", toSide: "left" },
  { from: "scene1", fromSide: "bottom", to: "scene2", toSide: "top" },
  { from: "scene2", fromSide: "right", to: "scene3", toSide: "left" },
  { from: "sprite", fromSide: "bottom", to: "scene3", toSide: "top" },
];

const NOTES_LAYOUT: CardLayout[] = [
  { id: "notesSummary", x: 3, y: 7, w: 23 },
  { id: "notesQuote", x: 28, y: 4, w: 21 },
  { id: "notesConcepts", x: 51, y: 6, w: 18 },
  { id: "notesChecklist", x: 73, y: 4, w: 23 },
  { id: "notesSources", x: 10, y: 52, w: 26 },
  { id: "notesTask", x: 44, y: 68, w: 28 },
];

const NOTES_CONNECTORS: Connector[] = [
  { from: "notesSummary", fromSide: "right", to: "notesQuote", toSide: "left" },
  { from: "notesQuote", fromSide: "bottom", to: "notesSources", toSide: "top" },
  { from: "notesConcepts", fromSide: "bottom", to: "notesTask", toSide: "top" },
];

const LAYOUTS: Record<BoardMode, CardLayout[]> = {
  moodboard: MOODBOARD_LAYOUT,
  story: STORY_LAYOUT,
  notes: NOTES_LAYOUT,
};

const CONNECTORS_BY_MODE: Record<BoardMode, Connector[]> = {
  moodboard: MOODBOARD_CONNECTORS,
  story: STORY_CONNECTORS,
  notes: NOTES_CONNECTORS,
};

const MODES: BoardMode[] = ["moodboard", "story", "notes"];
const MODE_ICONS = { moodboard: Palette, story: GitBranch, notes: NotebookPen } as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toPositions(layout: CardLayout[]): Record<string, Position> {
  return Object.fromEntries(layout.map((item) => [item.id, { x: item.x, y: item.y }]));
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function anchorPoint(metric: CardMetric, side: AnchorSide): Point {
  if (side === "left") return { x: metric.left, y: metric.cy };
  if (side === "right") return { x: metric.right, y: metric.cy };
  if (side === "top") return { x: metric.cx, y: metric.top };
  return { x: metric.cx, y: metric.bottom };
}

/** Curva entre dois cartões; usa controles alinhados ao lado de saída/entrada. */
function connectorPath(a: Point, b: Point, fromSide: AnchorSide, toSide: AnchorSide): string {
  const horizontal = fromSide === "left" || fromSide === "right";
  const exitHorizontal = (fromSide === "right" ? 1 : -1) * Math.max(5, Math.abs(b.x - a.x) * 0.45);
  const enterHorizontal = (toSide === "left" ? -1 : 1) * Math.max(5, Math.abs(b.x - a.x) * 0.45);
  const exitVertical = (fromSide === "bottom" ? 1 : -1) * Math.max(5, Math.abs(b.y - a.y) * 0.45);
  const enterVertical = (toSide === "top" ? -1 : 1) * Math.max(5, Math.abs(b.y - a.y) * 0.45);

  if (horizontal && (toSide === "left" || toSide === "right")) {
    return `M ${round(a.x)} ${round(a.y)} C ${round(a.x + exitHorizontal)} ${round(a.y)}, ${round(b.x + enterHorizontal)} ${round(b.y)}, ${round(b.x)} ${round(b.y)}`;
  }
  if (!horizontal && (toSide === "top" || toSide === "bottom")) {
    return `M ${round(a.x)} ${round(a.y)} C ${round(a.x)} ${round(a.y + exitVertical)}, ${round(b.x)} ${round(b.y + enterVertical)}, ${round(b.x)} ${round(b.y)}`;
  }
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;
  return `M ${round(a.x)} ${round(a.y)} Q ${round(midX)} ${round(midY)} ${round(b.x)} ${round(b.y)}`;
}

function cardLabel(id: string, c: ShowcaseContent): string {
  switch (id) {
    case "note":
      return c.moodboard.noteTitle;
    case "poster":
      return c.moodboard.artTitles.poster;
    case "orbit":
      return c.moodboard.artTitles.orbit;
    case "horizon":
      return c.moodboard.artTitles.horizon;
    case "palette":
      return c.moodboard.paletteTitle;
    case "video":
      return c.moodboard.videoTitle;
    case "checklist":
      return c.moodboard.checklistTitle;
    case "loop":
      return c.story.loopTitle;
    case "scene1":
      return c.story.scenes[0].title;
    case "scene2":
      return c.story.scenes[1].title;
    case "scene3":
      return c.story.scenes[2].title;
    case "sprite":
      return c.story.spriteTitle;
    case "task":
      return c.story.taskTitle;
    case "notesSummary":
      return c.notes.summaryTitle;
    case "notesChecklist":
      return c.notes.checklistTitle;
    case "notesQuote":
      return c.notes.quoteTitle;
    case "notesSources":
      return c.notes.sourcesTitle;
    case "notesConcepts":
      return c.notes.conceptsTitle;
    case "notesTask":
      return c.notes.taskTitle;
    default:
      return id;
  }
}

function useIsNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(max-width: 639px)").matches;
  });

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 639px)");
    const onChange = () => setNarrow(query.matches);
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    }
    query.addListener(onChange);
    return () => query.removeListener(onChange);
  }, []);

  return narrow;
}

/** Corpo visual de cada cartão do quadro (moodboard ou roteiro/GDD). */
function BoardCardBody({ id, c }: { id: string; c: ShowcaseContent }) {
  const moodboard = c.moodboard;
  const story = c.story;
  const notes = c.notes;

  if (id === "poster" || id === "orbit" || id === "horizon") {
    const art =
      id === "poster" ? (
        <PosterArt />
      ) : id === "orbit" ? (
        <OrbitArt />
      ) : (
        <HorizonArt />
      );
    const title =
      id === "poster" ? moodboard.artTitles.poster : id === "orbit" ? moodboard.artTitles.orbit : moodboard.artTitles.horizon;
    const aspect = id === "orbit" ? "aspect-square" : id === "poster" ? "aspect-[4/3]" : "aspect-[16/10]";
    return (
      <figure className="node-color-none node-surface w-full overflow-hidden border shadow-node">
        <div className={cn("w-full", aspect)}>{art}</div>
        <figcaption className="flex items-center gap-1.5 border-t px-2 py-1.5">
          <span className="min-w-0 flex-1 truncate text-[9px] font-medium leading-tight sm:text-[10.5px]">{title}</span>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" aria-hidden />
        </figcaption>
      </figure>
    );
  }

  if (id === "note") {
    return (
      <div className="node-color-amber node-surface flex w-full flex-col border p-2 shadow-node sm:p-2.5">
        <p className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.14em] opacity-55 sm:text-[9px]">
          <StickyNote className="h-2.5 w-2.5" aria-hidden />
          {moodboard.noteMeta}
        </p>
        <p className="mt-1 text-[11px] font-semibold leading-tight sm:text-[12.5px] lg:text-[13px]">{moodboard.noteTitle}</p>
        <p className="mt-1 line-clamp-4 text-[9.5px] leading-relaxed opacity-75 sm:text-[11px] lg:text-[11.5px]">
          {moodboard.noteBody}
        </p>
      </div>
    );
  }

  if (id === "palette") {
    return (
      <div className="node-color-none node-surface w-full overflow-hidden border shadow-node">
        <p className="flex items-center gap-1 border-b px-2 py-1.5 text-[9.5px] font-semibold sm:text-[10.5px]">
          <Palette className="h-2.5 w-2.5 opacity-60" aria-hidden />
          {moodboard.paletteTitle}
        </p>
        <ul className="divide-y divide-border">
          {moodboard.palette.map((color) => (
            <li key={color.hex} className="flex items-center gap-2 p-1.5">
              <span
                className="h-6 w-8 shrink-0 border border-black/10 sm:h-7 sm:w-9"
                style={{ backgroundColor: color.hex }}
                aria-hidden
              />
              <span className="min-w-0">
                <span className="block font-mono text-[8px] leading-tight text-muted-foreground sm:text-[8.5px]">
                  {color.hex}
                </span>
                <span className="block truncate text-[9px] font-medium leading-tight sm:text-[10px]">{color.name}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (id === "video") {
    return (
      <figure className="node-color-none node-surface w-full overflow-hidden border shadow-node">
        <div className="relative aspect-[16/10] w-full">
          <BubblesArt />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-white/70 bg-black/45 text-white shadow-sm backdrop-blur-sm sm:h-8 sm:w-8">
              <Play className="ml-0.5 h-3 w-3 fill-current" aria-hidden />
            </span>
          </span>
        </div>
        <figcaption className="border-t px-2 py-1.5">
          <p className="truncate text-[9.5px] font-medium sm:text-[10.5px]">{moodboard.videoTitle}</p>
          <p className="mt-0.5 truncate text-[8px] text-muted-foreground sm:text-[9px]">{moodboard.videoMeta}</p>
        </figcaption>
      </figure>
    );
  }

  if (id === "checklist") {
    return (
      <div className="node-color-mint node-surface w-full border p-2 shadow-node sm:p-2.5">
        <p className="flex items-center gap-1 text-[9.5px] font-semibold sm:text-[10.5px]">
          <ListChecks className="h-3 w-3 opacity-70" aria-hidden />
          {moodboard.checklistTitle}
        </p>
        <ul className="mt-1.5 space-y-1">
          {moodboard.checklistItems.map((item, index) => {
            const done = index < 2;
            return (
              <li key={item} className="flex items-center gap-1.5 text-[9px] sm:text-[10px]">
                <span
                  className={cn(
                    "grid h-3 w-3 shrink-0 place-items-center border",
                    done ? "border-transparent bg-[var(--node-accent)] text-white" : "border-current opacity-50",
                  )}
                >
                  {done ? <Check className="h-2 w-2" strokeWidth={3} aria-hidden /> : null}
                </span>
                <span className={cn("truncate", done && "line-through opacity-60")}>{item}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 h-1 w-full bg-black/10">
          <div className="h-full w-2/3 bg-[var(--node-accent)]" />
        </div>
        <p className="mt-1 text-[8px] opacity-60 sm:text-[8.5px]">{moodboard.checklistMeta}</p>
      </div>
    );
  }

  if (id === "loop") {
    return (
      <div className="node-color-amber node-surface flex w-full flex-col border p-2 shadow-node sm:p-2.5">
        <p className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.14em] opacity-55 sm:text-[9px]">
          <GitBranch className="h-2.5 w-2.5" aria-hidden />
          GDD
        </p>
        <p className="mt-1 text-[11px] font-semibold leading-tight sm:text-[12.5px]">{story.loopTitle}</p>
        <p className="mt-1 text-[9.5px] leading-relaxed opacity-75 sm:text-[11px]">{story.loopBody}</p>
      </div>
    );
  }

  if (id === "scene1" || id === "scene2" || id === "scene3") {
    const index = id === "scene1" ? 0 : id === "scene2" ? 1 : 2;
    const scene = story.scenes[index];
    return (
      <div className="node-color-none node-surface w-full border p-2 shadow-node sm:p-2.5">
        <div className="flex items-center gap-1.5">
          <span className="grid h-4 w-4 shrink-0 place-items-center border border-primary/25 bg-primary/10 font-mono text-[7px] font-semibold leading-none text-primary sm:h-5 sm:w-5 sm:text-[8px]">
            {index + 1}
          </span>
          <p className="min-w-0 flex-1 truncate text-[9.5px] font-semibold sm:text-[11px] lg:text-[12px]">{scene.title}</p>
        </div>
        <p className="mt-1.5 line-clamp-3 text-[9px] leading-relaxed text-muted-foreground sm:text-[10.5px] lg:text-[11px]">
          {scene.body}
        </p>
      </div>
    );
  }

  if (id === "sprite") {
    return (
      <figure className="node-color-none node-surface w-full overflow-hidden border shadow-node">
        <div className="aspect-[6/7] w-full">
          <PixelHeroArt />
        </div>
        <figcaption className="border-t px-1.5 py-1.5">
          <p className="truncate text-[9px] font-medium sm:text-[10px]">{story.spriteTitle}</p>
          <p className="mt-0.5 truncate text-[7.5px] text-muted-foreground sm:text-[8.5px]">{story.spriteMeta}</p>
        </figcaption>
      </figure>
    );
  }

  if (id === "task") {
    return (
      <div className="node-color-sky node-surface flex w-full items-center gap-1.5 border px-2 py-1.5 shadow-node">
        <span className="h-3 w-3 shrink-0 border border-current opacity-60" aria-hidden />
        <p className="min-w-0 flex-1 truncate text-[9.5px] font-medium sm:text-[10.5px]">{story.taskTitle}</p>
        <span className="shrink-0 border border-black/10 bg-black/5 px-1 py-0.5 text-[7.5px] sm:text-[8px]">
          {story.taskPriority}
        </span>
        <span className="shrink-0 text-[7.5px] opacity-60 sm:text-[8px]">{story.taskDue}</span>
      </div>
    );
  }

  if (id === "notesSummary") {
    return (
      <div className="node-color-amber node-surface flex w-full flex-col border p-2 shadow-node sm:p-2.5">
        <p className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.14em] opacity-55 sm:text-[9px]">
          <StickyNote className="h-2.5 w-2.5" aria-hidden />
          {notes.summaryMeta}
        </p>
        <p className="mt-1 text-[11px] font-semibold leading-tight sm:text-[12.5px] lg:text-[13px]">
          {notes.summaryTitle}
        </p>
        <p className="mt-1 line-clamp-4 text-[9.5px] leading-relaxed opacity-75 sm:text-[11px] lg:text-[11.5px]">
          {notes.summaryBody}
        </p>
      </div>
    );
  }

  if (id === "notesChecklist") {
    return (
      <div className="node-color-mint node-surface w-full border p-2 shadow-node sm:p-2.5">
        <p className="flex items-center gap-1 text-[9.5px] font-semibold sm:text-[10.5px]">
          <ListChecks className="h-3 w-3 opacity-70" aria-hidden />
          {notes.checklistTitle}
        </p>
        <ul className="mt-1.5 space-y-1">
          {notes.checklistItems.map((item, index) => {
            const done = index < 1;
            return (
              <li key={item} className="flex items-center gap-1.5 text-[9px] sm:text-[10px]">
                <span
                  className={cn(
                    "grid h-3 w-3 shrink-0 place-items-center border",
                    done ? "border-transparent bg-[var(--node-accent)] text-white" : "border-current opacity-50",
                  )}
                >
                  {done ? <Check className="h-2 w-2" strokeWidth={3} aria-hidden /> : null}
                </span>
                <span className={cn("truncate", done && "line-through opacity-60")}>{item}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 h-1 w-full bg-black/10">
          <div className="h-full w-1/3 bg-[var(--node-accent)]" />
        </div>
        <p className="mt-1 text-[8px] opacity-60 sm:text-[8.5px]">{notes.checklistMeta}</p>
      </div>
    );
  }

  if (id === "notesQuote") {
    return (
      <div className="node-color-lilac node-surface flex w-full flex-col border p-2 shadow-node sm:p-2.5">
        <p className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.14em] opacity-55 sm:text-[9px]">
          <NotebookPen className="h-2.5 w-2.5" aria-hidden />
          {notes.quoteMeta}
        </p>
        <p className="mt-1 text-[14px] leading-none opacity-40" aria-hidden>
          “
        </p>
        <p className="mt-0.5 text-[10.5px] font-medium italic leading-snug sm:text-[11.5px] lg:text-[12.5px]">
          {notes.quoteTitle}
        </p>
        <p className="mt-1 line-clamp-3 text-[9px] leading-relaxed opacity-75 sm:text-[10.5px]">{notes.quoteBody}</p>
      </div>
    );
  }

  if (id === "notesConcepts") {
    return (
      <div className="node-color-sand node-surface w-full border p-2 shadow-node sm:p-2.5">
        <p className="text-[9px] font-semibold uppercase tracking-[0.14em] opacity-55 sm:text-[9.5px]">
          {notes.conceptsTitle}
        </p>
        <ul className="mt-1.5 space-y-1">
          {notes.concepts.map((concept, index) => (
            <li key={concept} className="flex items-center gap-1.5 text-[9.5px] font-medium leading-tight sm:text-[10.5px]">
              <span
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  ["bg-foreground/70", "bg-primary", "bg-amber-500"][index % 3],
                )}
                aria-hidden
              />
              <span className="truncate">{concept}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (id === "notesSources") {
    return (
      <div className="node-color-none node-surface w-full overflow-hidden border shadow-node">
        <p className="flex items-center gap-1 border-b px-2 py-1.5 text-[9.5px] font-semibold sm:text-[10.5px]">
          <Link2 className="h-2.5 w-2.5 opacity-60" aria-hidden />
          {notes.sourcesTitle}
        </p>
        <ul className="divide-y divide-border">
          {notes.sources.map((source) => (
            <li key={source.title} className="flex items-center gap-2 px-2 py-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[9.5px] font-medium leading-tight sm:text-[10.5px]">
                  {source.title}
                </span>
                <span className="block truncate text-[8px] text-muted-foreground sm:text-[9px]">{source.meta}</span>
              </span>
              <span className="shrink-0 text-[8.5px] text-muted-foreground" aria-hidden>
                ↗
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (id === "notesTask") {
    return (
      <div className="node-color-sky node-surface flex w-full items-center gap-1.5 border px-2 py-1.5 shadow-node">
        <span className="h-3 w-3 shrink-0 border border-current opacity-60" aria-hidden />
        <p className="min-w-0 flex-1 truncate text-[9.5px] font-medium sm:text-[10.5px]">{notes.taskTitle}</p>
        <span className="shrink-0 border border-black/10 bg-black/5 px-1 py-0.5 text-[7.5px] sm:text-[8px]">
          {notes.taskPriority}
        </span>
        <span className="shrink-0 text-[7.5px] opacity-60 sm:text-[8px]">{notes.taskDue}</span>
      </div>
    );
  }

  return null;
}

export function InteractiveBoard() {
  const c = useContent().home.showcase;
  const narrow = useIsNarrow();
  const hintId = useId();
  const arrowId = `landing-board-arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const [mode, setMode] = useState<BoardMode>("moodboard");
  const [positions, setPositions] = useState<Record<BoardMode, Record<string, Position>>>(() => ({
    moodboard: toPositions(MOODBOARD_LAYOUT),
    story: toPositions(STORY_LAYOUT),
    notes: toPositions(NOTES_LAYOUT),
  }));
  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<Record<string, CardMetric>>({});

  const boardRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const tabRefs = useRef<Record<BoardMode, HTMLButtonElement | null>>({ moodboard: null, story: null, notes: null });
  const dragRef = useRef<{
    id: string;
    mode: BoardMode;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    boardRect: DOMRect;
    cardRect: DOMRect;
  } | null>(null);

  const layout = LAYOUTS[mode];
  const connectors = CONNECTORS_BY_MODE[mode];
  const modePositions = positions[mode];
  const activeContent = c.modes[mode];

  const measure = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const boardRect = board.getBoundingClientRect();
    if (boardRect.width === 0 || boardRect.height === 0) return;

    const next: Record<string, CardMetric> = {};
    for (const item of layout) {
      const element = cardRefs.current[item.id];
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      next[item.id] = {
        left: ((rect.left - boardRect.left) / boardRect.width) * 100,
        right: ((rect.right - boardRect.left) / boardRect.width) * 100,
        top: ((rect.top - boardRect.top) / boardRect.height) * 100,
        bottom: ((rect.bottom - boardRect.top) / boardRect.height) * 100,
        cx: ((rect.left + rect.width / 2 - boardRect.left) / boardRect.width) * 100,
        cy: ((rect.top + rect.height / 2 - boardRect.top) / boardRect.height) * 100,
      };
    }
    setMetrics(next);
  }, [layout]);

  useLayoutEffect(() => {
    if (narrow) return;
    measure();
  }, [measure, modePositions, narrow]);

  useEffect(() => {
    if (narrow) return;
    const board = boardRef.current;
    if (!board || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(board);
    return () => observer.disconnect();
  }, [measure, narrow]);

  function selectMode(next: BoardMode) {
    setMode(next);
    setSelected(null);
    dragRef.current = null;
    setDragging(null);
  }

  function handleTabKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, current: BoardMode) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const index = MODES.indexOf(current);
    const next: BoardMode =
      event.key === "Home"
        ? MODES[0]
        : event.key === "End"
          ? MODES[MODES.length - 1]
          : MODES[(index + (event.key === "ArrowRight" ? 1 : -1) + MODES.length) % MODES.length];
    selectMode(next);
    window.requestAnimationFrame(() => tabRefs.current[next]?.focus());
  }

  function resetPositions() {
    setPositions((prev) => ({ ...prev, [mode]: toPositions(layout) }));
    setSelected(null);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>, id: string) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const board = boardRef.current;
    const card = cardRefs.current[id];
    if (!board || !card) return;
    const boardRect = board.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    if (boardRect.width === 0 || boardRect.height === 0) return;

    const current = modePositions[id] ?? { x: 0, y: 0 };
    event.stopPropagation();
    event.preventDefault();
    setSelected(id);
    try {
      card.focus({ preventScroll: true });
    } catch {
      /* foco opcional em ambientes sem preventScroll */
    }
    dragRef.current = {
      id,
      mode,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: current.x,
      originY: current.y,
      boardRect,
      cardRect,
    };
    setDragging(id);
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      /* captura indisponível (ex.: jsdom) */
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const boardWidth = drag.boardRect.width || 1;
    const boardHeight = drag.boardRect.height || 1;
    const cardWidth = (drag.cardRect.width / boardWidth) * 100;
    const cardHeight = (drag.cardRect.height / boardHeight) * 100;
    const dx = ((event.clientX - drag.startX) / boardWidth) * 100;
    const dy = ((event.clientY - drag.startY) / boardHeight) * 100;
    const next = {
      x: clamp(drag.originX + dx, 0.5, Math.max(0.5, 100 - cardWidth - 0.5)),
      y: clamp(drag.originY + dy, 0.5, Math.max(0.5, 100 - cardHeight - 0.5)),
    };
    setPositions((prev) => ({
      ...prev,
      [drag.mode]: { ...prev[drag.mode], [drag.id]: next },
    }));
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;
    setDragging(null);
    try {
      event.currentTarget.releasePointerCapture?.(drag.pointerId);
    } catch {
      /* captura indisponível */
    }
  }

  function handleCardKeyDown(event: ReactKeyboardEvent<HTMLDivElement>, id: string) {
    const step = event.shiftKey ? 5 : 1.5;
    let dx = 0;
    let dy = 0;
    if (event.key === "ArrowLeft") dx = -step;
    else if (event.key === "ArrowRight") dx = step;
    else if (event.key === "ArrowUp") dy = -step;
    else if (event.key === "ArrowDown") dy = step;
    else return;

    event.preventDefault();
    setSelected(id);
    const board = boardRef.current;
    const card = cardRefs.current[id];
    let cardWidth = 25;
    let cardHeight = 20;
    if (board && card) {
      const boardRect = board.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      if (boardRect.width > 0 && boardRect.height > 0) {
        cardWidth = (cardRect.width / boardRect.width) * 100;
        cardHeight = (cardRect.height / boardRect.height) * 100;
      }
    }
    const current = modePositions[id] ?? { x: 0, y: 0 };
    const next = {
      x: clamp(current.x + dx, 0.5, Math.max(0.5, 100 - cardWidth - 0.5)),
      y: clamp(current.y + dy, 0.5, Math.max(0.5, 100 - cardHeight - 0.5)),
    };
    setPositions((prev) => ({ ...prev, [mode]: { ...prev[mode], [id]: next } }));
  }

  const paths = narrow
    ? []
    : connectors.flatMap((connector, index) => {
          const from = metrics[connector.from];
          const to = metrics[connector.to];
          if (!from || !to) return [];
          const start = anchorPoint(from, connector.fromSide);
          const end = anchorPoint(to, connector.toSide);
          return [
            {
              key: `${connector.from}-${connector.to}-${index}`,
              d: connectorPath(start, end, connector.fromSide, connector.toSide),
              start,
            },
          ];
        });

  return (
    <section className="border-b border-border">
      <Container className="py-12 sm:py-16">
        <Reveal>
          <SectionHeading eyebrow={c.eyebrow} title={c.title} description={c.description} />
        </Reveal>

        <Reveal delay={110} className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div
                role="tablist"
                aria-label={c.tabsAria}
                className="flex w-fit max-w-full flex-wrap border border-border bg-card p-1"
              >
                {MODES.map((item) => {
                  const active = item === mode;
                  const Icon = MODE_ICONS[item];
                  return (
                    <button
                      key={item}
                      ref={(element) => {
                        tabRefs.current[item] = element;
                      }}
                      type="button"
                      role="tab"
                      id={`showcase-tab-${item}`}
                      aria-selected={active}
                      aria-controls="showcase-board-panel"
                      tabIndex={active ? 0 : -1}
                      onClick={() => selectMode(item)}
                      onKeyDown={(event) => handleTabKeyDown(event, item)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] transition-colors",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden />
                      {c.modes[item].label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11.5px] text-muted-foreground">{activeContent.description}</p>
            </div>

            {narrow ? null : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 border border-border bg-card px-2 py-1 text-[9.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <MousePointer2 className="h-3 w-3 text-primary" aria-hidden />
                  {c.hint}
                </span>
                <button
                  type="button"
                  onClick={resetPositions}
                  className="landing-cta inline-flex h-7 items-center gap-1.5 border border-border bg-background px-2 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden />
                  {c.reset}
                </button>
              </div>
            )}
          </div>

          <div className="mt-3 overflow-hidden border border-border bg-[hsl(var(--sidebar))] shadow-panel">
            <div className="flex h-8 items-center gap-2 border-b border-border bg-[hsl(var(--sidebar))] px-3">
              <AppMark className="h-3 w-3 shrink-0" />
              <span className="text-[9.5px] font-semibold tracking-tight">EliasNote</span>
              <span className="truncate text-[8.5px] text-muted-foreground">/ {activeContent.label}</span>
              <span className="ml-auto flex items-center gap-1.5 text-[8.5px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                <span className="hidden sm:inline">100%</span>
              </span>
            </div>

            <div
              ref={boardRef}
              id="showcase-board-panel"
              role="tabpanel"
              aria-label={c.boardAria}
              onPointerDown={(event) => {
                if (event.target === event.currentTarget) setSelected(null);
              }}
              className={cn(
                "landing-canvas relative overflow-hidden",
                narrow ? "p-3" : "h-[440px] sm:h-[500px] lg:h-[540px]",
              )}
            >
              {narrow ? (
                <div className="grid grid-cols-1 items-start gap-2.5 min-[440px]:grid-cols-2">
                  {layout.map((item) => (
                    <div key={item.id} className="min-w-0">
                      <BoardCardBody id={item.id} c={c} />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <span
                    className="pointer-events-none absolute left-3 top-3 z-0 flex items-center gap-1.5 border border-border bg-card/80 px-1.5 py-1 text-[8.5px] font-medium text-muted-foreground backdrop-blur-sm"
                    aria-hidden
                  >
                    <ImageIcon className="h-2.5 w-2.5 text-primary" />
                    {c.modes[mode].label}
                  </span>

                  <svg
                    className="pointer-events-none absolute inset-0 z-0 h-full w-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <marker
                        id={arrowId}
                        markerWidth="6"
                        markerHeight="6"
                        refX="5"
                        refY="3"
                        orient="auto-start-reverse"
                        markerUnits="strokeWidth"
                      >
                        <path d="M0 0 L6 3 L0 6 Z" fill="hsl(var(--primary))" />
                      </marker>
                    </defs>
                    {paths.map((path) => (
                      <path
                        key={path.key}
                        d={path.d}
                        fill="none"
                        stroke="hsl(var(--primary) / 0.55)"
                        strokeWidth="1.4"
                        strokeDasharray="5 4"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        markerEnd={`url(#${arrowId})`}
                      />
                    ))}
                  </svg>

                  {paths.map((path) => (
                    <span
                      key={`${path.key}-dot`}
                      aria-hidden
                      className="pointer-events-none absolute z-20 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
                      style={{ left: `${path.start.x}%`, top: `${path.start.y}%` }}
                    />
                  ))}

                  {layout.map((item) => {
                    const position = modePositions[item.id] ?? { x: item.x, y: item.y };
                    const active = selected === item.id;
                    const isDragging = dragging === item.id;
                    return (
                      <div
                        key={item.id}
                        ref={(element) => {
                          cardRefs.current[item.id] = element;
                        }}
                        role="group"
                        tabIndex={0}
                        aria-label={cardLabel(item.id, c)}
                        aria-describedby={hintId}
                        data-card={item.id}
                        data-selected={active ? "true" : undefined}
                        data-dragging={isDragging ? "true" : undefined}
                        onPointerDown={(event) => handlePointerDown(event, item.id)}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerEnd}
                        onPointerCancel={handlePointerEnd}
                        onFocus={() => setSelected(item.id)}
                        onKeyDown={(event) => handleCardKeyDown(event, item.id)}
                        className={cn(
                          "landing-board-card absolute touch-none select-none outline-none",
                          isDragging ? "cursor-grabbing" : "cursor-grab",
                          active ? "z-30" : "z-10",
                        )}
                        style={{ left: `${position.x}%`, top: `${position.y}%`, width: `${item.w}%` }}
                      >
                        <BoardCardBody id={item.id} c={c} />
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>

          {narrow ? null : (
            <p id={hintId} className="mt-2.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Keyboard className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {c.keyboardHint}
            </p>
          )}
        </Reveal>
      </Container>
    </section>
  );
}
