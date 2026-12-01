# Funcionalidades

## Canvas e organização

- Canvas infinito com pan por roda do mouse, trackpad, botão do meio, ferramenta mão ou barra de espaço.
- Zoom por `Ctrl/Cmd + roda`, pinch, botões, menu de porcentagem (25%–200%) e atalhos.
- Enquadrar quadro (`Shift+1`), zoom 100% (`Ctrl/Cmd+0`), minimapa clicável e arrastável.
- Encaixe opcional em grade com tamanhos 8/16/24/32 px.
- Seleção múltipla por arraste, Shift+clique, `Ctrl/Cmd+A`, mover com setas (Shift = 10 px) e alinhadores no inspector.
- Duplicar, trazer para frente, enviar para trás, bloquear, ocultar e excluir com desfazer.
- Mover ou copiar a seleção para outro quadro pelo menu de contexto: colunas vão com os itens, subquadros acompanham o cartão e o conteúdo entra centralizado no destino.
- Arraste a seleção até um cartão de quadro no canvas ou até a linha do quadro na árvore lateral para mover (segure `Alt` no canvas para copiar); o destino reage ao arraste e pulsa ao receber os elementos.
- Duplo clique em área vazia cria uma nota; duplo clique em um elemento abre o editor correspondente. O botão de expandir no cartão abre a nota em um modal grande para editar título e Markdown.
- Arraste arquivos do sistema para o canvas: imagens, vídeos, arquivos, Markdown (vira nota), `.excalidraw` (vira desenho) e JSON (importa elementos).
- Arraste imagens/arquivos para uma **nota**: o anexo é salvo localmente, a miniatura aparece dentro do cartão e o elemento fica ao lado com referência bidirecional.
- Arraste arquivos para um **quadro aninhado**: eles entram diretamente no quadro filho (com aviso), sem duplicar no quadro atual.

## Elementos

| Elemento | Recursos |
| --- | --- |
| Nota | Markdown com **edição ao vivo** (a marcação só aparece na linha ativa), barra de formatação, título, cores e correção ortográfica nativa no menu de contexto; blocos ``` de código ganham realce automático e o botão de expandir abre a nota em um editor modal |
| Código | Bloco monoespaçado com realce (GDScript, C#, C/C++, shader GLSL/HLSL, Lua, Python, JS/TS, JSON, YAML, shell, XML), linguagem inferida pela extensão do título, cópia com um clique e edição inline |
| Texto | Texto livre direto no canvas, sem cartão: duplo clique escreve, cresce com o conteúdo e aceita cores. Formatação por elemento com negrito, itálico, sublinhado, riscado, tamanho da fonte (10–96 px), família tipográfica (sans, serifa, mono) e alinhamento — pela barra flutuante ao selecionar ou pelo inspector |
| Cartão | Título, descrição, etiqueta e cores |
| Tarefa | Concluir, prioridade, prazo, Enter cria a próxima tarefa |
| Checklist | Itens editáveis, progresso, adicionar/remover, concluir |
| Imagem / Vídeo | Anexo local, legenda, preenchimento/conter, lightbox |
| Arquivo | Nome, tipo, tamanho, download |
| Link | Título, descrição, URL e abertura no navegador padrão |
| Quadro | Subquadro real, estatísticas, prévia colorida e abertura em aba |
| Coluna | Filhos arrastáveis, recolher, redimensionar, menu de criação rápida |
| Painel | Fundo colorido independente, sempre atrás dos elementos; mover o painel move os elementos totalmente dentro dele |
| Comentário | Autor local, resolução, respostas e painel dedicado |
| Desenho | Editor nativo do app (SVG) por padrão; cenas Excalidraw antigas continuam editáveis no editor original, com exportação |
| Desenho em nota | Vincule um desenho à nota (botão de caneta no cabeçalho da nota); as miniaturas aparecem dentro do cartão e abrem o editor correspondente |

## Desenho nativo

- Editor em tela cheia aberto por duplo clique, botão do nó ou atalho `D`.
- Ferramentas: selecionar, mover tela, caneta livre, linha, seta, retângulo, elipse, losango, texto e borracha.
- Paleta de traço, preenchimento, espessura, traço tracejado e cor de fundo do quadro escolhida livremente com um seletor de cor; o estilo pode ser aplicado à seleção.
- Seleção com clique/Shift+clique, arraste para mover, `Delete` para apagar e `Ctrl/Cmd+D` para duplicar; texto aceita múltiplas linhas (`Shift+Enter`).
- Zoom e pan por roda/`Ctrl/Cmd + roda`, botões de zoom e “enquadrar”.
- Histórico próprio (`Ctrl/Cmd+Z` e `Ctrl/Cmd+Shift+Z`) e salvamento automático no elemento do quadro.
- Exportação em PNG, SVG e PDF; a prévia no canvas é vetorial (sem raster).
- Desenhos Excalidraw antigos e arquivos `.excalidraw` importados continuam no editor Excalidraw; cada desenho guarda qual editor usar.

## Edição de notas

- O markdown é renderizado enquanto você escreve: títulos, listas, tarefas clicáveis, negrito, itálico, riscado, código, links, citações, blocos cercados, cor do texto e correção ortográfica nativa pelo menu de contexto (clique direito).
- Os caracteres de marcação (`###`, `**`, `- [ ]`, `` ` ``, `[texto](url)`) aparecem **somente na linha em que o cursor está**.
- Barra inferior com negrito, itálico, riscado, sublinhado, sobrescrito, subscrito, código, tarefa, citação, título, lista, link e cor do texto.
- O conteúdo permanece markdown puro; a leitura continua usando a mesma renderização sanitizada.

## Excalidraw

- Continua disponível para cenas criadas antes do editor nativo e para arquivos `.excalidraw` importados.
- Editor em tela cheia aberto pelo desenho marcado como Excalidraw (menu do inspector/cartão).
- Todas as ferramentas do Excalidraw: seleção, formas, linhas, setas, escrita manual, texto, imagem, borracha, moldura, laser, biblioteca e links.
- Salvamento automático do cena (elementos, app state serializável e arquivos) com debounce.
- Miniatura PNG gerada de forma adiada para manter o canvas leve.
- Biblioteca de elementos persistida localmente e importável/exportável em `.excalidrawlib` pela própria biblioteca.
- Exportação do desenho em PNG, SVG e PDF.
- Importação de arquivos `.excalidraw` por arraste ou pelo diálogo de importação.
- **Mesclagem de cenas** pelo menu **Cena**: colar do clipboard, importar um `.excalidraw` ou mesclar outro desenho do workspace (inclusive importado do Obsidian).
- A mesclagem gera novos IDs, remapeia textos/containers, setas/bindings, grupos e imagens, e desloca a cena para não sobrepor o conteúdo existente.

## Quadros, workspaces e abas

- Múltiplos workspaces com criação, renomeação e exclusão.
- Árvore lateral com expansão, arraste para aninhar, mover para a raiz, renomear, duplicar e excluir.
- Abas independentes por quadro, com fechamento por botão, clique do meio e `Ctrl/Cmd+W`.
- Subquadros recursivos criados pela barra, pelo inspector, pela árvore ou pelo atalho.

## Busca e referências

- Busca global em todos os workspaces com pontuação por campo e filtros por tipo.
- Resultados mostram trecho, tipo e caminho do quadro; Enter abre e centraliza o elemento.
- Painel de tarefas (`Ctrl/Cmd+Shift+P`) reúne tarefas de todos os quadros e workspaces, com prazos, prioridade, agrupamento por urgência, busca e conclusão sem sair da lista.
- Etiquetas editáveis no inspector com sugestões do quadro, chips removíveis e deduplicação; o filtro por etiqueta no canvas mantém colunas de contexto e não altera os dados.
- Modo apresentação (`Ctrl/Cmd+Shift+F`) esconde sidebar, topbar, inspector e controles, enquadra o quadro e navega pela árvore do workspace com setas ou botões; é somente leitura e restaura abas/viewports ao sair.
- Referências bidirecionais: adicione quadros ou elementos em `Refs`; backlinks listam quem aponta para o item atual.

## Produtividade

- Undo/redo com agrupamento inteligente; `Ctrl/Cmd+Z` e `Ctrl/Cmd+Shift+Z` (ou `Ctrl+Y`).
- Templates embutidos: brainstorm, projeto, kanban, ata de reunião, pesquisa, moodboard, semana, roteiro, retrospectiva e a categoria **Jogo** (GDD, design de nível, sistemas e mecânicas, sprint de jogo) com snippets de GDScript, JSON e shader.
- Salvar o quadro atual como modelo reutilizável (payload serializável, persiste entre sessões).
- Exportação PNG/PDF do quadro inteiro com enquadramento automático e restauração do zoom.
- Exportação Markdown (colunas, tarefas, notas) e JSON (backup reimportável).
- Importação de JSON de quadro/workspace/fragmento, Markdown, `.excalidraw` e anexos.
- Importação de cofre Obsidian: hierarquia de pastas em quadros, notas com frontmatter/tags, wiki-links clicáveis com referências, anexos locais, `.canvas` (texto, links, arquivos, grupos e arestas) e `.excalidraw`.
- Atualizações: o app consulta a última release do GitHub ao abrir (e a cada 6 h); quando existe versão mais nova, o botão **Atualizar** no topo direito baixa o instalador compatível com a plataforma e o abre automaticamente, sem passar pela página da release. Em **Configurações → Sobre** há a versão instalada, a verificação manual e o mesmo download.

## Obsidian

O menu **Arquivo → Cofre do Obsidian** (ou **Importar → Importar cofre do Obsidian**) cria um workspace novo a partir de uma pasta de cofre, sem modificar o original. No desktop, usa o seletor nativo de pastas; tudo roda localmente e a importação inteira é uma única entrada de undo.

- Pastas viram quadros aninhados; notas viram notas Markdown posicionadas em grade.
- `[[Nota]]`, `[[Nota|alias]]` e `[[Nota#Título]]` viram links internos clicáveis + referências bidirecionais.
- `![[imagem]]`, links Markdown relativos e anexos são salvos localmente e viram nós de mídia referenciados.
- `.canvas` vira um subquadro com nós e conectores; grupos viram colunas.
- `.excalidraw` vira desenho editável.
- Limitações: plugins/temas/Dataview não são executados, transclusões viram links, grupos reorganizam os itens. Detalhes em [docs/OBSIDIAN.md](docs/OBSIDIAN.md).

## Dados e configurações

- Visual inspirado no Milanote: canvas cinza neutro, cartões brancos, notas coloridas sem cabeçalho, quadros em tiles coloridos, colunas transparentes, conectores finos com rótulos escuros e cantos retos em toda a interface.
- Painel lateral direito (inspector) redimensionável por arraste na borda, com largura salva entre sessões, duplo clique para restaurar e encolhimento automático em janelas estreitas.
- Autosave incremental com indicador de status, armazenamento identificado (SQLite/IndexedDB).
- Backups automáticos por intervalo configurável e manuais, com retenção e restauração.
- Tema claro/escuro/sistema, cor de destaque, textura do canvas, densidade, escala de UI, sombra dos elementos, minimapa e rótulos de conectores.
- Atalhos totalmente remapeáveis com detecção de conflitos e restauração dos padrões.
- Anexos locais, armazenamento por dispositivo, nenhum upload.

## Limites conhecidos

- Não há autenticação, colaboração, servidor ou sincronização (por design).
- Links abrem no navegador padrão; o conteúdo do app permanece offline.
- O editor Excalidraw carrega sob demanda (~4,6 MB comprimido) na primeira abertura; o editor nativo não carrega essa biblioteca.
- A exportação de imagem captura a área enquadrada do canvas; para quadros muito grandes use escala 2x/3x.
- O histórico de undo/redo é por sessão e não é persistido.
