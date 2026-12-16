import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Reveal, useReducedMotion } from "@/landing/components/animate";
import { HorizonArt, LevelMapArt, OrbitArt, PixelHeroArt, PosterArt } from "@/landing/components/ArtTiles";
import { Container, SectionHeading } from "@/landing/components/ui";
import { useContent } from "@/landing/i18n/LocaleContext";
import { cn } from "@/lib/utils";

/** Linha decorativa que simula texto em miniatura dentro das prévias. */
function MiniLine({ className }: { className?: string }) {
  return <span className={cn("block h-1 w-full bg-current opacity-20", className)} aria-hidden />;
}

function GddPreview() {
  return (
    <>
      <div className="node-color-amber node-surface absolute left-[6%] top-[9%] w-[44%] border p-1.5 shadow-node">
        <span className="block h-1.5 w-3/5 bg-current opacity-50" aria-hidden />
        <MiniLine className="mt-1.5" />
        <MiniLine className="mt-1 w-4/5" />
        <MiniLine className="mt-1 w-2/3" />
      </div>
      <div className="node-color-none node-surface absolute right-[8%] top-[7%] w-[27%] overflow-hidden border shadow-node">
        <div className="aspect-square">
          <PixelHeroArt />
        </div>
      </div>
      <div className="node-color-mint node-surface absolute bottom-[9%] left-[9%] w-[38%] border p-1.5 shadow-node">
        {[0, 1, 2].map((index) => (
          <div key={index} className="mt-1 flex items-center gap-1 first:mt-0">
            <span
              className={cn(
                "h-1.5 w-1.5 shrink-0 border",
                index < 2 ? "border-transparent bg-[var(--node-accent)]" : "border-current opacity-50",
              )}
              aria-hidden
            />
            <span className={cn("h-1 flex-1 bg-current", index < 2 ? "opacity-20" : "opacity-40")} aria-hidden />
          </div>
        ))}
      </div>
      <div className="node-color-sky node-surface absolute bottom-[10%] right-[7%] flex w-[32%] items-center gap-1.5 border px-1.5 py-1 shadow-node">
        <span className="h-2 w-2 shrink-0 border border-current opacity-60" aria-hidden />
        <span className="h-1 flex-1 bg-current opacity-30" aria-hidden />
        <span className="h-1 w-4 bg-current opacity-50" aria-hidden />
      </div>
    </>
  );
}

function NarrativePreview() {
  const scenes = [
    { left: "6%", top: "8%", w: "33%" },
    { left: "36%", top: "36%", w: "31%" },
    { left: "65%", top: "62%", w: "29%" },
  ];
  return (
    <>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 280 168"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M92 48 C 118 48, 112 86, 138 86"
          fill="none"
          stroke="hsl(var(--primary) / 0.5)"
          strokeWidth="1.2"
          strokeDasharray="4 3"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M174 104 C 198 104, 196 124, 220 124"
          fill="none"
          stroke="hsl(var(--primary) / 0.5)"
          strokeWidth="1.2"
          strokeDasharray="4 3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {scenes.map((scene, index) => (
        <div
          key={scene.top}
          className="node-color-none node-surface absolute border p-1.5 shadow-node"
          style={{ left: scene.left, top: scene.top, width: scene.w }}
        >
          <div className="flex items-center gap-1">
            <span className="grid h-3 w-3 shrink-0 place-items-center border border-primary/25 bg-primary/10 font-mono text-[6px] font-semibold leading-none text-primary">
              {index + 1}
            </span>
            <span className="h-1 flex-1 bg-current opacity-40" aria-hidden />
          </div>
          <MiniLine className="mt-1.5" />
          <MiniLine className="mt-1 w-3/4" />
        </div>
      ))}
      <div className="node-color-lilac node-surface absolute right-[7%] top-[10%] flex w-[24%] items-start gap-1 border p-1.5 shadow-node">
        <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-[var(--node-accent)]" aria-hidden />
        <span className="min-w-0 flex-1 space-y-1">
          <MiniLine className="w-full opacity-40" />
          <MiniLine className="w-2/3" />
        </span>
      </div>
    </>
  );
}

function LevelPreview() {
  return (
    <>
      <div className="absolute inset-x-3 bottom-3 top-3 overflow-hidden border border-border shadow-node">
        <LevelMapArt />
      </div>
      <div className="node-color-amber node-surface absolute bottom-[12%] right-[7%] w-[34%] border p-1.5 shadow-node">
        <span className="block h-1.5 w-1/2 bg-current opacity-50" aria-hidden />
        <MiniLine className="mt-1.5" />
        <MiniLine className="mt-1 w-3/4" />
      </div>
    </>
  );
}

const STAT_ROWS = [
  { dot: "bg-sky-500", bar: "w-4/5", value: "84" },
  { dot: "bg-emerald-500", bar: "w-3/5", value: "62" },
  { dot: "bg-amber-500", bar: "w-2/5", value: "41" },
  { dot: "bg-rose-500", bar: "w-1/4", value: "27" },
];

function SystemsPreview() {
  return (
    <div className="node-color-none node-surface flex h-full flex-col border p-2 shadow-node">
      <div className="flex items-center justify-between gap-2">
        <span className="h-1.5 w-14 bg-current opacity-40" aria-hidden />
        <span className="font-mono text-[7px] font-medium text-primary">+12%</span>
      </div>
      <div className="mt-2 space-y-1.5">
        {STAT_ROWS.map((row) => (
          <div key={row.value} className="flex items-center gap-1.5">
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", row.dot)} aria-hidden />
            <span className="h-1.5 flex-1 bg-muted" aria-hidden>
              <span className={cn("block h-full", row.dot, row.bar)} />
            </span>
            <span className="w-5 shrink-0 text-right font-mono text-[7px] text-muted-foreground">{row.value}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto border-t border-border pt-1.5">
        <svg viewBox="0 0 100 22" className="h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 20 C 20 18, 30 16, 45 12 S 70 8, 100 2"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M0 20 C 20 18, 30 16, 45 12 S 70 8, 100 2 L 100 22 L 0 22 Z"
            fill="hsl(var(--primary) / 0.12)"
          />
        </svg>
      </div>
    </div>
  );
}

function ArtPreview() {
  return (
    <>
      <div className="absolute left-[6%] top-[10%] w-[36%] overflow-hidden border border-border shadow-node">
        <div className="aspect-[4/3]">
          <PosterArt />
        </div>
      </div>
      <div className="absolute right-[8%] top-[6%] w-[34%] overflow-hidden border border-border shadow-node">
        <div className="aspect-[4/3]">
          <HorizonArt />
        </div>
      </div>
      <div className="node-color-none node-surface absolute bottom-[8%] left-[34%] w-[36%] border p-1.5 shadow-node">
        <div className="flex gap-1">
          <span className="h-4 flex-1 bg-[#FFBF00]" aria-hidden />
          <span className="h-4 flex-1 bg-[#D42511]" aria-hidden />
          <span className="h-4 flex-1 bg-[#257EF4]" aria-hidden />
        </div>
        <MiniLine className="mt-1.5 w-2/3" />
      </div>
      <div className="absolute bottom-[9%] right-[7%] hidden w-[19%] overflow-hidden border border-border shadow-node min-[380px]:block">
        <div className="aspect-square">
          <OrbitArt />
        </div>
      </div>
    </>
  );
}

const KANBAN_COLUMNS = [
  { dot: "bg-sky-500", cards: 2 },
  { dot: "bg-amber-500", cards: 2 },
  { dot: "bg-emerald-500", cards: 1 },
];

function ProductionPreview() {
  return (
    <div className="grid h-full grid-cols-3 gap-1.5 p-3">
      {KANBAN_COLUMNS.map((column, columnIndex) => (
        <div key={column.dot} className="node-color-none node-surface flex flex-col gap-1.5 border p-1.5 shadow-node">
          <div className="flex items-center gap-1">
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", column.dot)} aria-hidden />
            <span className="h-1 flex-1 bg-current opacity-40" aria-hidden />
          </div>
          {Array.from({ length: column.cards }).map((_, index) => {
            const done = columnIndex === 0 && index === 0;
            return (
              <div key={index} className="border border-border bg-background/70 p-1">
                <MiniLine className="opacity-30" />
                <div className="mt-1 flex items-center gap-1">
                  <span
                    className={cn(
                      "grid h-2 w-2 shrink-0 place-items-center border text-[5px] leading-none",
                      done ? "border-transparent bg-primary text-primary-foreground" : "border-current opacity-40",
                    )}
                    aria-hidden
                  >
                    {done ? "✓" : ""}
                  </span>
                  <MiniLine className="w-1/2" />
                </div>
              </div>
            );
          })}
          {columnIndex === 0 ? (
            <div className="mt-auto h-1 w-full bg-black/10">
              <div className="h-full w-2/3 bg-primary" />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function WorkflowPreview({ index }: { index: number }) {
  const variant = index % 6;
  return (
    <div className="landing-canvas relative h-full w-full" aria-hidden="true">
      <div className="landing-workflow-art absolute inset-0">
        {variant === 0 ? <GddPreview /> : null}
        {variant === 1 ? <NarrativePreview /> : null}
        {variant === 2 ? <LevelPreview /> : null}
        {variant === 3 ? <SystemsPreview /> : null}
        {variant === 4 ? <ArtPreview /> : null}
        {variant === 5 ? <ProductionPreview /> : null}
      </div>
    </div>
  );
}

export function WorkflowRail() {
  const c = useContent().home.workflows;
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    const hasOverflow = max > 4;
    setCanPrev(hasOverflow && track.scrollLeft > 4);
    setCanNext(hasOverflow && track.scrollLeft < max - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track || typeof track.scrollBy !== "function") return;
    const first = track.querySelector<HTMLElement>("[data-workflow-card]");
    const amount = first ? first.offsetWidth + 12 : Math.min(320, track.clientWidth * 0.85);
    track.scrollBy({ left: direction * amount, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <section className="border-b border-border bg-card/25">
      <Container className="py-12 sm:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <SectionHeading eyebrow={c.eyebrow} title={c.title} description={c.description} />
          </Reveal>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label={c.previous}
              disabled={!canPrev}
              onClick={() => scrollByCard(-1)}
              className="landing-cta inline-flex h-8 w-8 items-center justify-center border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-border disabled:hover:bg-background disabled:hover:text-muted-foreground"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={c.next}
              disabled={!canNext}
              onClick={() => scrollByCard(1)}
              className="landing-cta inline-flex h-8 w-8 items-center justify-center border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-border disabled:hover:bg-background disabled:hover:text-muted-foreground"
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>

        <Reveal delay={100} className="mt-6">
          <ul
            ref={trackRef}
            aria-label={c.scrollAria}
            className="landing-workflow-track flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
          >
            {c.items.map((item, index) => (
              <li
                key={item.title}
                data-workflow-card
                className="w-[272px] shrink-0 snap-start sm:w-[292px]"
              >
                <article className="landing-lift landing-workflow-card flex h-full flex-col overflow-hidden border border-border bg-card">
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-primary">
                        {item.tag}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground/60">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-[15px] font-semibold tracking-tight">{item.title}</h3>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">{item.description}</p>
                  </div>
                  <div className="relative mt-auto h-[168px] overflow-hidden border-t border-border">
                    <WorkflowPreview index={index} />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
