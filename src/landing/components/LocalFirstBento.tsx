import { ArrowRight, ArrowUpRight, FolderTree, HardDrive, ShieldCheck, WifiOff } from "lucide-react";
import { Reveal } from "@/landing/components/animate";
import { HorizonArt, OrbitArt, PosterArt } from "@/landing/components/ArtTiles";
import { CheckItem, Container, SectionHeading } from "@/landing/components/ui";
import { buttonVariants } from "@/components/ui/button";
import { useContent } from "@/landing/i18n/LocaleContext";
import { docHref } from "@/landing/site";
import { cn } from "@/lib/utils";

const PILLAR_ICONS = [HardDrive, WifiOff, ShieldCheck];

/** Miniatura decorativa da faixa do card de ferramentas. */
function ToolkitStrip() {
  return (
    <div className="landing-canvas relative mt-5 h-32 overflow-hidden border border-border sm:h-36" aria-hidden>
      <div className="node-color-amber node-surface absolute left-[4%] top-[8%] w-[26%] border p-1.5 shadow-node">
        <span className="block h-1.5 w-3/5 bg-current opacity-50" />
        <span className="mt-1.5 block h-1 w-full bg-current opacity-20" />
        <span className="mt-1 block h-1 w-4/5 bg-current opacity-20" />
        <span className="mt-1 block h-1 w-2/3 bg-current opacity-20" />
      </div>
      <div className="node-color-none node-surface absolute left-[34%] top-[6%] w-[20%] overflow-hidden border shadow-node">
        <div className="aspect-[3/2]">
          <PosterArt />
        </div>
      </div>
      <div className="node-color-none node-surface absolute right-[24%] top-[10%] w-[13%] overflow-hidden border shadow-node">
        <div className="aspect-square">
          <OrbitArt />
        </div>
      </div>
      <div className="node-color-mint node-surface absolute bottom-[8%] right-[4%] w-[24%] border p-1.5 shadow-node">
        {[0, 1, 2].map((index) => (
          <div key={index} className="mt-1 flex items-center gap-1 first:mt-0">
            <span
              className={cn(
                "h-1.5 w-1.5 shrink-0 border",
                index < 2 ? "border-transparent bg-[var(--node-accent)]" : "border-current opacity-50",
              )}
            />
            <span className={cn("h-1 flex-1 bg-current", index < 2 ? "opacity-20" : "opacity-40")} />
          </div>
        ))}
      </div>
      <div className="node-color-none node-surface absolute bottom-[8%] left-[10%] w-[26%] overflow-hidden border shadow-node">
        <div className="aspect-[4/1]">
          <HorizonArt />
        </div>
      </div>
    </div>
  );
}

/**
 * Bento local-first: funde os antigos blocos de pilares, caixa de ferramentas e
 * Obsidian em uma única grade, reaproveitando os textos existentes do idioma.
 */
export function LocalFirstBento() {
  const c = useContent().home;

  return (
    <section className="border-b border-border">
      <Container className="py-12 sm:py-16">
        <Reveal>
          <SectionHeading
            eyebrow={c.pillars.eyebrow}
            title={c.pillars.title}
            description={c.pillars.description}
          />
        </Reveal>

        <div className="mt-7 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {/* Caixa de ferramentas */}
          <Reveal className="h-full md:col-span-2 lg:row-span-2">
            <article className="landing-lift flex h-full flex-col border border-border bg-card p-5 sm:p-6">
              <h3 className="text-balance text-[18px] font-semibold leading-tight tracking-tight sm:text-[20px]">
                {c.toolkit.title}
              </h3>
              <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
                {c.toolkit.description}
              </p>
              <ToolkitStrip />
              <ul className="mt-5 grid gap-2 sm:grid-cols-2 sm:gap-x-5">
                {c.toolkit.items.map((item) => (
                  <CheckItem key={item}>{item}</CheckItem>
                ))}
              </ul>
              <a
                href="#funcionalidades"
                className={cn(buttonVariants({ variant: "outline" }), "landing-cta group mt-6 h-9 w-fit text-[12.5px]")}
              >
                {c.toolkit.cta}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </a>
            </article>
          </Reveal>

          {/* Pilares local-first */}
          {c.pillars.items.map((pillar, index) => {
            const Icon = PILLAR_ICONS[index] ?? HardDrive;
            return (
              <Reveal key={pillar.title} delay={index * 90} className="h-full lg:col-start-3">
                <article className="landing-lift group flex h-full flex-col border border-border bg-card p-5 transition-colors hover:border-primary/40">
                  <span className="grid h-9 w-9 place-items-center border border-primary/20 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-4 text-[13.5px] font-semibold tracking-tight">{pillar.title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{pillar.description}</p>
                  <p className="mt-4 border-t border-border pt-2 text-[10.5px] uppercase tracking-wide text-muted-foreground/80">
                    {pillar.proof}
                  </p>
                </article>
              </Reveal>
            );
          })}

          {/* Integração com o Obsidian */}
          <Reveal delay={140} className="h-full md:col-span-2 lg:col-span-3">
            <article className="landing-lift flex h-full flex-col gap-5 border border-border bg-card p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-10">
              <div className="max-w-md">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center border border-primary/20 bg-primary/10 text-primary">
                    <FolderTree className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {c.obsidian.eyebrow}
                    </p>
                    <h3 className="text-[14px] font-semibold tracking-tight">{c.obsidian.title}</h3>
                  </div>
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">{c.obsidian.description}</p>
                <a
                  href={docHref("obsidian")}
                  className="group mt-3 inline-flex items-center gap-1 text-[11.5px] font-medium text-primary hover:underline"
                >
                  {c.obsidian.link}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
              <ul className="grid flex-1 gap-2 sm:grid-cols-2 sm:gap-x-6">
                {c.obsidian.items.map((item) => (
                  <CheckItem key={item}>{item}</CheckItem>
                ))}
              </ul>
            </article>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}