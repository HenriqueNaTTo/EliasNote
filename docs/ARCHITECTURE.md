# Arquitetura

O EliasNote é uma SPA React executada dentro do Tauri 2 ou como build web estático (publicado em `app.eliasnote.nattohen.dev`, com persistência em IndexedDB). O backend Rust não conhece o modelo de quadros: ele oferece armazenamento genérico de documentos, anexos, backups, leitura de cofres e o download do instalador de atualização.

> **Princípio central:** o domínio e a persistência são independentes da interface. A UI pode ser trocada, e o armazenamento pode ganhar um adaptador remoto, sem reescrever o modelo de dados.

## Camadas

```text
features/        componentes, fluxos de UI e integração com o canvas
core/
  domain/        tipos, fábricas, layout, árvore, templates, tags, tarefas, sketch
  store/         Zustand + Immer, slices, histórico, seletores
  persistence/   adaptadores, repositório, migrações, autosave, backups
  import/        parser e plano de importação do Obsidian
  export/        serialização, Markdown e importação de JSON
  search/        busca, snippets e backlinks
  media/         anexos e importação de arquivos
lib/             utilitários puros (geometria, markdown, atalhos, texto, código)
components/ui/   primitivas visuais no estilo shadcn/ui
src-tauri/       backend Rust: SQLite, anexos, backups, vault_scan e updater
```

Regras de dependência:

- `core/` **não** importa de `features/`.
- `lib/` não depende de React, store ou Tauri.
- `features/` pode importar `core/`, `lib/` e `components/ui/`.
- O backend Rust recebe e devolve JSON opaco; não interpreta `CanvasNode`, `Board` ou `Workspace`.

## Modelo de domínio

### Workspace, quadro e elemento

```text
Workspace 1 ── * Board 1 ── * CanvasNode
                         └─ * Connector
Board.parentId ─────────────┘ (subquadro)
CanvasNode.parentId ────────→ Column (layout)
CanvasNode.references ──────→ node:<id> | board:<id>
```

- **Workspace** agrupa quadros, abas e a ordem de navegação.
- **Board** é um canvas com `nodes`, `connectors`, `parentId`, `childOrder` e metadados.
- **CanvasNode** é um registro tipado com discriminante `type`; os campos específicos são opcionais.
- **Connector** liga dois endpoints (`nodeId` ou ponto livre) e é recalculado no render.
- **Referência** é uma string `node:<id>` ou `board:<id>`, usada por links internos e backlinks.

### Tipos de nó

`note`, `text`, `code`, `card`, `task`, `checklist`, `image`, `video`, `file`, `link`, `board`, `column`, `panel`, `drawing` e `comment`.

Cada tipo tem:

- tamanho padrão e mínimo em `NODE_WIDTHS`;
- rótulo e ícone em `NODE_LABELS` / `NODE_ICONS`;
- fábrica em `factories.ts`;
- renderer em `NodeRenderer.tsx`;
- editor/comportamento em `features/nodes/`;
- campos específicos em `CanvasNode`.

### Colunas

Colunas não usam DOM aninhado. Os filhos têm `parentId = column.id` e `order`; o layout é recalculado por `layoutColumnNodes`. O canvas renderiza todos os nós como irmãos, o que simplifica culling, seleção e z-order.

Consequências:

- mover a coluna desloca os filhos por `shiftColumnChildren`/relayout;
- recolher a coluna esconde os filhos no canvas;
- excluir a coluna remove os filhos;
- arrastar um elemento para dentro de uma coluna define `parentId` e reordena.

### Painéis

Painéis são um `NodeType` independente (`panel`), não uma coluna com flag:

- `backgroundColor?: string` guarda a cor;
- não têm filhos (`parentId` é sempre `null`);
- são renderizados na camada 0 (`renderOrder`), atrás de todos os demais;
- ao mover, `expandPanelMoveIds` adiciona os nós **totalmente contidos** e não-filhos de coluna;
- mover por setas e pelos campos X/Y do inspector usa a mesma expansão;
- a migração converte colunas antigas com `panel: true` em `panel`, desanexando os filhos e preservando as posições.

Essa separação evita que o painel “possua” elementos e mantém o layout de colunas previsível.

### Desenho

Dois formatos coexistem:

| Formato | Campo | Editor | Prévia |
| --- | --- | --- | --- |
| Nativo | `sketch: SketchDocument` | `SketchDialog` + `SketchEditor` (SVG próprio) | `SketchView` vetorial |
| Excalidraw | `scene: DrawingScene` | `DrawingDialog` + `@excalidraw/excalidraw` | miniatura PNG ou contagem de elementos |

`drawingEngine` (`"native" | "excalidraw"`) decide qual editor abrir. A migração infere o motor a partir dos dados quando o campo está ausente. `SketchDocument` tem versão, elementos (incluindo imagens raster embutidas como data URL), fundo e `updatedAt`; a sanitização limita elementos, pontos por traço, tamanho de texto e aceita apenas `data:` de imagens raster suportadas. Imagens coladas/arrastadas são reduzidas para no máximo 1600 px de lado antes de entrar no documento.

### Templates

`TemplateDefinition` contém metadados e uma função `build()` que devolve `TemplatePayload` com itens e conectores. Modelos salvos pelo usuário persistem o payload serializado e são reconstruídos na hidratação. A instanciação gera novos IDs e posiciona o conteúdo no centro do viewport.

## Estado

O store usa **Zustand 5 + Immer**, dividido em slices:

| Slice | Responsabilidade |
| --- | --- |
| `historySlice` | `commit`, transações, undo/redo, snapshots de `boards/workspaces` |
| `boardSlice` | Workspaces, quadros, abas, árvore, templates, importação de cofre |
| `nodeSlice` | Nós, colunas, seleção, conectores, referências, comentários, desenho |
| `uiSlice` | Viewports, tamanho do canvas, diálogos, status de salvamento, apresentação |
| `settingsSlice` | Preferências, tema, atalhos, autosave, backups |

### Histórico

- `commit(label, recipe, options)` tira um snapshot antes e depois da mutação; Immer garante compartilhamento estrutural.
- A digitação usa `coalesceKey` para fundir alterações consecutivas em uma entrada, com janela de **1,6 s**.
- Arraste e redimensionamento usam `beginTransaction`/`endTransaction`: várias mutações silenciosas e uma única entrada ao soltar.
- O limite é de **80 entradas**; undo/redo não são persistidos.
- `undo`/`redo` restauram `boards`, `workspaces`, `workspaceOrder` e `activeWorkspaceId` e chamam `ensureNavigation` para corrigir abas/quadros.

### Seleção e edição

- `selection` guarda IDs de nós; `selectedConnectors` guarda conectores.
- `editingNodeId` indica edição inline; `noteNodeId`, `drawingNodeId` e `sketchNodeId` controlam diálogos.
- `activeTool` alterna entre seleção, mão, criação e conector.
- O inspector lê a seleção e mostra painel de quadro, nó único, múltipla seleção ou conector.

## Renderização do canvas

1. `renderOrder(nodes)` coloca painéis primeiro (camada 0), depois a pilha por `z` e `createdAt` (camada 1). Filhos de coluna entram imediatamente após a coluna, por `order`.
2. `visibleNodes` faz culling por interseção com o viewport + margem (260 px no canvas, 320 px no helper).
3. O canvas aplica `translate(x, y) scale(zoom)` em uma única camada DOM; coordenadas dos nós ficam no mundo.
4. `CanvasNodeView` é memoizado e recebe `node`, `zoom` e flags. Arraste/resize usam listeners globais e transação.
5. Conectores são recalculados a partir dos `nodeId` das pontas; mover um elemento reposiciona a seta.
6. O minimapa usa os mesmos limites e cores; o filtro de etiqueta reduz os IDs visíveis sem alterar os dados.
7. O modo apresentação esconde o chrome, reenquadra o quadro e ignora edição.

### Interações do canvas

- Pan: roda, trackpad, botão do meio, ferramenta mão ou `Espaço`.
- Zoom: `Mod+roda` mantém o ponto sob o cursor; o zoom é limitado a 0,1–3,0.
- Seleção: caixa no vazio, `Shift+clique`, `Mod+A`.
- Drag: transação única; encaixe opcional na grade; expansão de painel.
- Drop de arquivos: roteado por alvo (`note` recebe anexo; `board` envia ao filho; canvas importa).
- Clipboard/transferência: mover ou copiar seleção para outro quadro, com remapeamento de IDs.

## Persistência

```text
StorageAdapter
├── TauriSqliteAdapter  → invoke() → comandos Rust → SQLite
├── IndexedDbAdapter    → idb → object stores
└── MemoryAdapter       → testes / fallback
```

### Documentos

| Documento | Chave | Conteúdo |
| --- | --- | --- |
| `app` | `main` | Workspaces, ordem, abas, viewports, modelos |
| `settings` | `main` | Preferências |
| `board` | `<id>` | Quadro completo |

O SQLite usa `documents(kind, id, data, updated_at)`. O IndexedDB usa a chave composta `${kind}:${id}` e índices por `kind`.

### Autosave

`persistenceService` assina o store e detecta mudanças por identidade:

- quadros alterados entram em `dirtyBoards`; quadros removidos em `deletedBoards`;
- alterações de workspace/aba/viewport/templates marcam `metaDirty`;
- configurações marcam `settingsDirty`;
- um debounce (padrão 700 ms) enfileira a gravação;
- `beforeunload` e `visibilitychange` tentam `flushNow()`;
- a fila serializa gravações para evitar corrida.

### Migrações

`migrations.ts` normaliza documentos lidos do disco:

- números em string, campos ausentes e tipos inválidos;
- conectores incompletos e nós inválidos;
- `sketch` sanitizado e `drawingEngine` inferido;
- painéis antigos convertidos;
- configurações com defaults;
- templates serializados validados.

A versão de dados atual é **3** (`CURRENT_DATA_VERSION`); snapshots usam a mesma versão. Dados desconhecidos são preservados quando possível; o app prefere normalizar a descartar.

### Backups

`buildBackupSnapshot` captura `app`, `settings` e todos os `boards`. O snapshot **não inclui os bytes dos anexos**; os anexos continuam no armazenamento do adaptador. A retenção é aplicada pelo adaptador (`keep`), e a restauração reidrata o store e regrava tudo.

### Anexos

- Desktop: arquivo em `attachments/<id>_<nome>`, metadados no SQLite, URL via asset protocol.
- Navegador: `Blob` na object store `attachments`, URL via `URL.createObjectURL` com cache.
- Anexos são imutáveis; substituir cria/atualiza o registro e remove o arquivo anterior.

## Backend Tauri

`src-tauri/src/db.rs`:

- abre `eliasnote.sqlite3` no `app_data_dir`;
- WAL, `synchronous=NORMAL`, foreign keys;
- tabelas `documents`, `attachments`, `backups`;
- grava anexos em `attachments/` e limpa backups antigos.

`src-tauri/src/lib.rs` expõe comandos:

```text
db_init
doc_read / doc_write / doc_delete / doc_list
attachment_save / attachment_import_path / attachment_path / attachment_delete
vault_scan
backup_list / backup_create / backup_read / backup_delete
clear_all
download_update_installer
```

O estado é um `Mutex<Database>`. A janela usa `dragDropEnabled: false` para o HTML5 drag-and-drop funcionar, e o asset protocol tem escopo restrito a `$APPDATA/**`.

### Updater

`download_update_installer(tag, asset)`:

1. valida tag e nome do asset (até 128 caracteres, apenas ASCII alfanumérico, `.`, `-`, `_`);
2. aceita apenas `.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb` e `.rpm`;
3. monta `https://github.com/HenriqueNaTTo/EliasNote/releases/download/<tag>/<asset>`;
4. baixa com `curl --fail --location --max-time 600` para Downloads (ou temp);
5. confere que o arquivo não está vazio, torna AppImage executável e abre com o opener.

O frontend consulta `releases/latest` ao abrir e a cada 6 horas; a seleção do asset prioriza `.exe`/`.msi` no Windows, `.dmg` no macOS e `.AppImage`/`.deb`/`.rpm` no Linux. Não há verificação criptográfica de assinatura no updater.

## Notas e live preview

- `MarkdownEditor.tsx` usa **CodeMirror 6** com `@codemirror/lang-markdown`.
- `lib/livePreview.ts` é uma função pura que produz um plano: linhas, ranges ocultos, widgets e marks.
- `features/nodes/livePreview.ts` aplica o plano como decorações, esconde marcação fora da linha ativa e transforma `- [ ]` em checkbox clicável.
- `MarkdownView.tsx` renderiza a leitura com `marked` + DOMPurify.
- O sanitizador permite apenas `color: #hex` em `style`; outros CSS são removidos.
- Se o CodeMirror falhar, o componente cai para `<textarea>`.

## Busca, referências e tarefas

- `searchBoards` percorre todos os quadros e pontua título, conteúdo, descrição, URL, nome, label, autor, itens, respostas e tags. Não há índice persistido; o custo é linear.
- `visibleNodeIdsForTag` mantém ancestrais de coluna e, se a coluna tem a tag, seus filhos.
- Backlinks são derivados por varredura de `references`; não há tabela de índice.
- `collectTasks` percorre quadros e ignora tarefas em colunas ocultas; o painel ordena os cartões em linha do tempo horizontal pelo prazo, do mais próximo ao mais distante.
- `computeDiagramLayout` (`core/domain/autoLayout.ts`) calcula posições em árvore ou mapa mental a partir dos conectores; `nodeSlice.autoLayout` aplica os patches em um único `commit`, desanexando elementos de colunas e reorganizando as colunas afetadas. O elemento `table` guarda colunas e linhas em `CanvasNode.table` e é sanitizado em `core/domain/table.ts`.

## Importação do Obsidian

```text
vault_scan (Rust) / webkitdirectory
        ↓
obsidianParser  → VaultModel (notas, canvas, desenhos, anexos, links)
        ↓
obsidianPlan    → IDs estáveis, quadros, nós, conectores, referências
        ↓
importVault     → um commit no boardSlice
```

- O parser remove `.obsidian`, `.trash`, `.git`, `.github` e `node_modules`.
- Lê frontmatter (`title`, `tags`, `aliases`), wiki-links, embeds e links Markdown relativos.
- O plano resolve links antes de qualquer mutação, então referências já apontam para os IDs finais.
- A importação inteira é uma entrada de undo.
- Limites: 20.000 arquivos e 8 MB por texto.

## Exportação

- `serializeBoard`/`serializeWorkspace` geram JSON versionado (`eliasnote.board`/`eliasnote.workspace`, versão 1).
- `boardToMarkdown` gera texto legível, com colunas, tarefas e elementos soltos.
- `parseImportJson` aceita board, workspace ou fragmento e aplica migrações.
- `serialize`/`parseExcalidrawScene` tratam cenas Excalidraw como dados opacos.
- `boardExport` captura PNG/PDF via `html-to-image` + jsPDF; desenhos têm exportadores próprios.

## Testes

| Área | Exemplos |
| --- | --- |
| Geometria/layout | `src/lib/geometry.test.ts`, `src/core/domain/layout.test.ts` |
| Domínio | `sketch.test.ts`, `tree.test.ts`, `tags.test.ts`, `tasks.test.ts`, `templates.test.ts` |
| Store/histórico | `src/core/store/store.test.ts` |
| Persistência | `src/core/persistence/persistence.test.ts` |
| Importação/exportação | `obsidian.test.ts`, `obsidianExample.test.ts`, `importVault.test.ts`, `exporter.test.ts` |
| UI | testes de canvas, nós, notas, desenho, tarefas, apresentação e updater |
| Backend | `cargo test` em `src-tauri` (leitura recursiva de cofre) |

O ambiente é `vitest` + `jsdom` + Testing Library, com polyfills de `ResizeObserver`, `matchMedia`, `requestAnimationFrame` e `URL.createObjectURL`.

## Decisões e trade-offs

| Decisão | Motivo | Custo |
| --- | --- | --- |
| Canvas em DOM transformado, não `<canvas>` | Texto, inputs e acessibilidade nativos; edição direta | Muitos nós exigem culling e memoização |
| Zustand + Immer | Atualizações previsíveis e snapshots baratos | Imutabilidade exige disciplina |
| Histórico por snapshot estrutural | Simples e robusto para transações | Limite de 80 entradas e memória proporcional |
| SQLite no desktop, IndexedDB no navegador | Funciona offline nos dois alvos | Dois adaptadores para manter |
| Backend Rust genérico | Domínio independente do armazenamento | Comandos de anexo/vault específicos |
| Desenho nativo em SVG | Leve, editável e exportável sem dependência | Menos recursos que Excalidraw |
| Excalidraw preservado | Compatibilidade com cenas e arquivos antigos | Bundle grande carregado sob demanda |
| Markdown puro + sanitização | Portabilidade e segurança | Recursos avançados exigem HTML permitido |

## Limitações arquiteturais

- Não há CRDT nem resolução de conflitos; a persistência é de uma instância.
- A busca e os backlinks são varreduras lineares.
- O autosave não é transacional entre documentos; um crash pode deixar quadros em versões diferentes.
- O undo/redo não persiste entre sessões.
- O backup não embute anexos.
- O updater não verifica assinatura; a confiança está no HTTPS e na origem do GitHub.

## Ver também

- [Desenvolvimento](DEVELOPMENT.md) — comandos, testes e backend.
- [Funcionalidades](FEATURES.md) — comportamento visível.
- [Release](RELEASE.md) — empacotamento e distribuição.
- [Dados e privacidade](DATA-AND-PRIVACY.md) — contrato de armazenamento.
