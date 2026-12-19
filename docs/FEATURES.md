# Funcionalidades

Este é o guia funcional do EliasNote: o que existe, para que serve e como usar. O aplicativo é organizado em **workspaces → quadros → elementos**, com colunas para layout, painéis para contexto visual e conectores para relações.

> **Atalhos:** `Mod` = `Ctrl` no Windows/Linux e `⌘` no macOS. A referência completa está em [Atalhos](SHORTCUTS.md).

## Visão geral

| Área | O que resolve |
| --- | --- |
| **Canvas** | Organizar ideias no espaço, com zoom, seleção, camadas, colunas, painéis e subquadros. |
| **Escrita** | Notas em Markdown com edição ao vivo, texto livre, cartões, código com realce, tarefas e checklists. |
| **Desenho** | Diagramas e esboços no motor nativo do app; cenas Excalidraw antigas continuam editáveis. |
| **Conexões** | Setas, referências bidirecionais, etiquetas e comentários locais. |
| **Encontrar** | Busca global, filtro por etiqueta, painel de tarefas e modo apresentação. |
| **Dados** | Autosave local, backups, exportação/importação e migração de cofres Obsidian. |

## Canvas e organização

### Navegação e zoom

- **Pan:** roda do mouse, trackpad, botão do meio, ferramenta mão (`H`) ou barra de espaço temporária.
- **Zoom:** `Mod + roda` (no ponteiro), pinch no trackpad, botões no canto inferior direito e presets de 25% a 200%. O zoom contínuo vai de **10% a 300%**.
- **Enquadrar:** `Shift+1` ou o botão de enquadrar. O enquadramento considera apenas elementos visíveis.
- **Minimapa:** clicável e arrastável, pode ser ocultado nas configurações.
- **Grade:** textura de pontos, grade ou canvas liso; encaixe opcional em 8, 16, 24 ou 32 px.

### Seleção e edição

- **Seleção múltipla:** arraste uma caixa no vazio, use `Shift+clique` ou `Mod+A`.
- **Mover:** arraste a seleção ou use as setas (1 px; `Shift` = 10 px).
- **Alinhar e distribuir:** com dois ou mais elementos selecionados, o inspector oferece alinhamento à esquerda/centro/direita e topo/meio/base; com três ou mais, distribuição horizontal/vertical.
- **Duplicar:** `Mod+D`.
- **Excluir:** `Delete` ou `Backspace`, com confirmação configurável.
- **Camadas:** trazer para frente e enviar para trás pelo inspector ou menu de contexto.
- **Bloquear e ocultar:** preserve a posição de um elemento ou retire-o da visão sem apagar.
- **Guias inteligentes de alinhamento:** ao arrastar ou redimensionar, bordas e centros encaixam nos elementos próximos (estilo Figma/Photoshop) com linhas-guia visíveis; segure `Ctrl/Cmd` para desativar temporariamente. A opção fica em **Configurações → Canvas**.
- **Desfazer/refazer:** `Mod+Z` e `Mod+Shift+Z` (ou `Ctrl+Y`); um arraste inteiro conta como uma entrada.

### Colunas

Colunas são containers de layout. Elas organizam os elementos verticalmente e mantêm o espaçamento quando o conteúdo muda.

- Arraste elementos para dentro de uma coluna ou use o menu **Adicionar à coluna**.
- Reordene os filhos arrastando-os dentro da coluna.
- Recolha a coluna para economizar espaço; os filhos continuam no quadro, mas não são renderizados.
- Redimensione a coluna; o conteúdo é reposicionado.
- Mover a coluna move todos os filhos.
- Excluir a coluna exclui os itens dela (com desfazer).

### Painéis

Painéis são **fundos coloridos independentes**, não containers. Use para separar áreas do quadro (por exemplo, “Referências”, “Sprint atual” ou “Ideias descartadas”).

- O painel fica **sempre atrás** dos demais elementos, independentemente da ordem z.
- Ele não tem filhos: os elementos “sobre” o painel continuam soltos no quadro.
- Ao mover o painel, o app move junto os elementos **totalmente contidos** na área dele. Elementos parcialmente sobrepostos não são movidos.
- O mesmo vale para mover o painel pelas setas ou pelos campos X/Y do inspector.
- A cor pode ser trocada no inspector; o painel aceita bloqueio, ocultação, redimensionamento e exclusão como qualquer elemento.
- Painéis antigos (colunas com a opção “painel”) são convertidos automaticamente na migração; os ex-filhos são desanexados e mantêm a posição.

### Paletas de cores

Paletas são cartões para guardar a direção de arte do projeto (por exemplo, “Paleta da fase”):

- Crie com a ferramenta **Paleta** na barra do canvas ou pelo atalho `P`.
- Cada cor guarda hexadecimal e nome editável; clique na amostra do cartão para abrir o seletor de cor, em **Adicionar cor** para incluir a próxima cor sugerida ou no código hexadecimal para copiá-lo.
- No inspector, edite hexadecimal (aceita `#RGB` ou `#RRGGBB`), nome e cor; remova cores individualmente.
- O botão **Copiar paleta** copia todos os hexadecimais, um por linha; a paleta também sai no Markdown exportado do quadro.
- O modelo **Moodboard** já inclui um cartão de paleta editável, e o painel **Cores** do inspector continua disponível para colorir o cartão.

### Tabelas

Tabelas são elementos editáveis para balanceamento, listas de itens, atributos e planejamento:

- Crie com a ferramenta **Tabela** na barra do canvas, pelo menu de uma coluna ou pelo atalho `B`.
- Cada célula e cabeçalho de coluna é editado direto no cartão; `Enter` desce para a mesma coluna na linha seguinte.
- Adicione ou remova linhas e colunas pelos botões do rodapé do cartão; o inspector também renomeia e remove colunas, adiciona linhas e limpa células.
- O botão **Copiar tabela** copia o conteúdo em TSV (colunas separadas por tabulação), pronto para colar em planilhas.
- O limite é de 12 colunas e 100 linhas por tabela; a tabela sai em Markdown no quadro exportado, entra na busca global e no modelo **GDD** com um exemplo de balanceamento.

### Quadros, workspaces e abas

- **Workspaces** separam contextos grandes (por exemplo, “Pessoal” e “Estúdio”). Crie, renomeie e exclua pelo seletor da barra lateral.
- **Quadros** são canvases independentes. A árvore lateral permite criar, renomear, aninhar, reordenar, duplicar e excluir.
- **Subquadros** podem ser criados pelo botão **+** no cabeçalho, pela barra inferior, pelo inspector, pela árvore ou por um cartão de quadro.
- **Abas** mantêm vários quadros abertos; feche pelo botão, com clique do meio ou `Mod+W`.
- **Mover/copiar entre quadros:** arraste a seleção até um cartão de quadro no canvas ou até a linha do quadro na árvore. Segure `Alt` no canvas para copiar em vez de mover. O destino pulsa ao receber os elementos.

### Arrastar e soltar arquivos

| Você solta… | O que acontece |
| --- | --- |
| Imagem, vídeo ou arquivo | Cria um nó de mídia com anexo local. |
| Arquivo `.md` | Cria uma nota com título extraído do primeiro `#`. |
| Arquivo `.excalidraw` | Cria um desenho editável no editor Excalidraw. |
| JSON do EliasNote | Importa quadro, workspace ou fragmento de elementos. |
| Arquivo sobre uma **nota** | Anexa ao armazenamento local, cria o nó de mídia ao lado e adiciona uma referência bidirecional. |
| Arquivo sobre um **quadro aninhado** | Envia o arquivo diretamente para o quadro filho. |

## Elementos

| Elemento | Melhor para | Recursos |
| --- | --- | --- |
| **Nota** | Texto estruturado, documentação e ideias longas | Markdown com edição ao vivo, barra de formatação, cor do texto, título, correção ortográfica nativa e modal de edição ampliado |
| **Texto** | Rótulos, títulos e anotações soltas | Texto direto no canvas, sem cartão; cresce com o conteúdo; negrito, itálico, sublinhado, riscado, tamanho (8–96 px), fonte e alinhamento |
| **Código** | Snippets de GDScript, C#, shader, JSON etc. | Realce sob demanda, linguagem automática pela extensão do título, cópia com um clique e edição inline |
| **Cartão** | Ideias curtas e blocos de conteúdo | Título, descrição, etiqueta e cor |
| **Tarefa** | Itens acionáveis com prazo | Concluir, prioridade, prazo e `Enter` para criar a próxima |
| **Checklist** | Listas de verificação | Itens editáveis, progresso, adicionar/remover e concluir |
| **Imagem / Vídeo** | Referências visuais | Anexo local, legenda, preenchimento/conter e lightbox |
| **Arquivo** | Documentos e binários | Nome, tipo, tamanho, download e substituição do anexo |
| **Link** | Referências externas | Título, descrição, URL e abertura no navegador padrão |
| **Quadro** | Subquadros reais | Estatísticas, prévia colorida e abertura em aba |
| **Coluna** | Organização vertical | Filhos arrastáveis, recolher, redimensionar e menu de criação rápida |
| **Painel** | Contexto visual | Fundo colorido independente, sempre atrás; move os elementos totalmente contidos |
| **Comentário** | Revisão local | Autor, resolução, respostas e painel dedicado |
| **Desenho** | Diagramas e esboços | Motor nativo em SVG; cenas Excalidraw antigas continuam editáveis |
| **Desenho vinculado** | Ilustrar uma nota | Botão de caneta no cabeçalho da nota; a miniatura aparece dentro do cartão e abre o editor correspondente |
| **Paleta** | Moodboards e direção de arte | Cores com hexadecimal e nome editáveis, amostras com seletor de cor, cópia rápida e exportação no Markdown |
| **Tabela** | Balanceamento, listas e planejamento | Colunas e linhas editáveis inline, adicionar/remover linhas e colunas, cópia em TSV, limite de 12×100 e exportação no Markdown |

## Escrever e formatar

### Notas

A nota é o elemento mais completo para texto. O conteúdo é Markdown puro, renderizado enquanto você escreve:

- títulos, listas, listas numeradas, tarefas clicáveis, citações e linhas horizontais;
- negrito, itálico, riscado, código inline e blocos cercados com realce;
- links, imagens Markdown e cores de texto;
- correção ortográfica nativa no menu de contexto (clique direito);
- barra de formatação no rodapé do editor;
- botão de expandir para editar em um modal grande.

Os marcadores (`###`, `**`, `- [ ]`, crases e colchetes de link) ficam visíveis **somente na linha em que o cursor está**. Nas demais, o texto aparece formatado. O conteúdo salvo continua sendo Markdown; a leitura usa a mesma renderização sanitizada.

> **Cor do texto:** a barra de formatação grava `<span style="color: #hex">…</span>`. O sanitizador preserva apenas a declaração `color` em hexadecimal e remove qualquer outro CSS.

### Texto livre

O nó de texto não tem cartão: o conteúdo fica direto sobre o canvas, como uma etiqueta. Dê duplo clique para escrever. O elemento cresce verticalmente com o texto, e a formatação vale para o elemento inteiro:

- `Mod+B`, `Mod+I`, `Mod+U`, `Mod+Shift+X` para negrito, itálico, sublinhado e riscado;
- `Mod+=` / `Mod+-` para aumentar ou diminuir a fonte;
- família tipográfica sans, serifa ou mono;
- alinhamento à esquerda, centro ou direita;
- cor do elemento pela paleta.

### Cartões e código

- **Cartão:** título, descrição e etiqueta. Bom para uma ideia que ainda não merece uma nota.
- **Código:** linguagem inferida pela extensão do título (`.gd`, `.cs`, `.cpp`, `.glsl`, `.py`, `.ts`, `.json`, `.yaml`, `.sh`, `.xml` etc.) ou escolhida no inspector. O realce é carregado sob demanda e limitado a 40.000 caracteres por bloco; acima disso o conteúdo é exibido como texto puro.

### Tarefas e checklists

- **Tarefa:** clique no quadrado para concluir; `Enter` no título cria a próxima tarefa abaixo. Prioridade e prazo ficam no inspector e aparecem no cartão.
- **Checklist:** itens individuais, progresso `concluídos/total`, adicionar pelo campo inferior e remover pelo ícone de lixeira.
- **Painel de tarefas:** `Mod+Shift+P` reúne tarefas de todos os quadros e workspaces em uma linha do tempo horizontal de cartões, ordenada do prazo mais próximo ao mais distante (sem prazo ao final). É possível concluir sem sair do painel, rolar lateralmente com a roda do mouse e abrir o elemento no canvas.

## Mídia e links

- Imagens, vídeos e arquivos são copiados para o armazenamento local; o nó guarda o `attachmentId`, não o caminho original.
- Imagens têm legenda, ajuste **cover/contain** e lightbox; vídeos usam o player nativo do WebView.
- Arquivos mostram nome, tipo e tamanho, com download e substituição.
- Links abrem no navegador padrão; o endereço é normalizado (por exemplo, `exemplo.com` vira `https://…`).
- A nota pode exibir miniaturas de até quatro mídias vinculadas, incluindo desenhos nativos.

## Desenho

### Motor nativo

O editor de desenho do EliasNote é próprio, em SVG, e abre em tela cheia:

- **Ferramentas:** selecionar, mover tela, caneta livre, linha, seta, retângulo, elipse, losango, texto, borracha e inserção de imagens.
- **Estilo:** cor do traço, preenchimento, espessura, tracejado, opacidade, tamanho do texto e cor do fundo; aplicar à seleção.
- **Seleção:** clique ou `Shift+clique`, caixa de seleção arrastando no vazio, arraste para mover, alças para redimensionar (cantos e laterais; `Shift` mantém a proporção; linhas e setas têm alças nas pontas), setas movem 1 px (`Shift` = 10 px), `Delete` para apagar, `Mod+D` para duplicar, `Mod+C`/`Mod+X`/`Mod+V` para copiar/cortar/colar e `Mod+A` para selecionar tudo.
- **Camadas:** `]` traz a seleção para frente, `[` envia para trás; os mesmos comandos estão na barra de ferramentas.
- **Texto:** clique com a ferramenta texto, digite e confirme; `Shift+Enter` cria uma nova linha; o tamanho pode ser escolhido na barra (Pequeno a Título) e vale para novos textos e para a seleção.
- **Imagens:** cole uma imagem do clipboard com `Mod+V`, use **Inserir imagem** na barra ou arraste e solte arquivos (PNG, JPEG, WebP, GIF, BMP ou AVIF). As imagens ficam embutidas no desenho, podem ser movidas e redimensionadas e aparecem na prévia e nas exportações; imagens muito grandes são reduzidas automaticamente.
- **Navegação:** roda rola a tela, `Mod+roda` dá zoom no ponteiro, botões e `1`/`?` enquadram o desenho.
- **Histórico:** `Mod+Z` e `Mod+Shift+Z` (ou `Ctrl+Y`), com até 80 estados; uma edição de texto ou um arraste inteiro conta como uma entrada.
- **Salvamento:** automático com debounce de 700 ms e gravação ao fechar.
- **Exportação:** PNG, SVG e PDF (incluindo imagens embutidas).
- **Prévia:** o canvas mostra um SVG vetorial, sem raster.

### Excalidraw e cenas antigas

Cenas criadas antes do motor nativo e arquivos `.excalidraw` importados continuam no editor Excalidraw:

- todas as ferramentas do Excalidraw, biblioteca local e links;
- salvamento automático da cena (elementos, app state e arquivos);
- miniatura PNG gerada de forma adiada para manter o canvas leve;
- exportação PNG, SVG e PDF;
- mesclagem de cenas pelo menu **Cena** (clipboard, arquivo `.excalidraw` ou outro desenho do workspace), com remapeamento de IDs, bindings, grupos e imagens;
- cada desenho guarda em `drawingEngine` qual editor deve ser usado. O editor nativo oferece **Abrir no Excalidraw** para converter o elemento.

### Desenho vinculado à nota

Com uma nota selecionada, clique no ícone de caneta no cabeçalho. O app cria um desenho ao lado, adiciona a referência e abre o editor. A miniatura fica dentro da nota e abre o editor correspondente.

## Conectar, referenciar e comentar

### Conectores

- Ferramenta conector (`R`): clique em um elemento e arraste até outro.
- Tipos: curva, reta ou cotovelo.
- Opções: rótulo, cor, tracejado e setas nas duas pontas.
- A geometria é recalculada no render; mover os elementos reposiciona a seta.
- **Seleção múltipla:** Shift/Ctrl/Cmd+clique ou caixa de seleção no canvas; o inspector edita forma, cor, tracejado e setas em lote, e `Delete` remove todos os conectores selecionados.

### Referências e backlinks

- A aba **Refs** do inspector adiciona referências a quadros ou elementos.
- O formato é `node:<id>` ou `board:<id>`.
- Backlinks são derivados por varredura: mostram quem aponta para o item atual, sem índice persistido.
- Links internos importados do Obsidian usam o mesmo mecanismo.

### Etiquetas

- Etiquetas por elemento, com sugestões das etiquetas já usadas no quadro.
- Normalização sem `#`, sem espaços duplicados e com limite de 40 caracteres; comparação sem diferenciar maiúsculas.
- O filtro por etiqueta no canvas é uma visão temporária: mantém as colunas de contexto e não altera os dados.

### Comentários

- Comentário local com autor (configurável em **Configurações → Geral**), conteúdo e status de resolução.
- Respostas encadeadas no painel do inspector.
- Pensado para revisão pessoal ou handoff; não há colaboração em rede.

## Encontrar, filtrar e apresentar

- **Busca global (`Mod+K`):** pesquisa títulos, notas, tarefas, checklists, links, comentários, etiquetas e quadros em todos os workspaces. Os resultados mostram trecho, tipo e caminho; `Enter` abre e centraliza o elemento.
- **Filtro por etiqueta:** no topo do canvas, escolha uma etiqueta para isolar o contexto.
- **Painel de tarefas (`Mod+Shift+P`):** visão global em linha do tempo horizontal, com prazos, prioridade, filtros, busca e conclusão.
- **Auto-layout de diagramas:** com conectores entre os elementos selecionados, o menu de contexto ou o inspector organiza tudo em **árvore** (da esquerda para a direita) ou **mapa mental** (radial). Com um único elemento selecionado, ele vira a raiz do componente conectado; sem seleção, todos os componentes conectados do quadro são organizados. Elementos de coluna são desanexados e tudo acontece em uma única entrada de desfazer.
- **Modo apresentação (`Mod+Shift+F`):** esconde sidebar, topbar, inspector e controles, enquadra o quadro e navega pela árvore do workspace com `←`/`→` ou `PageUp`/`PageDown`. É somente leitura e restaura abas/viewports ao sair com `Esc`.

## Exportar, importar e migrar

| Formato | O que gera | Quando usar |
| --- | --- | --- |
| **PNG** | Imagem do quadro inteiro, em 1x/2x/3x, com ou sem fundo | Compartilhar ou colar em documentação |
| **PDF** | Documento de página única | Imprimir ou arquivar |
| **Markdown** | Texto estruturado com colunas, tarefas e notas | Levar conteúdo para outro editor |
| **JSON** | Backup completo e reimportável do quadro | Arquivar ou transferir entre instalações |
| **SVG** | Vetor de um desenho nativo ou Excalidraw | Editar em ferramenta vetorial |
| **`.excalidraw`** | Cena editável | Intercâmbio com o Excalidraw |

- **Importação:** JSON de quadro/workspace/fragmento, Markdown, `.excalidraw` e anexos individuais.
- **Cofre Obsidian:** cria um workspace novo com pastas, notas, canvas, desenhos, anexos e links; veja [Importar do Obsidian](OBSIDIAN.md).
- **Exportar workspace:** disponível em **Configurações → Dados** para um JSON com todos os quadros do workspace.
- **Exportar desenho:** no editor nativo ou no inspector, conforme o motor do desenho.

## Aparência e experiência

- Tema claro, escuro ou sistema.
- Seis cores de destaque.
- Textura do canvas: pontos, grade ou lisa.
- Densidade confortável ou compacta.
- Escala da interface.
- Idioma da interface: português (Brasil), inglês, espanhol e chinês, trocável em **Configurações → Geral**.
- Sombras dos elementos, minimapa e rótulos de conectores.
- Inspector redimensionável (largura lembrada) e recolhível.
- Atalhos totalmente remapeáveis, com detecção de conflito e restauração dos padrões.

## Dados, backups e atualizações

- **Autosave incremental:** grava apenas os quadros alterados, com debounce configurável (padrão 700 ms).
- **Armazenamento:** SQLite no desktop e IndexedDB no navegador; o rodapé da sidebar mostra qual está ativo.
- **Backups:** automáticos por intervalo (desativado, 10, 20, 30 ou 60 min) e manuais; retenção configurável; restauração pelo painel **Backups**.
- **Atualizações:** o app consulta a última release estável ao abrir e a cada 6 horas. O botão **Atualizar** baixa o instalador da plataforma e o abre; **Configurações → Sobre** tem a verificação manual e a versão instalada.
- **Privacidade:** nenhum quadro, anexo ou comentário é enviado a servidores. As únicas chamadas de rede são a API de releases do GitHub, o download do instalador e links externos abertos por você.

## Limites conhecidos

- Não há conta, colaboração em tempo real, servidor ou sincronização entre dispositivos. Para backup externo (Drive, OneDrive, Dropbox, Git), veja [Backup e nuvem externa](CLOUD.md).
- O histórico de undo/redo é por sessão e não é persistido.
- O editor Excalidraw carrega sob demanda (~4,6 MB comprimido) na primeira abertura; o editor nativo não carrega essa biblioteca.
- A exportação de imagem captura a área enquadrada; quadros muito grandes podem exigir escala 2x/3x.
- O filtro por etiqueta é uma visão temporária, não uma alteração nos dados.
- A importação do Obsidian não executa plugins, temas, Dataview ou transclusões; veja as limitações em [OBSIDIAN.md](OBSIDIAN.md).
- Arquivos de texto acima de 8 MB e cofres acima de 20.000 arquivos têm tratamento limitado na importação.
- Atualizações e instaladores não são assinados digitalmente; o sistema operacional pode exibir avisos.

## Ver também

- [Primeiros passos](GETTING-STARTED.md) — instalação e primeiro quadro.
- [Atalhos](SHORTCUTS.md) — referência de teclas.
- [Importar do Obsidian](OBSIDIAN.md) — migração de cofres.
- [Dados e privacidade](DATA-AND-PRIVACY.md) — armazenamento, backups e exportação.
- [Solução de problemas](TROUBLESHOOTING.md) — erros comuns.
