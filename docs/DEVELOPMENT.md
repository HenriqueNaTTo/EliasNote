# Desenvolvimento

Guia para rodar, testar e evoluir o EliasNote. Para a visão de arquitetura, leia [ARCHITECTURE.md](ARCHITECTURE.md); para publicar, [RELEASE.md](RELEASE.md).

## Requisitos

| Ferramenta | Versão / observação |
| --- | --- |
| Node.js | 20+ (com npm) |
| Rust | 1.77.2+ (toolchain MSVC no Windows) |
| Tauri 2 | Dependências de sistema da plataforma |
| Windows | WebView2 + Microsoft C++ Build Tools |
| macOS | Xcode Command Line Tools |
| Linux | `libwebkit2gtk-4.1-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev`, `patchelf`, `libxdo-dev`, `libssl-dev` |
| SQLite | Embutido no binário (`rusqlite` com feature `bundled`) |

No Linux (Debian/Ubuntu), a lista usada pelo CI é:

```bash
sudo apt-get install -y --no-install-recommends \
  libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev \
  patchelf libxdo-dev libssl-dev
```

## Primeira execução

```bash
npm install
npm run dev        # frontend em http://localhost:1420, com IndexedDB
npm run tauri dev  # app desktop com SQLite
```

`npm run dev` e `npm run build` executam antes `scripts/copy-excalidraw-assets.mjs`, que copia fontes e dados do Excalidraw para `public/excalidraw-assets` para o app funcionar sem CDN.

### O que muda entre navegador e desktop

| Recurso | Navegador (`npm run dev` ou app web) | Desktop (`npm run tauri dev` / build) |
| --- | --- | --- |
| Armazenamento | IndexedDB `eliasnote` | SQLite em `app_data_dir` |
| Anexos | Blobs no IndexedDB | Arquivos em `attachments/` + metadados no SQLite |
| Seletor de pastas do Obsidian | `webkitdirectory` | Diálogo nativo + `vault_scan` no Rust |
| Abertura de links/arquivos | `window.open`/download | Plugins Tauri (`opener`, `dialog`) |
| Atualização automática | Abre o asset no navegador | Baixa com `curl` e abre o instalador |
| Atalhos do sistema (`Ctrl+W`, `Ctrl+Tab`) | Podem ser interceptados | Funcionam no app |

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Vite em `http://localhost:1420` (app + landing) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest em modo run |
| `npm run test:watch` | Vitest em watch |
| `npm run build` | Assets + typecheck + build do app, da landing e do setup |
| `npm run build:site` | Build do site em `dist-site/` |
| `npm run build:web` | Build só do app web (SPA) em `dist-web/` |
| `npm run preview` | Preview do build do app |
| `npm run preview:site` | Preview do site |
| `npm run preview:web` | Preview do app web |
| `npm run tauri dev` | App desktop em modo desenvolvimento |
| `npm run tauri build -- --bundles nsis` | Instalador NSIS local |
| `npm run icons` | Regenera ícones em `src-tauri/icons` e `src/assets/brand` |
| `npm run installer:assets` | Regenera BMPs do instalador NSIS |
| `npm run setup:dev` | Interface do assistente de instalação em modo dev |
| `npm run setup:build` | Instalador visual em `dist-setup/` |
| `npm run version:set x.y.z` | Sincroniza versão nos manifestos, site e Cargo.lock |
| `npm run release -- "msg"` | Checks + bump + commit + tag + push + workflow |
| `npm run release -- --dry-run` | Mostra o plano sem alterar nada |

### App web

`npm run build:web` usa `vite.config.web.ts`: gera **somente** o SPA (`index.html`, assets e `excalidraw-assets/`) em `dist-web/`, sem landing nem assistente de instalação, e injeta `__APP_VERSION__` com a versão do `package.json`. Para servir o build localmente, use `npm run preview:web`.

Esse é o build do projeto Vercel publicado em `https://app.eliasnote.nattohen.dev`. O deploy é feito por um segundo projeto Vercel conectado ao mesmo repositório; `scripts/vercel-build.mjs` escolhe entre landing (`build:site`) e app (`build:web`) conforme `ELIASNOTE_DEPLOY_TARGET` ou o domínio de produção. Passo a passo de painel, DNS e verificação em [RELEASE.md](RELEASE.md#app-web-appeliasnotenattohendev).

### Build local do desktop

```bash
npm run tauri build -- --bundles nsis
```

Saída (quando `target-dir` está no padrão):

```text
src-tauri/target/release/bundle/nsis/EliasNote_<versão>_x64-setup.exe
src-tauri/target/release/eliasnote.exe
```

Neste ambiente, `src-tauri/.cargo/config.toml` redireciona o target para `F:/cargo-target/eliasnote` porque o disco C: tem pouco espaço. O arquivo é local e não versionado; se mover o projeto, remova ou ajuste:

```toml
[build]
target-dir = "F:/cargo-target/eliasnote"
```

## Estrutura do projeto

```text
landing.html              landing page de divulgação
src/
  App.tsx                 shell do app e bootstrap
  main.tsx                entrada do Vite
  landing/                site público (segunda entrada do Vite)
  core/
    domain/               tipos, fábricas, layout, árvore, templates, tags, tarefas, sketch
    store/                Zustand + Immer, slices, histórico, seletores
    persistence/          adaptadores, repositório, migrações, autosave, backups
    import/               parser/plano do Obsidian e integração de pastas
    export/               JSON, Markdown, importação
    search/               busca, snippets e backlinks
    media/                anexos e importação de arquivos
  features/
    canvas/               canvas, nós, conectores, minimapa, controles, toolbar
    nodes/                componentes de cada tipo, Markdown/live preview
    drawing/              editor nativo, Excalidraw, exportações
    inspector/            propriedades, referências, comentários
    tasks/                painel global de tarefas
    presentation/         modo apresentação
    shell/                sidebar, topbar, abas, diálogos
    search/               command palette
    templates/            galeria de modelos
    settings/             configurações e atalhos
    export/ import/ backups/
    update/               updater e botão de atualização
  lib/                    geometria, markdown, atalhos, texto, código
  components/ui/          primitivas shadcn/ui
  styles/                 CSS global e tema
src-tauri/                backend Rust (SQLite, anexos, backups, vault, updater)
setup/                    assistente de instalação próprio
scripts/                  build, assets, versão, release
docs/                     documentação
```

## Fluxo de desenvolvimento

1. Crie uma branch a partir de `main`.
2. Rode `npm run dev` ou `npm run tauri dev`.
3. Faça a mudança em `core/` ou `features/`, mantendo a regra de dependência.
4. Adicione/atualize testes na pasta do módulo.
5. Rode `npm run typecheck` e `npm test` (e `cargo check` se mexeu no Rust).
6. Atualize a documentação e, se for visível no site, os quatro locales.
7. Abra o PR descrevendo comportamento, riscos e como testar.

### Adicionar um tipo de nó

O checklist do projeto (também em `AGENTS.md`) é:

1. `src/core/domain/types.ts` — adicionar ao `NodeType` e aos campos.
2. `src/core/domain/constants.ts` — `NODE_WIDTHS`, `NODE_LABELS`, `NODE_ICONS`.
3. `src/core/domain/factories.ts` — valores padrão do novo tipo.
4. `src/features/nodes/NodeRenderer.tsx` — renderer.
5. `src/features/nodes/nodeUi.tsx` — ícone/cor/comportamento visual.
6. `src/features/canvas/canvasTypes.ts`, `Canvas.tsx` e `CanvasToolbar.tsx` — criação, ferramenta e atalho.
7. `src/lib/hotkeys.ts` + `src/features/hotkeys/useAppHotkeys.ts` — atalho.
8. `src/core/export/exporter.ts` — exportação Markdown/JSON.
9. `src/features/search/GlobalSearchDialog.tsx` — filtros e rótulos.
10. `src/features/inspector/Inspector.tsx` — propriedades.
11. `src/core/domain/templates.ts` — defaults e modelos.
12. `src/landing/*` e locales — se o tipo for visível no site.
13. Testes de componente, layout, migração e persistência.

### Adicionar um campo persistido

- Adicione o campo em `CanvasNode`/`Board`/`AppSettings`.
- Garanta um default em `factories.ts` ou `migrateNode`/`migrateSettings`.
- Se o campo afetar a exportação, atualize `exporter.ts` e `importer.ts`.
- Se afetar a busca, atualize `nodeTexts`/`search.ts`.
- Confirme que documentos antigos continuam carregando (teste de migração).

## Testes

```bash
npm test                      # suíte completa
npx vitest run src/lib/livePreview.test.ts
npx vitest run src/features/canvas
```

A suíte usa `vitest` + `jsdom` + Testing Library. `src/test/setup.ts` registra polyfills de `ResizeObserver`, `matchMedia`, `requestAnimationFrame` e `URL.createObjectURL`, necessários para CodeMirror e componentes Radix.

### Cobertura por área

| Área | Arquivos principais |
| --- | --- |
| Geometria e layout | `src/lib/geometry.test.ts`, `src/core/domain/layout.test.ts` |
| Domínio | `sketch.test.ts`, `palette.test.ts`, `table.test.ts`, `autoLayout.test.ts`, `tree.test.ts`, `tags.test.ts`, `tasks.test.ts`, `templates.test.ts` |
| Store/histórico | `src/core/store/store.test.ts` |
| Persistência/migrações | `src/core/persistence/persistence.test.ts` |
| Obsidian | `obsidian.test.ts`, `obsidianExample.test.ts`, `importVault.test.ts`, `ObsidianImportDialog.test.tsx` |
| Exportação/importação | `exporter.test.ts` |
| Notas/Markdown | `markdown.test.ts`, `livePreview.test.ts`, `MarkdownEditor.test.tsx`, `MarkdownView.test.tsx` |
| Desenho | `SketchDialog.test.tsx`, `SketchEditor.test.tsx`, `SketchTools.test.tsx`, `sketchImages.test.ts`, `sketchExport.test.ts`, `sceneMerge.test.ts` |
| Paleta | `palette.test.ts`, `PaletteNode.test.tsx`, `PaletteControls.test.tsx` |
| Tabela | `table.test.ts`, `TableNode.test.tsx`, `TableControls.test.tsx` |
| Auto-layout | `autoLayout.test.ts` (domínio), `autoLayout.test.ts` (store), `autoLayoutMenu.test.tsx` |
| Canvas | `canvasPan.test.tsx`, `nodeDragTransfer.test.tsx`, `panelMove.test.tsx`, `duplicateNode.test.tsx`, `TagFilter.test.tsx` |
| Outros recursos | `tasks`, `presentation`, `update`, `duplicateHotkey` |

### Backend Rust

```bash
cd src-tauri
cargo check
cargo test
cargo build --release
```

`cargo test` cobre a leitura recursiva de cofre em `vault.rs`. O build do app desktop também valida a integração real com Tauri.

> Se um build script de dependência nativa falhar por permissão no Windows, tente `cargo check --release -j 1` e verifique a pasta de target/antivírus. Em último caso, use `npm run release -- --skip-cargo` apenas quando o Rust não mudou.

### Diagnóstico do banco

```bash
node scripts/inspect-db.mjs "%APPDATA%\com.eliasnote.desktop\eliasnote.sqlite3"
```

O script lista documentos e ajuda a confirmar se o seed/autosave gravou.

## Assistente de instalação (`setup/`)

`npm run setup:build` monta `dist-setup/EliasNote_<versão>_x64-setup.exe`:

- app Tauri próprio em `setup/src-tauri`;
- interface em `setup.html` + `src/setup/**`;
- payload `setup/src-tauri/payload/eliasnote.exe` embutido;
- instalação por usuário em `%LOCALAPPDATA%\EliasNote`, sem UAC;
- atalhos no menu Iniciar/Desktop e registro em Aplicativos;
- desinstalador é o próprio assistente com `--uninstall`.

Regras:

- O payload e os ícones são **gerados**; um `cargo build` isolado em `setup/src-tauri` falha até o payload existir.
- Use o CLI do Tauri nas duas etapas; ele define `TAURI_ENV_*` para embutir o frontend.
- `npm run setup:dev` abre só a interface; o Vite precisa estar rodando em `:1420`.

Detalhes de release e matriz em [RELEASE.md](RELEASE.md).

## Dados de desenvolvimento

**Desktop:**

```text
<app_data_dir>/
  eliasnote.sqlite3
  eliasnote.sqlite3-wal
  attachments/<id>_<nome>
```

**Navegador:**

- IndexedDB `eliasnote` (`documents`, `attachments`, `backups`).
- Sem persistência entre perfis diferentes.
- Se o IndexedDB falhar, o app usa memória e avisa no rodapé.

Para recomeçar, feche o app e apague a pasta de dados (ou limpe o IndexedDB). Veja [Dados e privacidade](DATA-AND-PRIVACY.md).

## Convenções de código

- TypeScript estrito (`noUnusedLocals`/`noUnusedParameters`), alias `@/`.
- Estado mutável apenas dentro de `commit`/`set` do Zustand com Immer.
- Utilitários puros e testáveis em `lib/` e `core/domain`.
- Nenhum import de `features/` em `core/`.
- Textos de interface em 4 idiomas (pt-BR, en, es, zh) em `src/lib/i18n` (`useT()` em componentes e `t()` em runtime); identificadores e código em inglês.
- Componentes pequenos, props explícitas, sem lógica de domínio duplicada.
- Para animações/transições, respeite `prefers-reduced-motion` quando aplicável.
- Não introduza dependência pesada sem justificar o custo de bundle (o Excalidraw já é lazy).

## Debug

- **Canvas:** use o React DevTools para inspecionar `CanvasNodeView` memoizado; mudanças de `node`/`zoom` disparam render.
- **Persistência:** veja `status`, `lastSavedAt` e `storageKind` no store; o rodapé da sidebar reflete isso.
- **CodeMirror:** erros de inicialização caem no `<textarea>` de fallback; confira o console.
- **Tauri:** o console do WebView mostra erros de CSP e de comandos `invoke`.
- **SQLite:** `PRAGMA journal_mode=WAL`; não copie o arquivo com o app aberto sem incluir os arquivos `-wal`/`-shm`.
- **Release:** use `npm run release -- --dry-run` para ver o plano sem alterar o repositório.

## Manutenção da documentação

Ao alterar comportamento, UI, conteúdo ou processo:

1. Atualize o guia afetado em `docs/`.
2. Atualize `README.md` se o recurso for de entrada.
3. Atualize o site (`src/landing/data.ts`, `site.ts`, locales) se for visível ao usuário.
4. Rode `npm run typecheck` e `npm test`.
5. Verifique links relativos e exemplos de comando.

## Ver também

- [Arquitetura](ARCHITECTURE.md)
- [Funcionalidades](FEATURES.md)
- [Atalhos](SHORTCUTS.md)
- [Release](RELEASE.md)
- [Solução de problemas](TROUBLESHOOTING.md)
