import type { LucideIcon } from "lucide-react";
import { Boxes, Cloud, Compass, FolderTree, Keyboard, LayoutGrid, LifeBuoy, Rocket, ShieldCheck, Terminal } from "lucide-react";
import type { DocId, DocSectionContent } from "@/landing/i18n/types";
import {
  CLOUD_GIT_BASH,
  CLOUD_GIT_POWERSHELL,
  CLOUD_MAC_LINUX_LINK,
  CLOUD_WINDOWS_LINK,
} from "@/landing/docs/cloudCode";

/**
 * Metadados e textos de referência (português) das páginas de documentação.
 * Os demais idiomas ficam em `src/landing/i18n/locales/<idioma>/docs.ts` e
 * seguem exatamente esta estrutura.
 */

export interface DocPage {
  id: DocId;
  title: string;
  /** Nome curto usado na navegação lateral. */
  shortTitle: string;
  icon: LucideIcon;
  file: string;
  summary: string;
  sections: DocSectionContent[];
}

const GETTING_STARTED_PAGE: DocPage = {
  id: "primeiros-passos",
  title: "Primeiros passos",
  shortTitle: "Primeiros passos",
  icon: Compass,
  file: "GETTING-STARTED.md",
  summary:
    "Da instalação ao primeiro quadro: requisitos, instaladores, tour da interface, atalhos essenciais e onde ficam seus dados.",
  sections: [
    {
      id: "antes-de-instalar",
      title: "Antes de instalar",
      blocks: [
        {
          kind: "list",
          items: [
            "O app é **local-first**: funciona offline, não pede conta e grava tudo no seu dispositivo.",
            "Windows precisa do WebView2; macOS usa o WebView do sistema e Linux precisa do WebKitGTK 4.1.",
            "Os instaladores não são assinados: o Windows pode exibir SmartScreen e o macOS pode pedir confirmação.",
          ],
        },
        {
          kind: "table",
          columns: ["Plataforma", "Instalador", "Observação"],
          rows: [
            [
              "Windows 10/11",
              "`.exe` do assistente ou `.msi`",
              "O `.exe` instala por usuário em `%LOCALAPPDATA%\\EliasNote`, sem UAC",
            ],
            ["macOS", "`.dmg` universal", "Intel e Apple Silicon"],
            ["Linux", "`.AppImage`, `.deb` ou `.rpm`", "WebKitGTK 4.1"],
          ],
        },
      ],
    },
    {
      id: "instalar",
      title: "Instalar",
      blocks: [
        {
          kind: "list",
          ordered: true,
          items: [
            "Baixe o instalador da release mais recente no GitHub.",
            "No Windows, prefira o assistente visual; o `.msi` serve para instalação silenciosa.",
            "No macOS, arraste o app para Aplicativos; se o Gatekeeper bloquear, libere em Privacidade e Segurança.",
            "No Linux, dê permissão de execução ao AppImage ou instale o `.deb`/`.rpm`.",
          ],
        },
        {
          kind: "note",
          text: "Se o macOS disser que o app está danificado, rode `xattr -dr com.apple.quarantine /Applications/EliasNote.app`.",
        },
      ],
    },
    {
      id: "primeiro-quadro",
      title: "Seu primeiro quadro",
      blocks: [
        {
          kind: "list",
          ordered: true,
          items: [
            "Crie um quadro com `Mod+Shift+N` ou pelo **+** da barra lateral.",
            "Pressione `N` para criar uma nota e escreva em Markdown; a formatação aparece enquanto você digita.",
            "Crie uma coluna com `Mod+Shift+K` e arraste a nota para dentro.",
            "Use `T` para tarefas e `L` para checklists; o painel de tarefas (`Mod+Shift+P`) reúne tudo.",
            "Adicione um painel colorido como fundo e conecte elementos com a ferramenta `R`.",
          ],
        },
      ],
    },
    {
      id: "atalhos-essenciais",
      title: "Atalhos essenciais",
      blocks: [
        {
          kind: "shortcuts",
          items: [
            { action: "Busca global", keys: [["Mod", "K"]] },
            { action: "Novo quadro", keys: [["Mod", "Shift", "N"]] },
            { action: "Nova nota", keys: [["N"]] },
            { action: "Nova coluna", keys: [["Mod", "Shift", "K"]] },
            { action: "Salvar agora", keys: [["Mod", "S"]] },
            { action: "Enquadrar quadro", keys: [["Shift", "1"]] },
          ],
        },
        {
          kind: "text",
          text: "A lista completa, incluindo o editor de desenho, está na página **Atalhos**.",
        },
      ],
    },
    {
      id: "proximos-passos",
      title: "Próximos passos",
      blocks: [
        {
          kind: "list",
          items: [
            "Conheça todos os elementos e fluxos em **Funcionalidades**.",
            "Traga um cofre do Obsidian em **Importar do Obsidian**.",
            "Entenda autosave, backups e privacidade em **Dados e privacidade**.",
          ],
        },
        {
          kind: "note",
          text: "A documentação completa também está no repositório, em `docs/`; o site resume os mesmos guias.",
        },
      ],
    },
  ],
};

const DATA_PRIVACY_PAGE: DocPage = {
  id: "dados-privacidade",
  title: "Dados e privacidade",
  shortTitle: "Dados e privacidade",
  icon: ShieldCheck,
  file: "DATA-AND-PRIVACY.md",
  summary:
    "Onde ficam quadros e anexos, como funcionam autosave e backups, o que sai da máquina e como remover seus dados.",
  sections: [
    {
      id: "onde-ficam",
      title: "Onde ficam os dados",
      blocks: [
        {
          kind: "text",
          text: "O EliasNote é local-first: quadros, anexos, configurações e backups ficam no seu dispositivo. Não há conta, servidor de sincronização nem telemetria.",
        },
        {
          kind: "table",
          columns: ["Plataforma", "Pasta de dados"],
          rows: [
            ["Windows", "`%APPDATA%\\com.eliasnote.desktop\\`"],
            ["macOS", "`~/Library/Application Support/com.eliasnote.desktop/`"],
            ["Linux", "`~/.local/share/com.eliasnote.desktop/`"],
            ["Navegador", "IndexedDB `eliasnote`"],
          ],
        },
        {
          kind: "list",
          items: [
            "O SQLite guarda documentos, configurações e snapshots; os bytes dos anexos ficam em `attachments/`.",
            "No navegador, as object stores são `documents`, `attachments` e `backups`.",
          ],
        },
      ],
    },
    {
      id: "autosave-e-backups",
      title: "Autosave e backups",
      blocks: [
        {
          kind: "list",
          items: [
            "O autosave grava apenas os quadros alterados, com debounce padrão de 700 ms.",
            "Backups manuais ficam em **Backups** (`Mod+Shift+B`); os automáticos usam intervalo e retenção configuráveis.",
            "Restaurar substitui o estado atual e limpa o histórico: não há undo automático.",
            "Para levar tudo para outra máquina, feche o app e copie a pasta de dados inteira.",
          ],
        },
        {
          kind: "note",
          tone: "warning",
          text: "Snapshots e exportações JSON não incluem os bytes dos anexos. Guarde a pasta `attachments/` junto do backup.",
        },
      ],
    },
    {
      id: "privacidade-e-rede",
      title: "Privacidade e rede",
      blocks: [
        {
          kind: "list",
          items: [
            "Nenhum quadro, anexo ou comentário é enviado a servidores.",
            "O app consulta a API de releases do GitHub ao abrir e a cada 6 horas.",
            "Links externos só são abertos quando você clica; a importação do Obsidian é totalmente local.",
          ],
        },
        {
          kind: "table",
          columns: ["Chamada", "Quando acontece"],
          rows: [
            ["API de releases do GitHub", "Ao abrir e a cada 6 horas"],
            ["Download do instalador", "Ao clicar em **Atualizar**"],
            ["Link externo", "Ao abrir um link no canvas"],
          ],
        },
      ],
    },
    {
      id: "apagar-e-recuperar",
      title: "Apagar e recuperar",
      blocks: [
        {
          kind: "list",
          items: [
            "Feche o app antes de copiar, mover ou apagar a pasta de dados.",
            "O desinstalador do Windows preserva `%APPDATA%` por padrão, com opção explícita de apagar os dados.",
            "No navegador, limpe os dados do site; não há botão universal de “apagar tudo”.",
          ],
        },
        {
          kind: "text",
          text: "Para falhas de gravação, restauração ou anexos ausentes, consulte **Solução de problemas**.",
        },
      ],
    },
  ],
};

const CLOUD_PAGE: DocPage = {
  id: "nuvem",
  title: "Backup e nuvem externa",
  shortTitle: "Backup e nuvem",
  icon: Cloud,
  file: "CLOUD.md",
  summary:
    "Tutorial para guardar e levar seus quadros com Google Drive, OneDrive, Dropbox ou um repositório Git — com cuidados de SQLite, anexos e o app web.",
  sections: [
    {
      id: "como-funciona",
      title: "Como funciona",
      blocks: [
        {
          kind: "text",
          text: "O EliasNote não tem nuvem própria nem sincronização automática entre dispositivos: os dados ficam locais (SQLite no desktop, IndexedDB no navegador). Para usar Google Drive, OneDrive, Dropbox ou Git como backup, quem move os arquivos é o serviço ou um script — o app não se conecta a essas contas.",
        },
        {
          kind: "list",
          items: [
            "No desktop, a pasta de dados reúne `eliasnote.sqlite3` (quadros, configurações e backups) e `attachments/` (bytes dos anexos).",
            "Exportações JSON e Markdown não incluem os anexos; PNG e PDF são imagens do quadro, não backups editáveis.",
            "No app web, os dados ficam no IndexedDB daquele navegador e perfil; use exportar/importar JSON.",
          ],
        },
        {
          kind: "note",
          tone: "warning",
          text: "Evite abrir a mesma pasta sincronizada em dois dispositivos ao mesmo tempo. SQLite com WAL, disputas de arquivo e sincronização em tempo real podem gerar conflitos ou corromper o banco.",
        },
      ],
    },
    {
      id: "drive-e-similares",
      title: "Google Drive, OneDrive, Dropbox e iCloud",
      blocks: [
        { kind: "text", text: "**Método recomendado: cópia com o app fechado**" },
        {
          kind: "list",
          ordered: true,
          items: [
            "Instale o cliente do serviço (Drive para desktop, OneDrive, Dropbox ou iCloud Drive) e escolha uma pasta local sincronizada.",
            "Feche o EliasNote e confirme que ele não está aberto em outra máquina.",
            "Copie a pasta de dados inteira (`%APPDATA%\\com.eliasnote.desktop\\` no Windows, `~/Library/Application Support/com.eliasnote.desktop/` no macOS, `~/.local/share/com.eliasnote.desktop/` no Linux) para uma subpasta datada, como `EliasNote/backups/2026-12-19/`.",
            "Abra o app e espere o envio terminar. Repita antes de atualizações e mantenha várias cópias antigas.",
            "Para restaurar: feche o app, substitua a pasta de dados pela cópia desejada e confira no rodapé da sidebar se o armazenamento é SQLite.",
          ],
        },
        { kind: "text", text: "**Pasta de dados ao vivo na nuvem (avançado)**" },
        {
          kind: "text",
          text: "Para manter o banco dentro da pasta sincronizada, mova a pasta de dados e crie um link no caminho original. Prefira clientes em modo espelho/offline: arquivos sob demanda podem atrasar a gravação do SQLite.",
        },
        { kind: "code", title: "Windows (Prompt de Comando, app fechado)", code: CLOUD_WINDOWS_LINK },
        { kind: "code", title: "macOS / Linux (terminal, app fechado)", code: CLOUD_MAC_LINUX_LINK },
        {
          kind: "note",
          tone: "warning",
          text: "No modo ao vivo, use **um dispositivo por vez**: espere a sincronização terminar antes de abrir em outra máquina e desconfie de arquivos de conflito. Na dúvida, use o backup por cópia.",
        },
      ],
    },
    {
      id: "git",
      title: "Repositório Git (versionado)",
      blocks: [
        {
          kind: "text",
          text: "Um repositório **privado** no GitHub, GitLab ou Bitbucket guarda histórico versionado. O banco SQLite é binário: versione cópias datadas com o app fechado e nunca faça commit com o app aberto em outra máquina.",
        },
        { kind: "text", text: "**Backup completo versionado**" },
        {
          kind: "list",
          ordered: true,
          items: [
            "Crie um repositório privado e clone-o em uma pasta local, por exemplo `C:\\Backups\\eliasnote-backup`.",
            "Use um script que copie a pasta de dados para `snapshots/AAAA-MM-DD/` e faça commit e push.",
            "Ignore `*.sqlite3-wal` e `*.sqlite3-shm` no `.gitignore`; se quiser, versione só as exportações JSON/Markdown.",
          ],
        },
        { kind: "code", title: "PowerShell (Windows)", code: CLOUD_GIT_POWERSHELL },
        { kind: "code", title: "Bash (macOS/Linux)", code: CLOUD_GIT_BASH },
        {
          kind: "text",
          text: "**Alternativa leve (sem anexos):** exporte o workspace em **Configurações → Dados → Exportar workspace** e salve o JSON em `exports/`. O Git mostra o histórico do texto, mas anexos precisam ser reanexados manualmente.",
        },
        {
          kind: "note",
          tone: "warning",
          text: "Repositório privado não é criptografia: o provedor consegue ler o que for enviado. Nunca commite tokens ou senhas e, para dados sensíveis, prefira um provedor confiável ou criptografe o backup antes.",
        },
      ],
    },
    {
      id: "app-web",
      title: "App web",
      blocks: [
        {
          kind: "text",
          text: "O app web em `app.eliasnote.nattohen.dev` não acessa a pasta de dados nem o sistema de arquivos: os quadros ficam no IndexedDB daquele navegador e perfil.",
        },
        {
          kind: "list",
          ordered: true,
          items: [
            "Em **Configurações → Dados → Exportar workspace** (ou no menu de exportação do quadro), salve os arquivos JSON/Markdown em Downloads.",
            "Mova os arquivos para a pasta do Drive/OneDrive/Dropbox ou para o repositório Git.",
            "Em outro navegador ou máquina, use **Importar arquivo** para carregar o JSON e reanexe imagens e vídeos manualmente.",
          ],
        },
        {
          kind: "note",
          text: "Limpar os dados do site no navegador apaga o IndexedDB. Exporte o workspace antes.",
        },
      ],
    },
    {
      id: "comparacao-e-restauracao",
      title: "Qual método escolher e como restaurar",
      blocks: [
        {
          kind: "table",
          columns: ["Método", "Inclui anexos", "Automático", "Risco", "Quando usar"],
          rows: [
            ["Cópia para Drive/OneDrive/Dropbox", "Sim", "Manual ou agendada", "Baixo", "Backup recomendado, com o app fechado"],
            ["Pasta ao vivo na nuvem (link)", "Sim", "Sim (cliente da nuvem)", "Médio/alto com dois dispositivos", "Uma máquina por vez, arquivos sempre locais"],
            ["Repositório Git privado", "Sim", "Script", "Baixo", "Histórico versionado e restauração pontual"],
            ["Exportar JSON/Markdown", "Não", "Manual", "Baixo", "Texto, migração e app web"],
          ],
        },
        { kind: "text", text: "**Para restaurar um backup completo:**" },
        {
          kind: "list",
          ordered: true,
          items: [
            "Feche o EliasNote em todas as máquinas.",
            "Guarde a pasta de dados atual como segurança e substitua o conteúdo pela cópia ou snapshot desejado.",
            "Abra o app e confirme no rodapé da sidebar que o armazenamento é SQLite e que quadros e anexos aparecem.",
            "Se o app não abrir com a cópia, feche-o e volte à pasta anterior; tente um backup mais antigo.",
          ],
        },
        {
          kind: "text",
          text: "O EliasNote continua local-first: não há criptografia ponta a ponta nem sincronização bidirecional embutidas. Quem move e guarda os arquivos é o serviço externo que você escolher.",
        },
      ],
    },
  ],
};

const TROUBLESHOOTING_PAGE: DocPage = {
  id: "solucao-problemas",
  title: "Solução de problemas",
  shortTitle: "Solução de problemas",
  icon: LifeBuoy,
  file: "TROUBLESHOOTING.md",
  summary:
    "Sintomas e correções por área: instalação, canvas, notas, importação, dados, atualização e diagnóstico.",
  sections: [
    {
      id: "instalacao-e-abertura",
      title: "Instalação e abertura",
      blocks: [
        {
          kind: "list",
          items: [
            "**Instalador não abre no Windows:** baixe novamente e confirme **Mais informações → Executar assim mesmo**.",
            "**App em branco:** instale/repare o WebView2 e confira o console em desenvolvimento.",
            "**macOS diz que o app está danificado:** remova a quarentena com `xattr -dr com.apple.quarantine`.",
            "**Linux não inicia:** dê `chmod +x` no AppImage e instale as dependências do WebKitGTK.",
          ],
        },
      ],
    },
    {
      id: "canvas-e-notas",
      title: "Canvas e notas",
      blocks: [
        {
          kind: "list",
          items: [
            "**Atalhos de uma letra não funcionam:** o foco está em um campo de texto; clique no canvas ou pressione `Esc`.",
            "**Painel não move os elementos:** o comportamento é intencional; só entram os elementos totalmente contidos.",
            "**Ortografia não aparece:** clique com o botão direito dentro do texto da nota, não no cartão.",
            "**Marcação não some:** ela aparece na linha ativa e é ocultada apenas fora dela.",
          ],
        },
      ],
    },
    {
      id: "importacao-e-exportacao",
      title: "Importação e exportação",
      blocks: [
        {
          kind: "list",
          items: [
            "**Nada foi encontrado no cofre:** selecione a raiz que contém os `.md`.",
            "**Faltam imagens:** use `![[...]]` ou caminhos relativos válidos; ative os anexos não referenciados.",
            "**JSON importa sem imagens:** o JSON não embute anexos; reimporte os arquivos.",
            "**PNG em branco:** enquadre o quadro e tente novamente com escala 2x.",
          ],
        },
      ],
    },
    {
      id: "dados-e-backups",
      title: "Dados e backups",
      blocks: [
        {
          kind: "list",
          items: [
            "**Falha ao salvar:** verifique espaço em disco, permissões e outra instância aberta.",
            "**Backup não restaura anexos:** mantenha a pasta `attachments/` junto do backup.",
            "**Restauração substituiu o estado:** o histórico é limpo; escolha um snapshot anterior.",
          ],
        },
      ],
    },
    {
      id: "atualizacao-e-release",
      title: "Atualização e release",
      blocks: [
        {
          kind: "list",
          items: [
            "**Botão Atualizar não aparece:** a versão é a mais recente ou a API do GitHub está indisponível.",
            "**Download falha:** confirme `curl`, conexão com o GitHub e espaço em disco.",
            "**Release sem instalador:** veja o job `build` e use **Re-run failed jobs**.",
          ],
        },
      ],
    },
    {
      id: "diagnostico",
      title: "Diagnóstico",
      blocks: [
        {
          kind: "list",
          items: [
            "Confira o rodapé da sidebar para ver o armazenamento e o estado do autosave.",
            "Abra o console do WebView em desenvolvimento para erros de CSP ou comandos `invoke`.",
            "Inclua sistema, versão, passos e mensagem de erro ao abrir uma issue.",
          ],
        },
        {
          kind: "code",
          title: "terminal",
          code: `npm run typecheck
npm test
npm run build`,
        },
      ],
    },
  ],
};

const FEATURES_PAGE: DocPage = {
  id: "funcionalidades",
  title: "Funcionalidades",
  shortTitle: "Funcionalidades",
  icon: LayoutGrid,
  file: "FEATURES.md",
  summary:
    "O inventário completo do que já está pronto: canvas, elementos, desenho nativo, notas com live preview, organização, busca, produtividade e limites declarados.",
  sections: [
    {
      id: "canvas-e-organizacao",
      title: "Canvas e organização",
      hint: "features/canvas",
      blocks: [
        {
          kind: "list",
          items: [
            "Canvas infinito com pan por roda do mouse, trackpad, botão do meio, ferramenta mão ou barra de espaço.",
            "Zoom por `Ctrl/Cmd + roda`, pinch, botões, menu de porcentagem (25%–200%) e atalhos.",
            "Enquadrar quadro (`Shift+1`), zoom 100% (`Ctrl/Cmd+0`), minimapa clicável e arrastável.",
            "Encaixe opcional em grade com tamanhos 8/16/24/32 px.",
            "Seleção múltipla por arraste, Shift+clique, `Ctrl/Cmd+A`, mover com setas (Shift = 10 px), guias inteligentes de alinhamento estilo Figma/Photoshop com encaixe ao arrastar/redimensionar (`Ctrl/Cmd` desativa) e alinhadores no inspector.",
            "Conectores com seleção múltipla por Shift/Ctrl/Cmd+clique ou caixa de seleção; o inspector edita forma, cor, tracejado e setas em lote e o atalho Delete remove todos.",
            "Duplicar, trazer para frente, enviar para trás, bloquear, ocultar e excluir com desfazer.",
            "Mover ou copiar a seleção para outro quadro pelo menu de contexto: colunas vão com os itens, subquadros acompanham o cartão e o conteúdo entra centralizado no destino.",
            "Arraste a seleção até um cartão de quadro no canvas ou até a linha do quadro na árvore lateral para mover (segure `Alt` no canvas para copiar); o destino reage ao arraste e pulsa ao receber os elementos.",
            "Duplo clique em área vazia cria uma nota; duplo clique em um elemento abre o editor correspondente.",
            "Arraste arquivos do sistema para o canvas: imagens, vídeos, arquivos, Markdown (vira nota), `.excalidraw` (vira desenho) e JSON (importa elementos).",
            "Arraste imagens/arquivos para uma **nota**: o anexo é salvo localmente, a miniatura aparece dentro do cartão e o elemento fica ao lado com referência bidirecional.",
            "Arraste arquivos para um **quadro aninhado**: eles entram diretamente no quadro filho (com aviso), sem duplicar no quadro atual.",
          ],
        },
      ],
    },
    {
      id: "elementos",
      title: "Elementos",
      hint: "core/domain/nodes",
      blocks: [
        {
          kind: "table",
          columns: ["Elemento", "Recursos"],
          caption: "Tipos de nós do EliasNote e o que cada um oferece",
          rows: [
            ["Nota", "Markdown com edição ao vivo, barra de formatação, cor do texto, título e correção ortográfica nativa; o botão de expandir abre a nota em um editor grande"],
            ["Texto", "Texto livre direto no canvas, sem cartão: duplo clique escreve, cresce com o conteúdo e aceita cores"],
            ["Cartão", "Título, descrição, etiqueta e cores"],
            ["Tarefa", "Concluir, prioridade, prazo, Enter cria a próxima tarefa"],
            ["Checklist", "Itens editáveis, progresso, adicionar/remover, concluir"],
            ["Imagem / Vídeo", "Anexo local, legenda, preenchimento/conter, lightbox"],
            ["Arquivo", "Nome, tipo, tamanho, download"],
            ["Link", "Título, descrição, URL e abertura no navegador padrão"],
            ["Quadro", "Subquadro real, estatísticas, prévia colorida e abertura em aba"],
            ["Coluna", "Filhos arrastáveis, recolher, redimensionar, menu de criação rápida"],
            ["Painel", "Fundo colorido independente, sempre atrás dos elementos; mover o painel move os elementos totalmente dentro dele"],
            ["Comentário", "Autor local, resolução, respostas e painel dedicado"],
            ["Desenho", "Editor nativo em SVG por padrão, com prévia vetorial e exportação PNG/SVG/PDF; cenas Excalidraw antigas continuam editáveis"],
            [
              "Desenho em nota",
              "Vincule um desenho à nota (botão de caneta no cabeçalho da nota); as miniaturas aparecem dentro do cartão e abrem o editor",
            ],
            [
              "Paleta",
              "Cores com hexadecimal e nome editáveis, seletor de cor em cada amostra, adição e remoção de cores, cópia de um tom ou da paleta inteira e exportação em Markdown",
            ],
            [
              "Tabela",
              "Colunas e linhas editáveis inline, adicionar e remover linhas e colunas, cópia em TSV e exportação em Markdown",
            ],
          ],
        },
      ],
    },
    {
      id: "desenho",
      title: "Desenho",
      hint: "features/drawing",
      blocks: [
        {
          kind: "list",
          items: [
            "O editor nativo do app abre em tela cheia por duplo clique, botão do nó ou atalho `D`.",
            "Ferramentas: selecionar, mover tela, caneta, linha, seta, retângulo, elipse, losango, texto, borracha e inserção de imagens.",
            "Estilo: cor do traço, preenchimento, espessura, tracejado, opacidade, tamanho do texto e cor de fundo; aplique à seleção.",
            "Seleção com clique/Shift+clique ou caixa de seleção no vazio; arraste para mover e use as alças para redimensionar (`Shift` mantém a proporção; linhas e setas têm alças nas pontas).",
            "Imagens: cole do clipboard com `Mod+V`, use **Inserir imagem** ou arraste e solte arquivos raster (PNG, JPEG, WebP, GIF, BMP ou AVIF); elas ficam embutidas, são redimensionáveis e saem nas exportações.",
            "Camadas: `]` traz a seleção para frente e `[` envia para trás; `Mod+C`/`Mod+X`/`Mod+V` copiam, cortam e colam elementos, texto ou imagem; `Delete` apaga, `Mod+D` duplica e `Mod+A` seleciona tudo.",
            "Texto com tamanho ajustável na barra (Pequeno a Título) e `Shift+Enter` para quebrar linha.",
            "Zoom/pan por roda, `Mod+roda`, botões e `1`/`?` para enquadrar; histórico próprio com `Mod+Z`/`Mod+Shift+Z` (uma edição de texto ou arraste conta como uma entrada).",
            "Salvamento automático com debounce e prévia vetorial no canvas; exportação PNG, SVG e PDF, inclusive com imagens embutidas.",
            "Cenas Excalidraw antigas e arquivos `.excalidraw` importados continuam no editor Excalidraw, com biblioteca local e exportação.",
            "**Mesclagem de cenas** pelo menu **Cena**: clipboard, arquivo `.excalidraw` ou outro desenho do workspace, com remapeamento de IDs, bindings, grupos e imagens.",
            "Cada desenho guarda em `drawingEngine` qual editor usar; o editor nativo oferece **Abrir no Excalidraw**.",
          ],
        },
      ],
    },
    {
      id: "quadros-workspaces-abas",
      title: "Quadros, workspaces e abas",
      blocks: [
        {
          kind: "list",
          items: [
            "Múltiplos workspaces com criação, renomeação e exclusão.",
            "Árvore lateral com expansão, arraste para aninhar, mover para a raiz, renomear, duplicar e excluir.",
            "Abas independentes por quadro, com fechamento por botão, clique do meio e `Ctrl/Cmd+W`.",
            "Subquadros recursivos criados pela barra, pelo inspector, pela árvore ou pelo atalho.",
          ],
        },
      ],
    },
    {
      id: "busca-e-referencias",
      title: "Busca e referências",
      hint: "core/search",
      blocks: [
        {
          kind: "list",
          items: [
            "Busca global em todos os workspaces com pontuação por campo e filtros por tipo.",
            "Resultados mostram trecho, tipo e caminho do quadro; Enter abre e centraliza o elemento.",
            "Painel de tarefas (`Ctrl/Cmd+Shift+P`) reúne tarefas de todos os quadros, com prazos, prioridade, filtros e abertura no canvas.",
            "Auto-layout de diagramas: com conectores entre os elementos selecionados, organize em árvore ou mapa mental pelo menu de contexto ou inspector; um elemento selecionado vira a raiz.",
            "Etiquetas editáveis no inspector, com sugestões do quadro, e filtro por etiqueta no canvas; o filtro é uma visão temporária e não altera os dados.",
            "Modo apresentação (`Ctrl/Cmd+Shift+F`) esconde a interface, enquadra o quadro e navega pela árvore do workspace sem editar nada.",
            "Referências bidirecionais: adicione quadros ou elementos em `Refs`; backlinks listam quem aponta para o item atual.",
          ],
        },
      ],
    },
    {
      id: "produtividade",
      title: "Produtividade",
      blocks: [
        {
          kind: "list",
          items: [
            "Undo/redo com agrupamento inteligente; `Ctrl/Cmd+Z` e `Ctrl/Cmd+Shift+Z` (ou `Ctrl+Y`).",
            "Templates embutidos: brainstorm, projeto, kanban, ata de reunião, pesquisa, moodboard, semana, roteiro e retrospectiva.",
            "Salvar o quadro atual como modelo reutilizável (payload serializável, persiste entre sessões).",
            "Exportação PNG/PDF do quadro inteiro com enquadramento automático e restauração do zoom.",
            "Exportação Markdown (colunas, tarefas, notas) e JSON (backup reimportável).",
            "Importação de JSON de quadro/workspace/fragmento, Markdown, `.excalidraw` e anexos.",
            "Importação de cofre Obsidian: hierarquia de pastas em quadros, notas com frontmatter/tags, wiki-links clicáveis com referências, anexos locais, `.canvas` (texto, links, arquivos, grupos e arestas) e `.excalidraw`.",
          ],
        },
      ],
    },
    {
      id: "obsidian",
      title: "Obsidian",
      hint: "core/import",
      blocks: [
        {
          kind: "text",
          text: "O menu **Arquivo → Cofre do Obsidian** (ou **Importar → Importar cofre do Obsidian**) cria um workspace novo a partir de uma pasta de cofre, sem modificar o original. No desktop, usa o seletor nativo de pastas; tudo roda localmente e a importação inteira é uma única entrada de undo.",
        },
        {
          kind: "list",
          items: [
            "Pastas viram quadros aninhados; notas viram notas Markdown posicionadas em grade.",
            "`[[Nota]]`, `[[Nota|alias]]` e `[[Nota#Título]]` viram links internos clicáveis + referências bidirecionais.",
            "`![[imagem]]`, links Markdown relativos e anexos são salvos localmente e viram nós de mídia referenciados.",
            "`.canvas` vira um subquadro com nós e conectores; grupos viram colunas.",
            "`.excalidraw` vira desenho editável.",
            "Limitações: plugins/temas/Dataview não são executados, transclusões viram links, grupos reorganizam os itens.",
          ],
        },
      ],
    },
    {
      id: "dados-e-configuracoes",
      title: "Dados e configurações",
      hint: "core/persistence",
      blocks: [
        {
          kind: "list",
          items: [
            "Visual inspirado no Milanote: canvas cinza neutro, cartões brancos, notas coloridas sem cabeçalho, quadros em tiles coloridos, colunas transparentes, conectores finos com rótulos escuros e cantos retos em toda a interface.",
            "Autosave incremental com indicador de status, armazenamento identificado (SQLite/IndexedDB).",
            "Backups automáticos por intervalo configurável e manuais, com retenção e restauração.",
            "Tema claro/escuro/sistema, cor de destaque, textura do canvas, densidade, escala de UI, sombra dos elementos, minimapa, rótulos de conectores e idioma da interface (português, inglês, espanhol e chinês).",
            "Atalhos totalmente remapeáveis com detecção de conflitos e restauração dos padrões.",
            "Anexos locais, armazenamento por dispositivo, nenhum upload.",
          ],
        },
      ],
    },
    {
      id: "limites-conhecidos",
      title: "Limites conhecidos",
      blocks: [
        {
          kind: "note",
          tone: "warning",
          text: "Transparência faz parte da documentação. Se um destes pontos for bloqueante para o seu fluxo, abra uma issue descrevendo o caso de uso.",
        },
        {
          kind: "list",
          items: [
            "Não há autenticação, colaboração, servidor ou sincronização (por design).",
            "Links abrem no navegador padrão; o conteúdo do app permanece offline.",
            "O editor Excalidraw carrega sob demanda (~4,6 MB comprimido) na primeira abertura.",
            "A exportação de imagem captura a área enquadrada do canvas; para quadros muito grandes use escala 2x/3x.",
            "O histórico de undo/redo é por sessão e não é persistido.",
          ],
        },
      ],
    },
  ],
};

const SHORTCUTS_PAGE: DocPage = {
  id: "atalhos",
  title: "Atalhos",
  shortTitle: "Atalhos",
  icon: Keyboard,
  file: "SHORTCUTS.md",
  summary:
    "Todos os atalhos do app por contexto — navegação, criação, canvas, editor de desenho e arquivo — com observações sobre remapeamento.",
  sections: [
    {
      id: "navegacao",
      title: "Navegação",
      blocks: [
        {
          kind: "shortcuts",
          items: [
            { action: "Busca global", keys: [["Mod", "K"]] },
            { action: "Painel de tarefas", keys: [["Mod", "Shift", "P"]] },
            { action: "Modo apresentação", keys: [["Mod", "Shift", "F"]] },
            { action: "Abrir/entrar no quadro selecionado", keys: [["Mod", "Enter"]] },
            { action: "Fechar aba", keys: [["Mod", "W"]] },
            { action: "Próxima aba", keys: [["Mod", "Tab"]] },
            { action: "Alternar barra lateral", keys: [["Mod", "B"]] },
            { action: "Alternar inspector", keys: [["Mod", "Shift", "I"]] },
            { action: "Alternar tema", keys: [["Mod", "Shift", "L"]] },
          ],
        },
      ],
    },
    {
      id: "criacao",
      title: "Criação",
      blocks: [
        {
          kind: "shortcuts",
          items: [
            { action: "Nova nota", keys: [["N"]] },
            { action: "Novo texto livre", keys: [["Shift", "T"]] },
            { action: "Novo cartão", keys: [["C"]] },
            { action: "Nova tarefa", keys: [["T"]] },
            { action: "Novo checklist", keys: [["L"]] },
            { action: "Nova coluna", keys: [["Mod", "Shift", "K"]] },
            { action: "Novo quadro", keys: [["Mod", "Shift", "N"]] },
            { action: "Novo desenho", keys: [["D"]] },
            { action: "Nova paleta", keys: [["P"]] },
            { action: "Nova tabela", keys: [["B"]] },
            { action: "Novo comentário", keys: [["M"]] },
            { action: "Novo subquadro na árvore", keys: [["Menu do quadro", "Novo subquadro"]] },
          ],
        },
      ],
    },
    {
      id: "canvas",
      title: "Canvas",
      blocks: [
        {
          kind: "shortcuts",
          items: [
            { action: "Ferramenta seleção", keys: [["V"]] },
            { action: "Ferramenta mão", keys: [["H"]] },
            { action: "Ferramenta conector", keys: [["R"]] },
            { action: "Mover seleção (1 px)", keys: [["Setas"]] },
            { action: "Mover seleção (10 px)", keys: [["Shift", "Setas"]] },
            { action: "Duplicar", keys: [["Mod", "D"]] },
            { action: "Excluir", keys: [["Delete"], ["Backspace"]] },
            { action: "Selecionar tudo", keys: [["Mod", "A"]] },
            { action: "Desfazer", keys: [["Mod", "Z"]] },
            { action: "Refazer", keys: [["Mod", "Shift", "Z"], ["Ctrl", "Y"]] },
            { action: "Zoom +", keys: [["Mod", "="]] },
            { action: "Zoom −", keys: [["Mod", "−"]] },
            { action: "Zoom 100%", keys: [["Mod", "0"]] },
            { action: "Enquadrar quadro", keys: [["Shift", "1"]] },
            { action: "Sair de ferramenta / fechar editor", keys: [["Esc"]] },
          ],
        },
      ],
    },
    {
      id: "desenho-nativo",
      title: "Editor de desenho nativo",
      blocks: [
        {
          kind: "shortcuts",
          items: [
            { action: "Selecionar", keys: [["V"]] },
            { action: "Mover tela", keys: [["H"]] },
            { action: "Caneta", keys: [["P"]] },
            { action: "Linha", keys: [["L"]] },
            { action: "Seta", keys: [["A"]] },
            { action: "Retângulo", keys: [["R"]] },
            { action: "Elipse", keys: [["O"]] },
            { action: "Losango", keys: [["D"]] },
            { action: "Texto", keys: [["T"]] },
            { action: "Borracha", keys: [["E"]] },
            { action: "Mover seleção (1 px / 10 px)", keys: [["Setas"], ["Shift", "Setas"]] },
            { action: "Redimensionar seleção", keys: [["Alças"], ["Shift", "mantém proporção"]] },
            { action: "Copiar / cortar / colar", keys: [["Mod", "C"], ["Mod", "X"], ["Mod", "V"]] },
            { action: "Selecionar tudo", keys: [["Mod", "A"]] },
            { action: "Trazer para frente / enviar para trás", keys: [["]"], ["["]] },
          ],
        },
        {
          kind: "note",
          text: "`Delete` apaga a seleção, `Mod+D` duplica, `Mod+Z`/`Mod+Shift+Z` desfazem e refazem, e `1` ou `?` enquadram o desenho. `Shift+Enter` quebra linha no texto; `Shift` ao desenhar trava ângulos em 15° e cria quadrados/círculos. `Mod+V` cola imagens do clipboard ou texto; `Esc` sai da seleção e fecha o editor quando não há seleção.",
        },
      ],
    },
    {
      id: "arquivo",
      title: "Arquivo",
      blocks: [
        {
          kind: "shortcuts",
          items: [
            { action: "Salvar agora", keys: [["Mod", "S"]] },
            { action: "Exportar quadro", keys: [["Mod", "Shift", "E"]] },
            { action: "Modelos", keys: [["Mod", "Shift", "T"]] },
            { action: "Backups", keys: [["Mod", "Shift", "B"]] },
            { action: "Configurações", keys: [["Mod", ","]] },
          ],
        },
      ],
    },
    {
      id: "observacoes",
      title: "Observações",
      blocks: [
        {
          kind: "text",
          text: "`Mod` representa `Ctrl` no Windows/Linux e `⌘` no macOS. Atalhos globais podem ser remapeados em **Configurações → Atalhos**, com detecção de conflitos e restauração dos padrões; os atalhos internos do editor de desenho e do Excalidraw são fixos.",
        },
        {
          kind: "list",
          items: [
            "Atalhos de uma letra são ignorados enquanto você digita em campos de texto.",
            "Combinações com `Mod` continuam ativas para desfazer, salvar e buscar.",
            "No navegador, alguns atalhos do sistema (como `Ctrl+W` e `Ctrl+Tab`) podem ser interceptados. No app Tauri eles funcionam normalmente.",
          ],
        },
      ],
    },
  ],
};

const OBSIDIAN_PAGE: DocPage = {
  id: "obsidian",
  title: "Importar cofre do Obsidian",
  shortTitle: "Obsidian",
  icon: FolderTree,
  file: "OBSIDIAN.md",
  summary:
    "Como transformar um cofre inteiro em um workspace novo: o que é convertido, como a organização é gerada, limites e privacidade.",
  sections: [
    {
      id: "como-usar",
      title: "Como usar",
      blocks: [
        {
          kind: "text",
          text: "O EliasNote importa um cofre (vault) do Obsidian como um **workspace novo**, sem alterar o cofre original e sem enviar nada para a internet. Toda a leitura acontece na sua máquina.",
        },
        {
          kind: "list",
          ordered: true,
          items: [
            "Abra o menu **Arquivo (⋯) → Cofre do Obsidian**, ou **Importar → Importar cofre do Obsidian**.",
            "Selecione a **pasta raiz** do cofre. No desktop o seletor nativo de pastas do sistema é aberto; no navegador, use o seletor de pasta do próprio navegador.",
            "Confira o resumo (notas, pastas, canvas, desenhos e anexos), ajuste o nome do workspace e escolha se deseja importar anexos não referenciados.",
            "Clique em **Importar cofre**. O EliasNote abre o quadro raiz do novo workspace.",
          ],
        },
        {
          kind: "note",
          text: "Há um cofre de exemplo em examples/obsidian-vault no repositório para testar o fluxo inteiro.",
        },
        {
          kind: "text",
          text: "Depois de importar um `.excalidraw` do cofre, ele vira um nó de desenho. Para reaproveitar essa cena em outro desenho, abra o desenho de destino, use **Cena → Mesclar desenho do workspace** e escolha o desenho importado. Também é possível usar **Cena → Colar cena do clipboard** ou importar o arquivo `.excalidraw` diretamente no editor.",
        },
        {
          kind: "text",
          text: "A importação é uma única operação no histórico: `Ctrl/Cmd + Z` desfaz o workspace inteiro. O cofre no disco não é modificado.",
        },
      ],
    },
    {
      id: "o-que-e-convertido",
      title: "O que é convertido",
      hint: "obsidianParser.ts · obsidianPlan.ts",
      blocks: [
        {
          kind: "table",
          columns: ["Obsidian", "EliasNote"],
          caption: "Equivalência entre os elementos do cofre e o resultado no workspace",
          rows: [
            ["Pastas", "Quadros aninhados (a raiz vira o quadro inicial; cada subpasta vira um subquadro)"],
            ["Notas `.md`", "Notas Markdown com título, conteúdo, frontmatter de tags/aliases e tarefas"],
            ["`[[Nota]]` / `[[Nota|alias]]`", "Link interno clicável (`eliasnote://node/...`) + referência bidirecional"],
            ["`[[Nota#Título]]`", "Link interno com o trecho no título do link e referência para a nota"],
            ["`![[imagem.png]]`", "Anexo local + nó de imagem/vídeo/arquivo no quadro, referenciado pela nota"],
            ["`[[arquivo.pdf]]`", "Anexo local + nó de arquivo"],
            ["`[[Quadro.canvas]]`", "Link para o quadro importado do canvas"],
            ["`[[desenho.excalidraw]]`", "Link para o nó de desenho Excalidraw"],
            [
              "Links Markdown relativos (`[Nota](Pasta/Nota.md)`, `![](img.png)`)",
              "Convertidos para links internos/anexos quando o alvo existe no cofre",
            ],
            [".canvas", "Quadro próprio com notas, links, imagens, grupos e conectores"],
            [".excalidraw", "Nó de desenho editável (mesma cena)"],
            ["Imagens, vídeos e arquivos", "Anexos locais; a referência vira nó de mídia"],
            ["Canvas `group`", "Coluna com os elementos contidos no grupo (reorganizados verticalmente)"],
            [
              "Cores do canvas (1–6)",
              "Paleta de cores do EliasNote (rosa, areia, âmbar, menta, céu, lilás)",
            ],
            ["Arestas do canvas", "Conectores com rótulo, cor e setas conforme `fromEnd`/`toEnd`"],
          ],
        },
      ],
    },
    {
      id: "organizacao-gerada",
      title: "Organização gerada",
      blocks: [
        {
          kind: "list",
          items: [
            "O workspace recebe o nome `Obsidian · <cofre>` (editável).",
            "A raiz do workspace é um quadro com o nome do cofre. Ele contém cartões de quadro para cada pasta de primeiro nível e para canvases da raiz, além das notas que estão na raiz.",
            "Cada pasta tem seu próprio quadro, com subpastas, canvases, notas, desenhos e uma área de anexos à direita.",
            "Notas são posicionadas em uma grade de três colunas; anexos ficam em uma coluna reservada à direita.",
            "Quadros de canvas abrem como subquadros e aparecem como cartões no quadro da pasta.",
          ],
        },
      ],
    },
    {
      id: "limitacoes",
      title: "Limitações conhecidas",
      blocks: [
        {
          kind: "list",
          items: [
            "**Plugins e temas do Obsidian não são executados nem importados** (`.obsidian` é ignorado). Dataview, Templater, metadados de plugins e CSS snippets não têm efeito.",
            "**Dataview e blocos de consulta** entram como texto/código, não como resultados.",
            "**Transclusão** (`![[Nota]]`) vira um link para a nota, não um conteúdo embutido.",
            "**Callouts** do Obsidian são renderizados como citações comuns; HTML é sanitizado.",
            "**Grupos de canvas** viram colunas e os itens são reorganizados verticalmente — a posição original dentro do grupo não é preservada.",
            "Links Markdown com espaços no caminho entre `<...>` podem não ser resolvidos; prefira `[[...]]`.",
            "Nomes de notas repetidos em pastas diferentes podem ser resolvidos pelo caminho mais curto; use `[[Pasta/Nota]]` para desambiguar.",
            "Cofres com mais de **20.000 arquivos** são lidos parcialmente; o app avisa e você pode importar subpastas separadamente.",
            "Arquivos de texto acima de 8 MB são ignorados.",
            "A importação não cria modelos/templates a partir do cofre; use **Modelos → Salvar quadro atual** depois, se quiser.",
          ],
        },
      ],
    },
    {
      id: "privacidade",
      title: "Privacidade",
      blocks: [
        {
          kind: "list",
          items: [
            "A pasta é lida pelo seletor nativo do sistema no desktop (ou `webkitdirectory` no navegador); nada é enviado à rede.",
            "Anexos são copiados para o armazenamento local do EliasNote (SQLite/IndexedDB), mantendo o cofre intacto.",
            "Links internos abrem dentro do app; links externos (`http`, `mailto`) abrem no navegador padrão.",
          ],
        },
      ],
    },
    {
      id: "solucao-de-problemas",
      title: "Solução de problemas",
      blocks: [
        {
          kind: "list",
          items: [
            "**Nada foi encontrado:** confirme que selecionou a pasta que contém os `.md`, não uma pasta acima do cofre.",
            "**Faltam imagens:** verifique se os anexos estão dentro do cofre e se o link usa `![[...]]`/caminho relativo válido. Ative “Anexos não referenciados” para importar imagens sem links.",
            "**Links quebrados:** o app mostra a contagem de links não resolvidos no resumo; eles permanecem como texto.",
            "**Canvas vazio:** o arquivo `.canvas` precisa ser JSON válido no formato JSON Canvas; arquivos inválidos aparecem como ignorados.",
            "**Muitos arquivos:** selecione uma subpasta do cofre e repita a importação; cada importação gera um workspace novo.",
          ],
        },
      ],
    },
  ],
};

const ARCHITECTURE_PAGE: DocPage = {
  id: "arquitetura",
  title: "Arquitetura",
  shortTitle: "Arquitetura",
  icon: Boxes,
  file: "ARCHITECTURE.md",
  summary:
    "Como o app é montado: camadas, domínio (incluindo painéis e desenho nativo), store, renderização do canvas, persistência e backend Tauri.",
  sections: [
    {
      id: "visao-geral",
      title: "Visão geral",
      blocks: [
        {
          kind: "text",
          text: "EliasNote é uma SPA React executada dentro do Tauri 2 (ou em um navegador, em modo de desenvolvimento). A arquitetura é organizada em camadas com dependência unidirecional:",
        },
        {
          kind: "code",
          title: "camadas",
          code: `features/     → componentes e fluxos de UI
core/         → domínio, estado, persistência, busca, exportação
lib/          → utilidades puras (geometria, markdown, atalhos)
components/ui → primitivas visuais`,
        },
        {
          kind: "text",
          text: "Nada em `core/` importa de `features/`. O backend Rust (`src-tauri`) expõe apenas comandos genéricos de documentos, anexos e backups — não conhece o modelo de quadros.",
        },
      ],
    },
    {
      id: "modelo-de-dominio",
      title: "Modelo de domínio",
      hint: "core/domain",
      blocks: [
        {
          kind: "list",
          items: [
            "`Workspace` agrupa quadros. Cada `Board` pertence a um workspace e pode ter um `parentId` (subquadro) e uma lista `childOrder` para a árvore.",
            "`CanvasNode` é um registro tipado com um discriminante `type` e campos opcionais específicos (`content`, `items`, `attachmentId`, `scene`, `references`, etc.). Essa escolha mantém atualizações e migrações simples; as fábricas garantem os campos obrigatórios por tipo.",
            "Colunas não contêm filhos em árvore DOM: os filhos têm `parentId = column.id` e posições recalculadas por `layoutColumnNodes`. O canvas renderiza todos os nós como elementos irmãos, o que simplifica culling, seleção e z-order.",
            "`Connector` referencia elementos (`nodeId`) ou pontos livres. A geometria (`anchorPoint`, `connectorGeometry`) é recalculada no render, então mover um elemento reposiciona a seta automaticamente.",
            "Painéis são um tipo de nó independente (`panel`), sem filhos e renderizados antes de tudo; mover o painel move apenas os nós totalmente contidos.",
            "Referências usam o formato `node:<id>` / `board:<id>`. Backlinks são derivados por varredura (sem índice persistido), com custo linear por consulta.",
          ],
        },
      ],
    },
    {
      id: "estado",
      title: "Estado e slices",
      hint: "core/store · Zustand 5 + Immer",
      blocks: [
        {
          kind: "text",
          text: "O store usa Zustand 5 + middleware Immer e é dividido em slices:",
        },
        {
          kind: "table",
          columns: ["Slice", "Responsabilidade"],
          rows: [
            ["`historySlice`", "`commit`, transações, undo/redo, `beginTransaction`/`endTransaction`"],
            ["`boardSlice`", "workspaces, quadros, abas, árvore, templates, importação"],
            ["`nodeSlice`", "nós, colunas, seleção, conectores, referências, comentários, desenho"],
            ["`uiSlice`", "viewports, canvas size, diálogos, status de salvamento, hidratação"],
            ["`settingsSlice`", "preferências, temas, atalhos remapeáveis"],
          ],
        },
      ],
    },
    {
      id: "historico",
      title: "Histórico de undo/redo",
      hint: "core/store/historySlice",
      blocks: [
        {
          kind: "list",
          items: [
            "`commit(label, recipe, options)` captura os snapshots imutáveis de `boards/workspaces` antes e depois da mutação. Immer garante compartilhamento estrutural, então guardar referências é barato.",
            "Digitação usa `coalesceKey` para fundir alterações consecutivas em uma única entrada (janela de 1,6 s).",
            "Arraste e redimensionamento usam transação: várias mutações silenciosas e uma única entrada ao soltar.",
            "Limite de 80 entradas; undo/redo não são persistidos (histórico por sessão).",
          ],
        },
      ],
    },
    {
      id: "renderizacao",
      title: "Renderização do canvas",
      hint: "core/domain/layout · features/canvas",
      blocks: [
        {
          kind: "list",
          items: [
            "Uma única camada DOM é transformada com `translate(x, y) scale(zoom)`; coordenadas dos nós ficam em unidades do mundo.",
            "`renderOrder` ordena por `z` e insere os filhos imediatamente após a coluna, evitando `z-index` fracionário.",
            "`visibleNodes` faz culling por interseção com o viewport + margem. Com 5.000 elementos, apenas algumas dezenas são montadas (teste dedicado).",
            "`CanvasNodeView` é memoizado e só recebe `node`, `zoom` e flags; arraste/resize usam listeners globais com transação, sem re-render extra por frame além do necessário.",
            "Desenhos nativos usam prévia SVG; cenas Excalidraw usam miniatura PNG. Os editores completos são carregados sob demanda.",
            "Drops de arquivos são roteados por alvo: notas criam anexos e referências; quadros aninhados usam `addNode` com `boardId` e recebem os elementos no quadro filho.",
            "O editor Excalidraw expõe o menu `Cena`, que usa `mergeExcalidrawScenes` para remapear elementos, bindings, grupos e arquivos antes de `updateScene`/`addFiles`.",
          ],
        },
      ],
    },
    {
      id: "importacao-externa",
      title: "Importação externa",
      hint: "core/import",
      blocks: [
        {
          kind: "list",
          items: [
            "`obsidianParser.ts` lê entradas de cofre (`.md`, `.canvas`, `.excalidraw`, anexos), remove `.obsidian`/`.trash`, interpreta frontmatter, tags, wiki-links, links Markdown relativos e resolve destinos por caminho, nome ou alias.",
            "`obsidianPlan.ts` gera um plano com IDs estáveis: quadros por pasta, notas em grade, anexos em área própria, canvas com grupos/arestas e referências já apontando para os IDs finais.",
            "`importVault(plan)` no `boardSlice` materializa o plano em um único `commit`, cria o workspace, abre o quadro raiz e preserva undo/redo como uma única entrada.",
            "A UI usa o **seletor nativo de pastas** do Tauri (`tauri-plugin-dialog`) e o comando `vault_scan` para ler o cofre no Rust, sem trafegar o conteúdo pelo webview. No navegador, há fallback com `webkitdirectory`.",
            "Anexos do cofre são copiados para o armazenamento local por `attachment_import_path`, sem passar bytes pela interface.",
            "A importação tem limites de 20.000 arquivos e 8 MB por texto.",
          ],
        },
      ],
    },
    {
      id: "persistencia",
      title: "Persistência",
      hint: "core/persistence",
      blocks: [
        {
          kind: "code",
          title: "adapters",
          code: `StorageAdapter (interface)
├── TauriSqliteAdapter   → invoke() → comandos Rust → SQLite
├── IndexedDbAdapter     → idb → object stores
└── MemoryAdapter        → testes`,
        },
        {
          kind: "list",
          items: [
            "`repository.ts` traduz o estado em documentos (`app`, `settings`, `board:<id>`) e reconstrói `HydratePayload` com migrações.",
            "`persistenceService.ts` assina o store, detecta quadros alterados por identidade, agenda flush e grava somente o necessário. Também agenda backups automáticos e expõe restauração.",
            "`migrations.ts` normaliza campos ausentes, números em string, conectores incompletos e ignora nós inválidos.",
            "Anexos são imutáveis e referenciados por `attachmentId`; `attachments.ts` resolve URLs (asset protocol no Tauri, object URL no navegador) e mantém cache.",
          ],
        },
      ],
    },
    {
      id: "backend-tauri",
      title: "Backend Tauri",
      hint: "src-tauri",
      blocks: [
        {
          kind: "list",
          items: [
            "`db.rs`: conexão rusqlite com WAL, tabelas `documents`, `attachments` e `backups`; gravação de anexos no diretório de dados e limpeza de backups antigos.",
            "`lib.rs`: estado `Mutex<Database>` e comandos `doc_*`, `attachment_*`, `backup_*`, `clear_all`.",
            "A janela desabilita `dragDropEnabled` para que o HTML5 drag-and-drop de arquivos funcione no webview, e habilita o asset protocol com escopo restrito a `$APPDATA`.",
          ],
        },
      ],
    },
    {
      id: "colaboracao-futura",
      title: "Prontidão para colaboração futura",
      blocks: [
        {
          kind: "list",
          items: [
            "Domínio normalizado com IDs estáveis e timestamps por entidade.",
            "`StorageAdapter` isola o meio de persistência; uma implementação remota pode substituir o adaptador sem tocar na UI.",
            "`commit` centraliza mutações, o que permite emitir operações (event sourcing) posteriormente.",
            "Referências e comentários já são entidades locais, mapeáveis para autoria e threads remotas.",
            "Nenhuma decisão arquitetural impede autenticação, sync ou CRDT: a UI não assume que o estado é exclusivo do processo.",
          ],
        },
      ],
    },
    {
      id: "testes",
      title: "Testes",
      blocks: [
        {
          kind: "list",
          items: [
            "`vitest` + `jsdom` + Testing Library.",
            "Cobertura de geometria, layout/culling, markdown/sanitização, store/histórico, templates, busca/backlinks, exportação/importação, migrações, persistência/backups e três componentes de nó.",
            "O backend Rust é verificado por `cargo check` e pela build real (`npm run tauri build`); o binário empacotado foi iniciado como smoke test, criando o SQLite e hidratando o seed.",
          ],
        },
      ],
    },
  ],
};

const DEVELOPMENT_PAGE: DocPage = {
  id: "desenvolvimento",
  title: "Desenvolvimento",
  shortTitle: "Desenvolvimento",
  icon: Terminal,
  file: "DEVELOPMENT.md",
  summary:
    "Ambiente local, comandos, testes, backend Rust, assistente de instalação e convenções para evoluir o app.",
  sections: [
    {
      id: "requisitos",
      title: "Requisitos",
      blocks: [
        {
          kind: "list",
          items: [
            "Node.js 20+ e npm.",
            "Rust 1.77.2+ (recomendado: rustup).",
            "Tauri 2: dependências de sistema conforme a plataforma (Windows: WebView2 + Microsoft C++ Build Tools; macOS: Xcode Command Line Tools; Linux: webkit2gtk).",
            "SQLite é compilado embutido (`rusqlite` com feature `bundled`), sem dependência externa.",
          ],
        },
      ],
    },
    {
      id: "comandos",
      title: "Comandos",
      blocks: [
        {
          kind: "code",
          title: "terminal",
          code: `npm install
npm run dev              # Vite em http://localhost:1420
npm run typecheck        # tsc --noEmit
npm test                 # vitest run
npm run build            # assets + typecheck + build de produção
npm run tauri dev        # desktop com SQLite
npm run tauri build -- --bundles nsis
npm run icons            # regenera src-tauri/icons
npm run installer:assets # regenera as artes do instalador
npm run setup:dev        # assistente de instalação em modo dev
npm run setup:build      # instalador visual (.exe) em dist-setup/
npm run version:set 0.2.0  # sincroniza a versão nos manifestos`,
          note: "scripts/copy-excalidraw-assets.mjs copia as fontes e dados do Excalidraw para public/excalidraw-assets; ele roda antes de dev e build para o app funcionar sem CDN.",
        },
      ],
    },
    {
      id: "assistente-de-instalacao",
      title: "Assistente de instalação",
      hint: "setup/",
      blocks: [
        {
          kind: "text",
          text: "`npm run setup:build` monta `dist-setup/EliasNote_<versão>_x64-setup.exe`: um app Tauri próprio (`setup/src-tauri`, interface em `setup.html` + `src/setup/**`) que embute o `eliasnote.exe` em `setup/src-tauri/payload` e instala o programa no escopo do usuário.",
        },
        {
          kind: "list",
          items: [
            "Os ícones (`setup/src-tauri/icons`) e o payload são **gerados** pelo script; um `cargo build` isolado em `setup/src-tauri` falha até o payload existir.",
            "O build usa o CLI do Tauri nas duas etapas (app e assistente): só ele define as variáveis `TAURI_ENV_*` que embutem o frontend de produção no binário.",
            "`npm run setup:dev` abre só a interface (rode `npm run dev` para o Vite em `:1420`).",
            "O assistente copia a si mesmo como `uninstall.exe`; ele abre a tela de remoção com `--uninstall` e apaga a pasta de instalação quando o processo termina.",
          ],
        },
      ],
    },
    {
      id: "release",
      title: "Release",
      blocks: [
        {
          kind: "text",
          text: "O repositório publica os instaladores por GitHub Actions em `.github/workflows/release.yml`:",
        },
        {
          kind: "code",
          title: "terminal",
          code: `npm run version:set 0.2.0
git commit -am "chore: release v0.2.0"
git tag v0.2.0
git push origin main --follow-tags`,
        },
        {
          kind: "text",
          text: "A tag `v*` dispara os checks (typecheck, testes, build), cria a release e compila Windows, Linux e macOS em paralelo, anexando `.msi`, `.exe`, `.AppImage`, `.deb` e `.dmg`. Detalhes, disparo manual e ajustes da matriz estão na página Release desta documentação.",
        },
      ],
    },
    {
      id: "estrutura-de-dados",
      title: "Estrutura de dados",
      blocks: [
        {
          kind: "text",
          text: "**Tauri (produção)**",
        },
        {
          kind: "code",
          title: "diretório de dados",
          code: String.raw`<app_data_dir>/
  eliasnote.sqlite3
  attachments/<id>_<nome>
  eliasnote.sqlite3-wal`,
        },
        {
          kind: "text",
          text: "**Navegador (desenvolvimento)**",
        },
        {
          kind: "list",
          items: [
            "Banco IndexedDB `eliasnote` com object stores `documents`, `attachments` e `backups`.",
            "Sem persistência entre perfis diferentes do navegador.",
          ],
        },
      ],
    },
    {
      id: "testes",
      title: "Testes",
      blocks: [
        {
          kind: "list",
          items: [
            "`src/lib/*.test.ts` — geometria, markdown.",
            "`src/core/domain/layout.test.ts` — ordenação, culling com 5.000 elementos, colunas.",
            "`src/core/domain/templates.test.ts` — modelos e round-trip de template.",
            "`src/core/store/store.test.ts` — criação, undo/redo, transações, colunas, duplicação, referências.",
            "`src/core/search/search.test.ts` — busca e backlinks.",
            "`src/core/export/exporter.test.ts` — JSON/Markdown e importação.",
            "`src/core/import/obsidian.test.ts` — parser do cofre, frontmatter, canvas, wiki-links e plano.",
            "`src/core/import/obsidianExample.test.ts` — validade do cofre de exemplo do repositório.",
            "`src/core/import/importVault.test.ts` — importação no store, referências e undo.",
            "`src/features/import/ObsidianImportDialog.test.tsx` — fluxo completo: pasta, resumo, importação e workspace.",
            "`src/features/nodes/drops.test.tsx` — drop de imagens em notas e quadros aninhados.",
            "`src/features/drawing/sceneMerge.test.ts` — remapeamento e mesclagem de cenas Excalidraw.",
            "`src-tauri/src/vault.rs` — teste Rust de leitura recursiva do cofre (`cargo test`).",
            "`src/core/persistence/persistence.test.ts` — migrações, snapshot, autosave e backups.",
            "`src/features/nodes/nodes.test.tsx` — interação real com tarefa, checklist e nota.",
            "`src/app.test.tsx` — integração completa: bootstrap, hidratação do seed e montagem da interface.",
          ],
        },
        {
          kind: "text",
          text: "O ambiente de testes usa jsdom com polyfills de `ResizeObserver`, `matchMedia`, `requestAnimationFrame` e `URL.createObjectURL`.",
        },
      ],
    },
    {
      id: "backend-rust",
      title: "Verificação do backend Rust",
      blocks: [
        {
          kind: "text",
          text: "O backend foi verificado neste ambiente com Rust 1.77.2+ (MSVC):",
        },
        {
          kind: "code",
          title: "src-tauri",
          code: `cd src-tauri
cargo check        # Finished dev profile
cargo test         # leitura recursiva de cofre (vault.rs)
cargo build --release`,
        },
        {
          kind: "text",
          text: "A build completa também foi executada com `npm run tauri build`, gerando `EliasNote_0.1.0_x64_en-US.msi`, `EliasNote_0.1.0_x64-setup.exe` (NSIS) e o executável `eliasnote.exe`. O binário empacotado foi aberto como smoke test e gravou os documentos iniciais em SQLite (`app`, `settings`, dois `board`).",
        },
      ],
    },
    {
      id: "diretorio-de-build",
      title: "Diretório de build",
      blocks: [
        {
          kind: "text",
          text: "`src-tauri/.cargo/config.toml` redireciona o `target-dir` para `F:/cargo-target/eliasnote` porque o disco C: deste ambiente tem pouco espaço livre. Se mover o projeto de máquina, remova ou ajuste esse arquivo:",
        },
        {
          kind: "code",
          title: ".cargo/config.toml",
          code: `[build]
target-dir = "F:/cargo-target/eliasnote"`,
        },
        {
          kind: "text",
          text: "Sem esse redirecionamento, os artefatos ficam em `src-tauri/target`. Para inspecionar o banco local:",
        },
        {
          kind: "code",
          title: "terminal",
          code: String.raw`node scripts/inspect-db.mjs "%APPDATA%\com.eliasnote.desktop\eliasnote.sqlite3"`,
        },
      ],
    },
    {
      id: "troubleshooting",
      title: "Solução de problemas",
      blocks: [
        {
          kind: "list",
          items: [
            "**Seletor de pastas não abre no desktop:** o app usa o plugin nativo de diálogo; confirme que a build inclui `tauri-plugin-dialog` e a permissão `dialog:allow-open` (já configuradas). Reinstale o app após atualizar o projeto.",
            "**Fontes do Excalidraw não carregam:** confirme que `public/excalidraw-assets/fonts` existe (`npm run dev` recria).",
            "**CSP bloqueia algo no desktop:** ajuste `app.security.csp` em `src-tauri/tauri.conf.json`; use `null` apenas em desenvolvimento.",
            "**Navegador não persiste:** verifique IndexedDB nas ferramentas de desenvolvedor; o app mostra o tipo de armazenamento no rodapé da sidebar.",
            "**Drag-and-drop de arquivos não funciona no desktop:** `dragDropEnabled` deve permanecer `false` em `tauri.conf.json`.",
            "**Atalhos conflitantes:** a tela de atalhos sinaliza duplicados; o primeiro da lista tem prioridade.",
            "**Exportação PNG em branco:** abra o quadro e tente novamente; a captura depende do viewport enquadrado.",
          ],
        },
      ],
    },
    {
      id: "convencoes",
      title: "Convenções",
      blocks: [
        {
          kind: "list",
          items: [
            "TypeScript estrito (`noUnusedLocals`/`noUnusedParameters`), alias `@/`.",
            "Estado mutável somente dentro de `commit`/`set` do Zustand com Immer.",
            "Utilitários puros e testáveis em `lib/` e `core/domain`.",
            "Nenhum componente de `features/` é importado por `core/`.",
            "Textos de interface em 4 idiomas (pt-BR, en, es, zh) em `src/lib/i18n`; código e identificadores em inglês.",
          ],
        },
      ],
    },
  ],
};

const RELEASE_PAGE: DocPage = {
  id: "release",
  title: "Release",
  shortTitle: "Release",
  icon: Rocket,
  file: "RELEASE.md",
  summary:
    "O caminho completo de uma versão: script único, workflow, matriz de plataformas, instaladores e updater.",
  sections: [
    {
      id: "pre-requisitos",
      title: "Pré-requisitos (uma vez)",
      blocks: [
        {
          kind: "list",
          items: [
            "Repositório no GitHub com Actions habilitado (padrão).",
            "Nenhum secret extra: o workflow usa o `GITHUB_TOKEN` embutido com permissão `contents: write`.",
            "Assinatura de código é opcional. Sem certificados, o Windows exibe o aviso do SmartScreen e o macOS bloqueia o app até a liberação manual.",
          ],
        },
      ],
    },
    {
      id: "publicar",
      title: "Publicar uma versão",
      blocks: [
        {
          kind: "code",
          title: "terminal",
          code: `npm run release -- "feat: descrição da mudança"
npm run release -- "feat: recurso novo" --minor
npm run release -- --dry-run`,
        },
        {
          kind: "text",
          text: "O push da tag `v*` dispara o workflow:",
        },
        {
          kind: "table",
          columns: ["Job", "O que faz"],
          rows: [
            ["`checks`", "`npm ci`, `npm run typecheck`, `npm test` e `npm run build` (ubuntu-22.04)"],
            ["`release`", "Gera as notas via API de `generate-notes`, cria a release da tag (ou reaproveita a existente)"],
            [
              "`build`",
              "Matriz **Windows** (`.msi` WiX pelo `tauri-action` + `.exe` do assistente visual), **Linux** (`.AppImage`, `.deb`, `.rpm`) e **macOS** (`.dmg` universal), enviando os instaladores para a release",
            ],
            ["`summary`", "Publica um resumo do resultado no job summary"],
          ],
        },
        {
          kind: "text",
          text: "Os instaladores aparecem em **Releases → vX.Y.Z**. Para publicar como rascunho, rode `gh release edit vX.Y.Z --draft` antes de divulgar (ou crie a release manualmente e reexecute apenas o job `build`).",
        },
        {
          kind: "text",
          text: "O job `release` publica a release antes das builds (inclusive se ela estiver como rascunho) e o upload do assistente usa o **id** da release, então rodar a mesma tag de novo substitui os assets sem duplicar nomes.",
        },
        {
          kind: "text",
          text: "O workflow roda `scripts/set-version.mjs` com a tag antes do build, então os artefatos saem com a versão da tag mesmo que os manifestos estejam desatualizados no commit.",
        },
        {
          kind: "text",
          text: "No app instalado, o botão **Atualizar** baixa o instalador da plataforma (`.exe`/`.msi`, `.AppImage`/`.deb`/`.rpm` ou `.dmg`) e o abre automaticamente, sem exigir uma visita à página da release.",
        },
      ],
    },
    {
      id: "disparo-manual",
      title: "Disparo manual",
      blocks: [
        {
          kind: "text",
          text: "Actions → **Release** → *Run workflow* → informe uma tag que já exista no repositório (ex.: `v0.2.0`). As notas e o vínculo com a tag são os mesmos do fluxo automático.",
        },
      ],
    },
    {
      id: "pre-releases",
      title: "Pré-releases",
      blocks: [
        {
          kind: "text",
          text: "Tags com sufixo (`v0.3.0-beta.1`, `v1.0.0-rc.1`) são publicadas como **pré-release**.",
        },
      ],
    },
    {
      id: "matriz",
      title: "Ajustando a matriz de plataformas",
      hint: ".github/workflows/release.yml",
      blocks: [
        {
          kind: "text",
          text: "Edite `build.strategy.matrix.include` em `.github/workflows/release.yml`:",
        },
        {
          kind: "list",
          items: [
            "**Só Windows:** mantenha apenas a entrada `Windows (x64)`.",
            "**macOS por arquitetura:** troque `args` para `aarch64-apple-darwin` (`macos-latest`) ou `x86_64-apple-darwin` (`macos-13`) e remova o passo que adiciona os alvos do Rust.",
            "**Bundles específicos:** informe em `args`, ex.: `--bundles msi` ou `--bundles deb,appimage`.",
          ],
        },
      ],
    },
    {
      id: "conferir-antes-da-tag",
      title: "Conferir antes de criar a tag",
      blocks: [
        {
          kind: "code",
          title: "terminal",
          code: `npm ci
npm run typecheck && npm test && npm run build
npm run tauri build -- --bundles nsis      # build local (Windows)`,
        },
      ],
    },
    {
      id: "instalador-nsis",
      title: "Instalador personalizado (Windows)",
      hint: "src-tauri/installer",
      blocks: [
        {
          kind: "text",
          text: "O `.exe` do NSIS não usa o assistente padrão do Tauri: o build aplica o template `src-tauri/installer/installer.nsi` (cópia do template oficial, com a mesma lógica de instalação) e a identidade visual da marca.",
        },
        {
          kind: "table",
          columns: ["Arquivo", "Papel"],
          rows: [
            [
              "`src-tauri/installer/installer.nsi`",
              "Template do NSIS; só as seções de marcação visual diferem do original",
            ],
            ["`src-tauri/installer/brand.nsh`", "Paleta (`MUI_BGCOLOR`, `MUI_TEXTCOLOR`) e textos pt-BR das páginas"],
            ["`src-tauri/installer/assets/sidebar.bmp`", "Painel de 164×314 das páginas de boas-vindas e conclusão"],
            ["`src-tauri/installer/assets/header.bmp`", "Cabeçalho de 150×57 das páginas internas e do desinstalador"],
            [
              "`scripts/generate-installer-assets.mjs`",
              "Gera os BMPs a partir da geometria da marca (`scripts/lib/brand-mark.mjs`)",
            ],
            ["`src-tauri/installer/…` + `tauri.conf.json`", "Cabeamento em `bundle.windows.nsis` e `bundle.licenseFile`"],
          ],
        },
        {
          kind: "text",
          text: "As artes são commitadas. Depois de mexer na marca, rode `npm run installer:assets`; o teste `src/test/installerAssets.test.ts` falha se os BMPs ficarem desatualizados ou se o template perder um placeholder usado pelo bundler.",
        },
        {
          kind: "text",
          text: "Ao atualizar o `@tauri-apps/cli`, compare o template local com `crates/tauri-bundler/src/bundle/windows/nsis/installer.nsi` da tag correspondente no repositório do Tauri e traga as mudanças de lógica (WebView2, MultiUser, reinstalação, `/P`, `/S`, `/UPDATE`) para o arquivo local.",
        },
        {
          kind: "code",
          title: "terminal",
          code: `npm run tauri build -- --bundles nsis
# Windows: <target>/release/bundle/nsis/EliasNote_<versão>_x64-setup.exe`,
          note: "O MSI (WiX), o DMG e os pacotes Linux continuam com o instalador padrão da plataforma.",
        },
      ],
    },
    {
      id: "instalador-visual",
      title: "Instalador visual (assistente próprio)",
      hint: "setup/ · dist-setup/",
      blocks: [
        {
          kind: "text",
          text: "O consumidor final recebe `EliasNote_<versão>_x64-setup.exe`, um assistente em Tauri + WebView2 com a mesma linguagem visual do app: etapas laterais (Bem-vindo, Opções, Instalação, Concluído), tema claro/escuro, escolha de pasta, atalhos e progresso real.",
        },
        {
          kind: "code",
          title: "terminal",
          code: `npm run setup:build     # frontend + app + assistente → dist-setup/EliasNote_<versão>_x64-setup.exe
npm run setup:dev       # só a interface, com npm run dev em outro terminal`,
        },
        {
          kind: "table",
          columns: ["Peça", "Onde"],
          rows: [
            ["Interface (React + Tailwind do app)", "`setup.html`, `src/setup/**`"],
            ["Backend do assistente (Rust/Tauri)", "`setup/src-tauri/**` (`src/install.rs`, `src/lib.rs`)"],
            [
              "App embutido no `.exe`",
              "`setup/src-tauri/payload/eliasnote.exe` (gerado, não versionado)",
            ],
            ["Saída final", "`dist-setup/EliasNote_<versão>_x64-setup.exe`"],
          ],
        },
        {
          kind: "text",
          text: "Regras do assistente:",
        },
        {
          kind: "list",
          items: [
            "instala só para o usuário atual (`%LOCALAPPDATA%\\EliasNote`, `HKCU`), sem UAC;",
            "copia o app e o próprio assistente como `uninstall.exe` (modo `--uninstall`), cria atalhos via `WScript.Shell` e registra em *Aplicativos* com tamanho estimado;",
            "a remoção mantém `%APPDATA%\\com.eliasnote.desktop` por padrão, com uma opção explícita para apagar quadros, anexos e configurações;",
            "atualização é o mesmo `.exe` rodado de novo: a versão instalada é detectada no registro.",
          ],
        },
        {
          kind: "note",
          text: "O instalador NSIS (`bundle.windows.nsis`) continua disponível como alternativa silenciosa (`/S`, `/P`) com o wizard clássico, mas não é publicado pelo CI: ele sai com o mesmo nome do assistente e um sobrescreveria o outro.",
        },
        {
          kind: "text",
          text: "No CI o Windows publica o assistente visual (`.exe`) e o MSI (`.msi`), que cobre instalação silenciosa (`msiexec /i EliasNote_<versão>_x64_en-US.msi /qn`).",
        },
      ],
    },
    {
      id: "problemas-comuns",
      title: "Problemas comuns",
      blocks: [
        {
          kind: "list",
          items: [
            "**`cargo` reclama da versão no `Cargo.lock`:** rode qualquer `cargo build`/`cargo check` em `src-tauri` (o lock é atualizado) ou `cargo update -p eliasnote`.",
            "**Release sem todos os instaladores:** veja o job `build` da plataforma que falhou e use *Re-run failed jobs*; os assets são enviados para a mesma release.",
            "**Workflow rodado de novo:** o job `release` reaproveita a release da tag; o build apenas reenvia/substitui os assets.",
            "**Linux sem `webkit2gtk`:** o job instala as dependências em `ubuntu-22.04`; ao trocar de runner, ajuste a lista de pacotes.",
            "**macOS “app is damaged”:** build sem assinatura; libere com `xattr -dr com.apple.quarantine /Applications/EliasNote.app` ou assine/notarize com certificado.",
            "**Não quer publicar:** rode o workflow em um fork/branch ou remova temporariamente o gatilho `push.tags`.",
          ],
        },
      ],
    },
  ],
};

export const DOC_PAGES: readonly DocPage[] = [
  GETTING_STARTED_PAGE,
  FEATURES_PAGE,
  SHORTCUTS_PAGE,
  OBSIDIAN_PAGE,
  CLOUD_PAGE,
  DATA_PRIVACY_PAGE,
  TROUBLESHOOTING_PAGE,
  ARCHITECTURE_PAGE,
  DEVELOPMENT_PAGE,
  RELEASE_PAGE,
];

export const DOC_IDS: readonly DocId[] = DOC_PAGES.map((doc) => doc.id);

export function isDocId(value: string | undefined | null): value is DocId {
  return typeof value === "string" && DOC_IDS.includes(value as DocId);
}

/** Metadados que não dependem do idioma: ícone e arquivo de origem. */
export function getDocMeta(id: DocId): DocPage {
  return DOC_PAGES.find((doc) => doc.id === id) ?? DOC_PAGES[0];
}

/** Número de palavras em blocos de texto, usado no tempo de leitura. */
export function docReadingMinutes(page: { sections: DocSectionContent[] }): number {
  const words = page.sections
    .flatMap((section) =>
      section.blocks.flatMap((block) => {
        switch (block.kind) {
          case "text":
            return [block.text];
          case "list":
            return block.items;
          case "table":
            return [...block.columns, ...block.rows.flat()];
          case "shortcuts":
            return block.items.map((item) => item.action);
          case "note":
            return [block.text];
          default:
            return [];
        }
      }),
    )
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(2, Math.round(words / 180));
}

/** Texto plano de uma página, usado no filtro do índice. */
export function docSearchText(
  page: { title: string; summary: string; sections: DocSectionContent[] },
  extra = "",
): string {
  return [page.title, page.summary, extra, ...page.sections.map((section) => section.title)]
    .join(" ")
    .toLowerCase();
}
