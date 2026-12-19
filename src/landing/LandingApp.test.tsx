import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LandingApp } from "./LandingApp";
import { LocaleProvider } from "./i18n/LocaleContext";
import { LOCALE_STORAGE_KEY } from "./i18n/locale";
import { SITE_CONTENT } from "./i18n";
import { FEATURE_META } from "./data";
import { RELEASES } from "./releases";

function metaContent(attribute: "name" | "property", key: string): string | null {
  return document.head.querySelector(`meta[${attribute}="${key}"]`)?.getAttribute("content") ?? null;
}

/** Abre o menu de idioma pelo header e escolhe uma opção pelo nome acessível. */
async function chooseLanguage(name: RegExp) {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /idioma|language/i }));
  await user.click(await screen.findByRole("menuitem", { name }));
}

/** jsdom deste projeto não expõe localStorage; o site usa a API de verdade. */
function installLocalStorage() {
  const store = new Map<string, string>();
  const mock = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  } as Storage;
  Object.defineProperty(window, "localStorage", { configurable: true, value: mock });
}

installLocalStorage();

function renderSite() {
  return render(
    <LocaleProvider>
      <LandingApp />
    </LocaleProvider>,
  );
}

function openTab(name: string) {
  fireEvent.click(screen.getAllByRole("link", { name })[0]);
}

/** Abre Documentação pelo dropdown do menu superior. */
async function openDocsPage() {
  const user = userEvent.setup();
  await user.click(screen.getAllByRole("button", { name: "Documentação" })[0]);
  await user.click(await screen.findByRole("menuitem", { name: "Documentação" }));
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  localStorage.clear();
  document.documentElement.dataset.accent = "blue";
  // jsdom anuncia en-US; fixa o português para os testes de conteúdo.
  localStorage.setItem(LOCALE_STORAGE_KEY, "pt");
});

describe("landing page do EliasNote", () => {
  it("abre na aba principal e navega por todas as abas", () => {
    renderSite();

    expect(screen.getByRole("heading", { level: 1, name: /canvas infinito/i })).toBeInTheDocument();

    const webLink = screen.getByRole("link", { name: SITE_CONTENT.pt.home.hero.webCta });
    expect(webLink).toHaveAttribute("href", "https://app.eliasnote.nattohen.dev");

    openTab("Funcionalidades");
    expect(screen.getByRole("heading", { level: 1, name: /tudo que o eliasnote faz/i })).toBeInTheDocument();
    expect(screen.getByText(`${FEATURE_META.length} recursos nesta categoria`)).toBeInTheDocument();

    openTab("Downloads");
    expect(screen.getByRole("heading", { level: 1, name: /baixe uma vez/i })).toBeInTheDocument();
    expect(screen.getAllByText(/instaladores/i).length).toBeGreaterThan(0);

    openTab("Sobre");
    expect(screen.getByRole("heading", { level: 1, name: /uma ferramenta de pensamento/i })).toBeInTheDocument();

    openTab("Contato");
    expect(screen.getByRole("heading", { level: 1, name: /fale direto com o projeto/i })).toBeInTheDocument();
  });

  it("abre atualizações como subitem de documentação pelo selo beta", () => {
    renderSite();

    const badge = screen.getAllByRole("link", { name: /Beta · v/ })[0];
    fireEvent.click(badge);

    expect(window.location.hash).toBe("#documentacao/atualizacoes");
    expect(
      screen.getByRole("heading", { level: 1, name: "Tudo o que mudou, versão por versão." }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Atualizações" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Landing redesenhada: hero centralizado e vitrines alternadas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Notas em modal e inspector mais limpo" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Modo apresentação" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Desenho nativo e notas com live preview" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cor no texto das notas e ajustes no desenho" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Atualização automática, painéis e ortografia" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Painel de fundo independente" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Painel com contenção total e cabeçalho com blur" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pacotes Linux republicados" })).toBeInTheDocument();
    expect(screen.getByText("v0.9.3")).toBeInTheDocument();
    expect(screen.getByText("v0.9.2")).toBeInTheDocument();
    expect(screen.getByText("v0.9.1")).toBeInTheDocument();
    expect(screen.getByText("v0.9.0")).toBeInTheDocument();
    expect(screen.getByText("v0.8.0")).toBeInTheDocument();
    expect(screen.getByText("v0.7.0")).toBeInTheDocument();
    expect(screen.getByText("v0.6.0")).toBeInTheDocument();
    expect(screen.getByText("v0.5.0")).toBeInTheDocument();
    expect(screen.getByText("v0.2.0")).toBeInTheDocument();
    expect(screen.getAllByText("Abrir release")).toHaveLength(RELEASES.length);
  });

  it("abre atualizações pelo submenu de documentação no topo", async () => {
    const user = userEvent.setup();
    renderSite();

    await user.click(screen.getAllByRole("button", { name: "Documentação" })[0]);
    await user.click(await screen.findByRole("menuitem", { name: "Atualizações" }));

    expect(window.location.hash).toBe("#documentacao/atualizacoes");
    expect(
      screen.getByRole("heading", { level: 1, name: "Tudo o que mudou, versão por versão." }),
    ).toBeInTheDocument();
  });

  it("troca a cena do quadro interativo, move cartões pelo teclado e restaura as posições", async () => {
    const user = userEvent.setup();
    const showcase = SITE_CONTENT.pt.home.showcase;
    renderSite();

    const board = screen.getByRole("tabpanel", { name: showcase.boardAria });
    expect(within(board).getByText(showcase.moodboard.noteTitle)).toBeInTheDocument();
    expect(within(board).getByText(showcase.moodboard.artTitles.horizon)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: showcase.modes.story.label }));
    expect(within(board).getByText(showcase.story.scenes[0].title)).toBeInTheDocument();
    expect(within(board).queryByText(showcase.moodboard.noteTitle)).not.toBeInTheDocument();

    const card = within(board).getByRole("group", { name: showcase.story.loopTitle });
    card.focus();
    fireEvent.keyDown(card, { key: "ArrowRight" });
    expect(card.style.left).toBe("5.5%");
    fireEvent.keyDown(card, { key: "ArrowDown", shiftKey: true });
    expect(card.style.top).toBe("15%");

    await user.click(screen.getByRole("button", { name: showcase.reset }));
    expect(card.style.left).toBe("4%");
    expect(card.style.top).toBe("10%");

    await user.click(screen.getByRole("tab", { name: showcase.modes.notes.label }));
    expect(within(board).getByText(showcase.notes.summaryTitle)).toBeInTheDocument();
    expect(within(board).getByText(showcase.notes.taskTitle)).toBeInTheDocument();
  });

  it("funde pilares, caixa de ferramentas e Obsidian no bento da home", () => {
    renderSite();
    const { pillars, toolkit, obsidian } = SITE_CONTENT.pt.home;

    const heading = screen.getByRole("heading", { level: 2, name: pillars.title });
    const section = heading.closest("section");
    expect(section).not.toBeNull();
    expect(within(section!).getByRole("heading", { name: toolkit.title })).toBeInTheDocument();
    expect(within(section!).getByText(toolkit.items[0])).toBeInTheDocument();
    expect(within(section!).getByRole("heading", { name: obsidian.title })).toBeInTheDocument();
    pillars.items.forEach((pillar) => {
      expect(within(section!).getByRole("heading", { name: pillar.title })).toBeInTheDocument();
    });
    // Os blocos antigos não existem mais como seções autônomas.
    expect(screen.queryAllByRole("heading", { name: pillars.title })).toHaveLength(1);
    expect(screen.queryAllByRole("heading", { name: obsidian.title })).toHaveLength(1);
  });

  it("alterna as cenas das vitrines de desenho, organização e modelos", async () => {
    const user = userEvent.setup();
    const { drawing, organize, data } = SITE_CONTENT.pt.home.showcases;
    renderSite();

    const drawingPanel = screen.getByRole("tabpanel", { name: drawing.boardAria });
    expect(within(drawingPanel).getByText(drawing.excalidraw.nodes[1].title)).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: drawing.tabs.native.label }));
    expect(within(drawingPanel).getByText(drawing.native.tags[0])).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: drawing.tabs.merge.label }));
    expect(within(drawingPanel).getByText(drawing.merge.title)).toBeInTheDocument();

    const organizePanel = screen.getByRole("tabpanel", { name: organize.boardAria });
    expect(within(organizePanel).getByText(organize.search.results[0].meta)).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: organize.tabs.tasks.label }));
    expect(within(organizePanel).getByText(organize.tasks.title)).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: organize.tabs.present.label }));
    expect(within(organizePanel).getByText(organize.present.slideTitle)).toBeInTheDocument();

    const dataPanel = screen.getByRole("tabpanel", { name: data.boardAria });
    expect(within(dataPanel).getByText(data.models.items[0])).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: data.tabs.import.label }));
    expect(within(dataPanel).getByText(data.obsidian.title)).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: data.tabs.backup.label }));
    expect(within(dataPanel).getByText(data.backup.exportTitle)).toBeInTheDocument();
  });

  it("troca a cor de destaque pelo dropdown do topo", async () => {
    const user = userEvent.setup();
    renderSite();

    await user.click(screen.getByRole("button", { name: "Cor de destaque" }));
    await user.click(await screen.findByRole("menuitem", { name: "Cor Esmeralda" }));

    expect(document.documentElement.dataset.accent).toBe("emerald");
    expect(localStorage.getItem("eliasnote-landing-accent")).toBe("emerald");
  });

  it("mostra a prévia da funcionalidade ao focar e ao passar o mouse", async () => {
    renderSite();
    openTab("Funcionalidades");

    const heading = screen.getByRole("heading", { name: "Canvas infinito" });
    const card = heading.closest("article");
    expect(card).not.toBeNull();

    fireEvent.focus(card!);
    expect(await screen.findByText("Prévia da interface")).toBeInTheDocument();

    fireEvent.blur(card!);
    await waitFor(() => expect(screen.queryByText("Prévia da interface")).not.toBeInTheDocument());

    fireEvent.mouseEnter(card!);
    expect(await screen.findByText("Prévia da interface")).toBeInTheDocument();

    fireEvent.mouseLeave(card!);
    await waitFor(() => expect(screen.queryByText("Prévia da interface")).not.toBeInTheDocument());
  });

  it("publica a documentação como páginas do site", async () => {
    renderSite();

    await openDocsPage();
    expect(screen.getByRole("heading", { level: 1, name: /documentação inteira/i })).toBeInTheDocument();
    expect(screen.getByText("10 de 10 páginas")).toBeInTheDocument();

    const card = screen.getByText("docs/ARCHITECTURE.md").closest("button");
    expect(card).not.toBeNull();
    fireEvent.click(card!);

    expect(screen.getByRole("heading", { level: 1, name: "Arquitetura" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Modelo de domínio" })).toBeInTheDocument();
    expect(window.location.hash).toBe("#documentacao/arquitetura");
    expect(document.title).toBe("Arquitetura · Documentação · EliasNote");
    expect(metaContent("name", "description")).toBe(SITE_CONTENT.pt.docs.pages.arquitetura.summary);
  });

  it("abre uma página da documentação direto pela URL", () => {
    window.history.replaceState(null, "", "#documentacao/atalhos");
    renderSite();

    expect(screen.getByRole("heading", { level: 1, name: "Atalhos" })).toBeInTheDocument();
    expect(screen.getByText("Busca global")).toBeInTheDocument();
  });

  it("abre a nova página de primeiros passos pela URL", () => {
    window.history.replaceState(null, "", "#documentacao/primeiros-passos");
    renderSite();
    expect(screen.getByRole("heading", { level: 1, name: "Primeiros passos" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Antes de instalar" })).toBeInTheDocument();
  });

  it("abre o tutorial de backup e nuvem pela URL", () => {
    window.history.replaceState(null, "", "#documentacao/nuvem");
    renderSite();
    expect(screen.getByRole("heading", { level: 1, name: "Backup e nuvem externa" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Repositório Git (versionado)" })).toBeInTheDocument();
  });

  it("valida os campos e gera uma issue pré-preenchida no GitHub", () => {
    renderSite();
    openTab("Contato");

    fireEvent.click(screen.getByRole("button", { name: /abrir issue no github/i }));
    expect(screen.getAllByRole("alert")).toHaveLength(4);

    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Ana Souza" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "ana@exemplo.com" } });
    fireEvent.change(screen.getByLabelText("Assunto"), { target: { value: "Testar a landing" } });
    fireEvent.change(screen.getByLabelText("Mensagem"), {
      target: { value: "Gostaria de testar o formulário da landing page do EliasNote." },
    });

    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    fireEvent.click(screen.getByRole("button", { name: /abrir issue no github/i }));

    expect(openSpy).toHaveBeenCalledTimes(1);
    const url = String(openSpy.mock.calls[0][0]);
    expect(url).toContain("https://github.com/HenriqueNaTTo/EliasNote/issues/new?");
    expect(decodeURIComponent(url)).toContain("[Sugestão de recurso] Testar a landing");
    expect(screen.getByRole("status")).toHaveTextContent(/rascunho de issue gerado/i);
  });

  it("deixa o estado beta visível em todo o site", () => {
    renderSite();

    expect(screen.getByText(SITE_CONTENT.pt.beta.message)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: SITE_CONTENT.pt.beta.link })).toBeInTheDocument();
    // Selo no header e no rodapé, ao lado da versão.
    expect(screen.getAllByText(new RegExp(`${SITE_CONTENT.pt.beta.badge} · v`)).length).toBeGreaterThanOrEqual(2);

    openTab("Downloads");
    expect(screen.getByRole("heading", { name: SITE_CONTENT.pt.beta.downloads.title })).toBeInTheDocument();
    expect(screen.getByText(SITE_CONTENT.pt.beta.downloads.items[0])).toBeInTheDocument();
  });

  it("troca o idioma do site e mantém a escolha", async () => {
    renderSite();

    await chooseLanguage(/english/i);

    expect(screen.getByRole("heading", { level: 1, name: /infinite canvas/i })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
    expect(localStorage.getItem("eliasnote-landing-locale")).toBe("en");
    expect(metaContent("name", "description")).toBe(SITE_CONTENT.en.meta.description);
    expect(metaContent("property", "og:locale")).toBe("en_US");

    await chooseLanguage(/中文/);

    expect(document.documentElement.lang).toBe("zh-CN");
    expect(metaContent("name", "description")).toBe(SITE_CONTENT.zh.meta.description);
  });
});
