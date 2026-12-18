import { useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { AppMark } from "@/components/brand/AppMark";
import { Reveal } from "@/landing/components/animate";
import { Container, SectionHeading } from "@/landing/components/ui";
import { cn } from "@/lib/utils";

export interface ShowcaseShellTab<T extends string> {
  id: T;
  label: string;
  description: string;
  icon: LucideIcon;
}

interface ShowcaseShellProps<T extends string> {
  content: {
    eyebrow: string;
    title: string;
    description: string;
    tabsAria: string;
    boardAria: string;
  };
  tabs: ShowcaseShellTab<T>[];
  initialTab: T;
  panel: (tab: T) => ReactNode;
  tone?: "plain" | "muted";
  /** Inverte os lados: texto à direita, quadro à esquerda (telas grandes). */
  flip?: boolean;
}

/**
 * Vitrine em linha alternada: texto + seletor de cenas de um lado, moldura do
 * app do outro. Em telas grandes o seletor vira uma lista vertical com a
 * descrição da cena ativa; abaixo de lg mantém as abas horizontais de sempre.
 */
export function ShowcaseShell<T extends string>({
  content,
  tabs,
  initialTab,
  panel,
  tone = "plain",
  flip = false,
}: ShowcaseShellProps<T>) {
  const [active, setActive] = useState<T>(initialTab);
  const tabRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});
  const prefix = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const panelId = `${prefix}-panel`;
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  function selectTab(next: T) {
    setActive(next);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (index + (forward ? 1 : -1) + tabs.length) % tabs.length;
    const next = tabs[nextIndex];
    selectTab(next.id);
    window.requestAnimationFrame(() => tabRefs.current[next.id]?.focus());
  }

  return (
    <section className={cn("border-b border-border", tone === "muted" && "bg-card/25")}>
      <Container className="py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-12">
          <Reveal variant={flip ? "right" : "left"} className={cn(flip && "lg:order-2")}>
            <SectionHeading eyebrow={content.eyebrow} title={content.title} description={content.description} />

            <div
              role="tablist"
              aria-label={content.tabsAria}
              className="mt-6 flex w-fit max-w-full flex-wrap border border-border bg-card p-1 lg:w-full lg:flex-col lg:items-stretch lg:p-1.5"
            >
              {tabs.map((tab, index) => {
                const selected = tab.id === current.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    ref={(element) => {
                      tabRefs.current[tab.id] = element;
                    }}
                    type="button"
                    role="tab"
                    id={`${prefix}-tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={panelId}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectTab(tab.id)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-left text-[11.5px] transition-colors",
                      selected
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                      "lg:gap-2.5 lg:border lg:px-3 lg:py-2.5",
                      selected
                        ? "lg:border-primary/35"
                        : "lg:border-transparent lg:hover:border-border",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4" aria-hidden />
                    <span className="min-w-0">
                      <span className="block leading-tight lg:text-[12px] lg:font-medium">{tab.label}</span>
                      {selected ? (
                        <span className="mt-1 hidden text-[10.5px] font-normal leading-snug opacity-85 lg:block">
                          {tab.description}
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground lg:hidden">
              {current.description}
            </p>
          </Reveal>

          <Reveal variant={flip ? "left" : "right"} delay={110} className={cn(flip && "lg:order-1")}>
            <div className="overflow-hidden border border-border bg-[hsl(var(--sidebar))] shadow-panel">
              <div className="flex h-8 items-center gap-2 border-b border-border bg-[hsl(var(--sidebar))] px-3">
                <AppMark className="h-3 w-3 shrink-0" />
                <span className="text-[9.5px] font-semibold tracking-tight">EliasNote</span>
                <span className="truncate text-[8.5px] text-muted-foreground">/ {current.label}</span>
                <span className="ml-auto flex items-center gap-1.5 text-[8.5px] text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                  <span className="hidden sm:inline">100%</span>
                </span>
              </div>

              <div
                id={panelId}
                role="tabpanel"
                aria-label={content.boardAria}
                className="relative h-[440px] overflow-hidden sm:h-[470px] lg:h-[480px]"
              >
                <div key={current.id} className="landing-count h-full w-full">
                  {panel(current.id)}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}