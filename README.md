# EliasNote

**Organização visual local-first para game developers.** Canvas infinito, notas com edição ao vivo, desenho nativo, quadros aninhados e Excalidraw para cenas antigas — tudo offline, sem conta e sem servidor.

[![Versão](https://img.shields.io/github/v/release/HenriqueNaTTo/EliasNote?label=vers%C3%A3o&color=7c5cff)](https://github.com/HenriqueNaTTo/EliasNote/releases)
![Plataformas](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-1f2328)
![Stack](https://img.shields.io/badge/Tauri%202%20%2B%20React%20%2B%20TypeScript-2f7fe0)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-30a46c)

## O que é

O EliasNote é um aplicativo desktop inspirado no Milanote, pensado para quem projeta jogos: GDD, sistemas, level design, balanceamento, sprints e referências visuais no mesmo lugar. O conteúdo fica no seu dispositivo; o app funciona sem internet.

- **Canvas infinito** com zoom, pan, minimapa, seleção múltipla, colunas e painéis de fundo.
- **Notas em Markdown com live preview**: a marcação só aparece na linha ativa.
- **Desenho nativo em SVG**: caneta, formas, setas, texto, imagens coladas, redimensionamento por alças, undo/redo, autosave e exportação.
- **Excalidraw integrado** para cenas antigas e avançadas, com mesclagem de cenas.
- **Organização real**: workspaces, subquadros recursivos, abas, árvore lateral e busca global.
- **Dados seus**: SQLite local, backups, exportação e importação de cofres Obsidian.
- **Interface em 4 idiomas**: português (Brasil), inglês, espanhol e chinês, com troca imediata em **Configurações → Geral**.

## Comece em 3 passos

1. Baixe o instalador da [release mais recente](https://github.com/HenriqueNaTTo/EliasNote/releases).
2. Instale para o seu usuário (Windows: `.exe` ou `.msi`; macOS: `.dmg`; Linux: `.AppImage`/`.deb`/`.rpm`).
3. Abra o app e use o quadro **Bem-vindo ao EliasNote** para explorar; depois crie seu primeiro quadro com `Mod+Shift+N`.

> **Sem instalar:** use o app web em [app.eliasnote.nattohen.dev](https://app.eliasnote.nattohen.dev). É o mesmo app rodando no navegador, com os dados no IndexedDB local do navegador (por perfil/origem); veja as diferenças em [Dados e privacidade](docs/DATA-AND-PRIVACY.md) e como usar Drive, OneDrive, Dropbox ou Git em [Backup e nuvem externa](docs/CLOUD.md).

> `Mod` = `Ctrl` no Windows/Linux e `⌘` no macOS. O guia completo está em [Primeiros passos](docs/GETTING-STARTED.md).

### Instalação por plataforma

| Plataforma | Arquivo | Observação |
| --- | --- | --- |
| Windows 10/11 | `EliasNote_<versão>_x64-setup.exe` | Assistente visual, instala por usuário, sem UAC |
| Windows (silencioso) | `EliasNote_<versão>_x64_en-US.msi` | `msiexec /i ... /qn` |
| macOS | `EliasNote_<versão>_universal.dmg` | Universal (Intel + Apple Silicon) |
| Linux | `.AppImage`, `.deb`, `.rpm` | WebKitGTK 4.1 |

Os instaladores não são assinados. O Windows pode exibir SmartScreen e o macOS pode pedir confirmação; veja [Solução de problemas](docs/TROUBLESHOOTING.md#instalação-e-abertura).

## Destaques

| Área | O que você encontra |
| --- | --- |
| **Escrever** | Notas Markdown com formatação ao vivo, cor do texto, ortografia nativa, texto livre, cartões, código com realce, tarefas, checklists, tabelas editáveis e paletas. |
| **Colorir** | Paletas de cores no canvas com amostras em hexadecimal, nomes editáveis, cópia rápida e exportação no Markdown. |
| **Organizar** | Workspaces, quadros aninhados, abas, colunas, painéis, camadas, alinhamento/distribuição, guias inteligentes de alinhamento estilo Figma/Photoshop ao arrastar e redimensionar, auto-layout de diagramas em árvore ou mapa mental, bloqueio e ocultação. |
| **Desenhar** | Editor nativo SVG com ferramentas, estilos, imagens coladas do clipboard, redimensionamento por alças, camadas, histórico e exportação PNG/SVG/PDF; Excalidraw preservado para cenas antigas. |
| **Conectar** | Conectores curvos/retos/cotovelo com seleção múltipla para editar ou excluir em lote, referências bidirecionais, etiquetas e comentários locais. |
| **Encontrar** | Busca global, filtro por etiqueta, painel de tarefas por prazo/prioridade e modo apresentação. |
| **Levar embora** | Exportação PNG, PDF, Markdown e JSON; importação de JSON, Markdown, `.excalidraw` e cofres Obsidian. |
| **Dados** | Autosave incremental, backups rotativos, SQLite/IndexedDB e nenhum upload. |

A referência funcional completa está em [Funcionalidades](docs/FEATURES.md); os atalhos, em [Atalhos](docs/SHORTCUTS.md).

## Desenvolvimento

Pré-requisitos: **Node.js 20+**, **Rust 1.77.2+** e as dependências do Tauri 2 (Windows: WebView2 + Build Tools; macOS: Xcode CLT; Linux: WebKitGTK 4.1).

```bash
npm install
npm run dev            # frontend em http://localhost:1420 (IndexedDB)
npm run tauri dev      # app desktop com SQLite
npm test               # testes
npm run typecheck      # tsc --noEmit
npm run build          # assets + typecheck + build do app e da landing
npm run build:site     # build do site (dist-site)
npm run build:web      # build do app web (dist-web)
npm run tauri build -- --bundles nsis
```

O target do Cargo pode estar redirecionado para `F:/cargo-target/eliasnote` via `src-tauri/.cargo/config.toml` nesta máquina; ajuste ou remova o arquivo ao mover o projeto. A build do desktop gera o binário e os instaladores em `src-tauri/target` (ou no target configurado).

Instruções detalhadas: [Desenvolvimento](docs/DEVELOPMENT.md).

## Documentação

| Documento | Para quem | Conteúdo |
| --- | --- | --- |
| [Hub da documentação](docs/README.md) | Todos | Trilhas, conceitos e mapa dos guias |
| [Primeiros passos](docs/GETTING-STARTED.md) | Usuário novo | Instalação, tour e primeiro quadro |
| [Funcionalidades](docs/FEATURES.md) | Usuário | Guia por tarefa e limites |
| [Atalhos](docs/SHORTCUTS.md) | Usuário | Teclas globais, canvas, notas e desenho |
| [Obsidian](docs/OBSIDIAN.md) | Migração | Conversão de cofres e limitações |
| [Backup e nuvem externa](docs/CLOUD.md) | Todos | Drive, OneDrive, Dropbox, Git e restauração |
| [Dados e privacidade](docs/DATA-AND-PRIVACY.md) | Todos | Pastas, autosave, backups e rede |
| [Solução de problemas](docs/TROUBLESHOOTING.md) | Todos | Sintomas e correções |
| [Arquitetura](docs/ARCHITECTURE.md) | Dev | Camadas, domínio, estado e persistência |
| [Desenvolvimento](docs/DEVELOPMENT.md) | Dev | Ambiente, testes e backend Rust |
| [Release](docs/RELEASE.md) | Mantenedor | Workflow, instaladores e updater |

A aba **Documentação** do site cobre os guias principais. Os arquivos em `docs/` são a referência técnica.

## Stack e estrutura

```text
src/
  core/          domínio, store, persistência, busca, import/export
  features/      canvas, nós, desenho, inspector, shell, tarefas, settings
  lib/           geometria, markdown, atalhos, texto, código
  landing/       site público (segunda entrada do Vite)
  setup/         assistente de instalação
src-tauri/       backend Rust: SQLite, anexos, backups, vault, updater
setup/           app Tauri do instalador visual
docs/            documentação
```

O domínio não depende da UI; o backend Rust não conhece o modelo de quadros. Detalhes em [Arquitetura](docs/ARCHITECTURE.md).

## Local-first de verdade

- Quadros, anexos e backups ficam no seu dispositivo (SQLite no desktop, IndexedDB no navegador).
- O autosave grava apenas os quadros alterados, com debounce configurável.
- Backups são snapshots locais; a pasta de dados pode ser copiada para outra máquina.
- Não há login, telemetria, colaboração ou sincronização.
- As únicas chamadas de rede são a verificação de atualização no GitHub, o download do instalador e links externos abertos por você.

Leia [Dados e privacidade](docs/DATA-AND-PRIVACY.md) para caminhos, backup completo e limitações (os snapshots não embutem os bytes dos anexos).

## Release

```bash
npm run release -- "feat: descrição da mudança"
npm run release -- "feat: recurso novo" --minor
npm run release -- --dry-run
```

O comando roda checks, sincroniza a versão, cria commit/tag e acompanha o workflow. A tag `v*` publica Windows (`.msi` + assistente `.exe`), Linux (`.AppImage`/`.deb`/`.rpm`) e macOS (`.dmg` universal). O site é publicado pelo push na `main`. Detalhes em [Release](docs/RELEASE.md).

## Licença e créditos

Código original sob **MIT**. Bibliotecas de terceiros mantêm suas licenças: Excalidraw (MIT), CodeMirror 6 (MIT), React, TypeScript, Vite, Tailwind CSS, Radix UI, lucide, Zustand, Immer, marked, DOMPurify, html-to-image, jsPDF, Tauri 2 e rusqlite. O motor de desenho nativo (SVG) é próprio do projeto. Nenhum código ou asset proprietário do Milanote foi utilizado.

O estudo interno de monetização está em [docs/MONETIZACAO.md](docs/MONETIZACAO.md) e não descreve funcionalidades implementadas.
