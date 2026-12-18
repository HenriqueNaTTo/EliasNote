import type { UpdatesContent } from "@/landing/i18n/types";

export const ptUpdates: UpdatesContent = {
  header: {
    eyebrow: "Atualizações",
    title: "Tudo o que mudou, versão por versão.",
    description:
      "O histórico público do EliasNote: cada recurso, correção e marco de infraestrutura que chegou às releases, da primeira beta ao desenho nativo e às notas com live preview.",
  },
  current: "Versão atual",
  allReleases: "Ver todas no GitHub",
  releaseLink: "Abrir release",
  changesLabel: "O que mudou",
  kindLabels: {
    initial: "Beta inicial",
    feature: "Novidades",
    fix: "Correção",
    infra: "Infraestrutura",
  },
  releases: {
    "0.15.5": {
      title: "Guias inteligentes de alinhamento e seleção múltipla de conectores",
      summary:
        "Alinhe elementos como no Figma e no Photoshop com guias inteligentes ao arrastar e redimensionar, e selecione vários conectores para editar ou excluir em lote.",
      changes: [
        "Guias inteligentes de alinhamento encaixam bordas e centros de elementos e painéis próximos durante o arraste, com linhas-guia visíveis",
        "Redimensionar também encaixa nas bordas dos elementos vizinhos; segure Ctrl/Cmd para desativar temporariamente",
        "Nova opção Guias inteligentes de alinhamento em Configurações → Canvas",
        "Seleção múltipla de conectores por Shift/Ctrl/Cmd+clique ou caixa de seleção, com contagem no canvas",
        "Inspector edita forma, cor, tracejado e setas de vários conectores juntos e exclui todos em uma ação (ou pelo atalho Delete)",
      ],
    },
    "0.15.0": {
      title: "Interface em 4 idiomas: português, inglês, espanhol e chinês",
      summary:
        "O EliasNote ganhou tradução completa da interface para português (Brasil), inglês, espanhol e chinês, com troca imediata em Configurações → Geral.",
      changes: [
        "Dicionários de mensagens nos 4 idiomas (pt-BR, en, es, zh) com formatação, datas e tempos relativos no idioma ativo",
        "Seletor de idioma em Configurações → Geral, salvo nos ajustes e aplicado na hora em todos os painéis, diálogos e menus",
        "Assistente de instalação traduzido nos 4 idiomas, com seletor de idioma no cabeçalho",
        "Conteúdo padrão (títulos, modelos, paletas e quadro de boas-vindas) criado no idioma ativo, com site e documentação atualizados",
      ],
    },
    "0.14.1": {
      title: "Landing redesenhada: hero centralizado e vitrines alternadas",
      summary:
        "A página principal ganhou o layout dos melhores sites do segmento: hero centralizado com uma prévia larga do app, vitrines em linhas alternadas e um bento local-first.",
      changes: [
        "Hero centralizado com prévia larga do app: janela com barra lateral, abas e canvas legível mostrando notas, cena Excalidraw, paleta, checklist, quadro e tarefa",
        "Chips de Windows, Linux e macOS logo abaixo dos botões do hero",
        "Vitrines de desenho, organização e modelos em linhas alternadas: texto e seletor vertical de cenas de um lado, quadro do app do outro",
        "Novo bento local-first reúne os pilares, a caixa de ferramentas e a integração com o Obsidian em uma única grade",
        "Estilo visual preservado: mesmas cores, bordas retas, canvas pontilhado e animações",
      ],
    },
    "0.14.0": {
      title: "Tabelas no canvas e auto-layout de diagramas",
      summary:
        "O EliasNote ganhou um elemento de tabela editável e organiza diagramas conectados automaticamente em árvore ou mapa mental.",
      changes: [
        "Novo elemento Tabela (atalho B) com colunas e linhas editáveis inline, adicionar/remover linhas e colunas, copiar em TSV e exportar em Markdown",
        "Inspector da tabela renomeia e remove colunas, adiciona linhas, limpa células e mostra a contagem",
        "Auto-layout pelo menu de contexto ou inspector organiza os elementos selecionados em árvore ou mapa mental usando os conectores, com um único passo de desfazer",
        "Tabela incluída no modelo GDD, busca global filtra por tabelas e quadro exportado mantém a tabela em Markdown",
      ],
    },
    "0.13.0": {
      title: "Painel de tarefas em linha do tempo horizontal",
      summary:
        "O painel de tarefas agora exibe cartões lado a lado, ordenados do prazo mais próximo ao mais distante.",
      changes: [
        "Cartões verticais em linha do tempo horizontal com rolagem lateral; a roda do mouse também rola a linha",
        "Tarefas ordenadas pelo prazo, do mais próximo ao mais distante, com as sem prazo ao final",
        "Cada cartão mostra prazo, prioridade e caminho do quadro, e permite concluir ou abrir no canvas",
      ],
    },
    "0.12.0": {
      title: "Paletas de cores no canvas",
      summary:
        "O EliasNote ganhou um cartão de paleta editável para guardar cores, nomes e hexadecimais direto no quadro.",
      changes: [
        "Novo elemento Paleta com amostras em hexadecimal e nome editáveis, seletor de cor e cópia de cada tom com um clique",
        "Inspector edita hexadecimal, nome e cor, adiciona cores sugeridas e remove tons; até 24 cores por paleta",
        "Atalho P e ferramenta na barra criam paletas; o botão Copiar paleta copia todos os hexadecimais e o Markdown exportado inclui as cores",
        "Modelo Moodboard atualizado com um cartão de paleta editável e busca global filtra paletas",
      ],
    },
    "0.11.0": {
      title: "Landing page com canvas interativo e fluxos criativos",
      summary:
        "A página inicial do site ganhou um quadro interativo com cartões arrastáveis, um carrossel de fluxos criativos para game dev e novas ilustrações vetoriais.",
      changes: [
        "Novo quadro interativo: arraste os cartões entre Moodboard e Roteiro & GDD e veja as conexões acompanharem em tempo real",
        "Seção “Feito para o trabalho criativo” com carrossel de seis fluxos para game dev e prévias ilustradas",
        "Ilustrações vetoriais próprias no quadro e na prévia do app, sem imagens externas nem requisições",
        "Prévia do app atualizada com moodboard ilustrado e atalhos de teclado para mover os cartões do quadro",
      ],
    },
    "0.10.1": {
      title: "Correção ao inserir texto no desenho",
      summary:
        "O clique com a ferramenta Texto agora abre e mantém o foco no campo de texto, mesmo com o foco padrão do navegador.",
      changes: [
        "Corrige o campo de texto que fechava imediatamente ao clicar no quadro com a ferramenta Texto",
        "Mantém o foco no campo recém-criado (ou editado por duplo clique) e devolve o foco ao quadro ao confirmar com Enter ou cancelar com Esc",
      ],
    },
    "0.10.0": {
      title: "Desenho nativo com redimensionamento, imagens e camadas",
      summary:
        "O quadro de desenho ganhou alças de redimensionamento, imagens coladas do clipboard, texto com tamanho ajustável, camadas e correções de edição.",
      changes: [
        "Redimensione formas, textos, traços e grupos pelas alças (Shift mantém a proporção) e linhas/setas pelas pontas",
        "Cole imagens do clipboard (Ctrl/Cmd+V), insira pelo botão ou arraste e solte arquivos; imagens ficam embutidas e saem na exportação",
        "Texto com tamanho ajustável, opacidade, caixa de seleção, copiar/cortar/colar e atalhos de camadas (] e [)",
        "Correções: digitação não troca mais a ferramenta, Esc cancela o texto/limpa a seleção e cada edição de texto conta como uma única etapa no histórico",
      ],
    },
    "0.9.3": {
      title: "Pacotes Linux republicados",
      summary: "Recompilação dos instaladores da v0.9.2 após uma falha de infraestrutura no build Linux.",
      changes: [
        "AppImage, .deb e .rpm da v0.9.3 republicados com o mesmo código da v0.9.2",
        "Windows e macOS mantêm o comportamento da v0.9.2",
      ],
    },
    "0.9.2": {
      title: "Painel com contenção total e cabeçalho com blur",
      summary: "O painel move apenas elementos totalmente dentro dele e o cabeçalho do quadro ganhou fundo desfocado.",
      changes: [
        "O painel move somente elementos que estão inteiramente dentro dos seus limites",
        "Cabeçalho do quadro com fundo translúcido, borda e blur atrás dos textos",
      ],
    },
    "0.9.1": {
      title: "Painel de fundo independente",
      summary: "O painel virou apenas um fundo colorido, sempre atrás, e move os elementos sobre ele.",
      changes: [
        "Painel sem filhos, sempre renderizado atrás dos elementos",
        "Arrastar, usar as setas ou o inspector move o painel junto com os elementos sobre ele",
        "Painéis antigos migram automaticamente e os elementos mantêm as posições",
      ],
    },
    "0.9.0": {
      title: "Atualização automática, painéis e ortografia",
      summary: "O app baixa o instalador da nova versão, as notas corrigem ortografia e os elementos ganham painéis coloridos.",
      changes: [
        "O botão Atualizar baixa o instalador da plataforma e o abre automaticamente",
        "Painéis coloridos com fundo personalizado, contraste automático e criação pela barra do canvas",
        "Correção ortográfica nativa pelo clique direito nas notas e cor no texto",
        "Ajustes no desenho nativo: caneta contínua, texto e cores de fundo",
      ],
    },
    "0.8.0": {
      title: "Cor no texto das notas e ajustes no desenho",
      summary: "Ajustes no desenho nativo e a possibilidade de colorir trechos das notas.",
      changes: [
        "Cor do texto nas notas, com seletor na barra de formatação, live preview e exportação",
        "Cor de fundo e paleta livre no desenho nativo, preservadas na prévia e nos arquivos exportados",
        "Correções na caneta, na inserção de texto e no histórico do editor de desenho",
      ],
    },
    "0.7.0": {
      title: "Desenho nativo e notas com live preview",
      summary: "Um motor de desenho próprio, edição de notas no estilo Obsidian e duplicação mais clara.",
      changes: [
        "Editor de desenho nativo com caneta, formas, setas, texto, zoom, histórico e exportação PNG/SVG/PDF",
        "Notas com live preview: a marcação só aparece na linha ativa, com barra de formatação inferior",
        "Duplicar seleção no canvas e dentro do desenho nativo, com feedback e atalhos",
      ],
    },
    "0.6.0": {
      title: "Notas em modal e inspector mais limpo",
      summary: "Notas longas agora abrem em um editor amplo, com título e Markdown no mesmo lugar.",
      changes: [
        "Botão de expandir no cartão da nota, no inspector e no menu de contexto",
        "Editor modal grande com título e Markdown, mantendo autosave e histórico",
        "Títulos com HTML aparecem como texto limpo no inspector e na busca",
      ],
    },
    "0.5.0": {
      title: "Modo apresentação",
      summary: "Apresente um quadro sem a interface do app e navegue pelo workspace.",
      changes: [
        "Modo somente leitura que esconde sidebar, topbar, inspector e controles",
        "Enquadramento automático e navegação por setas, PageUp/PageDown ou botões",
        "Ao sair, restaura abas, aba ativa e viewports; filtro de etiqueta é preservado",
      ],
    },
    "0.4.0": {
      title: "Etiquetas editáveis e filtro por tag",
      summary: "Organize elementos com etiquetas e mantenha o foco no que importa.",
      changes: [
        "Editor de etiquetas com chips, sugestões do quadro e deduplicação",
        "Filtro por etiqueta no canvas, mantendo colunas de contexto",
        "Conectores, minimapa e seleção respeitam o filtro ativo",
      ],
    },
    "0.3.0": {
      title: "Painel global de tarefas",
      summary: "Prazos e prioridades de todos os quadros em uma única visão.",
      changes: [
        "Tarefas de todos os workspaces com caminho do quadro",
        "Agrupamento por atrasadas, hoje, próximos 7 dias, depois e sem prazo",
        "Concluir e abrir no canvas; atalho Ctrl/Cmd+Shift+P",
      ],
    },
    "0.2.6": {
      title: "Setas centralizadas e pan sobre elementos",
      summary: "Conectores mais precisos e navegação mais fluida no canvas.",
      changes: [
        "Setas conectadas apontam para o centro dos elementos",
        "Pan com espaço ou botão do meio mesmo sobre um elemento",
        "Tolerância de 12 px para soltar um conector no destino",
      ],
    },
    "0.2.5": {
      title: "Release mais resiliente",
      summary: "O fluxo de publicação passou a respeitar o limite da API do GitHub.",
      changes: [
        "Acompanhamento do workflow com controle de requisições",
        "Correções no processo de publicação e anexos",
        "Nenhuma mudança no formato dos dados",
      ],
    },
    "0.2.4": {
      title: "Texto livre com formatação",
      summary: "Escreva direto no canvas com controle de tipografia.",
      changes: [
        "Negrito, itálico, sublinhado, riscado e cores",
        "Tamanho, família tipográfica e alinhamento por elemento",
        "Barra flutuante, inspector e atalhos de formatação",
      ],
    },
    "0.2.3": {
      title: "Release em um comando",
      summary: "Checks, versão, tag, push e site em um único fluxo.",
      changes: [
        "Script único de release com typecheck, testes e builds",
        "Sincronização de versão nos manifestos e Cargo.lock",
        "Acompanhamento do workflow até os instaladores",
      ],
    },
    "0.2.2": {
      title: "Código, modelos de jogo e release",
      summary: "Mais ferramentas para game devs e uma rotina de publicação.",
      changes: [
        "Nó de código com realce para GDScript, C#, shader, JSON e outros",
        "Modelos GDD, design de nível, sistemas e sprint de jogo",
        "Primeira rotina de release e assets do projeto",
      ],
    },
    "0.2.1": {
      title: "Inspector flexível e atualizações",
      summary: "Mais espaço para editar e aviso quando uma nova versão está disponível.",
      changes: [
        "Inspector redimensionável com largura salva",
        "Verificação da última release no GitHub",
        "Botão Atualizar no topo quando há versão mais nova",
      ],
    },
    "0.2.0": {
      title: "Primeira beta pública",
      summary: "O canvas local-first, offline e com Excalidraw nativo chega ao público.",
      changes: [
        "Canvas infinito, quadros aninhados e Excalidraw editável",
        "Notas, tarefas, checklists, colunas, conectores, busca e referências",
        "Autosave em SQLite/IndexedDB, backups e importação de cofre Obsidian",
      ],
    },
  },
};
