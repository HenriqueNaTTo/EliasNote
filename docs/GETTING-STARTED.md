# Primeiros passos

Este guia leva você da instalação ao primeiro quadro organizado. O EliasNote funciona **offline**, não pede conta e grava tudo no seu dispositivo.

> **Tempo estimado:** 10 minutos. Você não precisa configurar servidor, banco ou login.

## Antes de instalar

| Plataforma | Requisitos | Instalador recomendado |
| --- | --- | --- |
| Windows 10/11 | WebView2 (já vem no Windows atualizado) | `.exe` do assistente visual ou `.msi` |
| macOS | macOS recente (Intel ou Apple Silicon) | `.dmg` universal |
| Linux | WebKitGTK 4.1 e dependências do Tauri | `.AppImage`, `.deb` ou `.rpm` |

- **Não é necessário ter conta.** O app não se conecta a um servidor para funcionar.
- **Seus dados ficam locais.** Quadros, anexos e backups ficam na pasta de dados do app; veja [Dados e privacidade](DATA-AND-PRIVACY.md).
- **Conexão com a internet** só é usada para verificar atualizações e abrir links externos.

## Instalar

### Windows

1. Baixe o instalador em [github.com/HenriqueNaTTo/EliasNote/releases](https://github.com/HenriqueNaTTo/EliasNote/releases).
2. Prefira `EliasNote_<versão>_x64-setup.exe` para a instalação guiada. O assistente instala **só para o usuário atual**, em `%LOCALAPPDATA%\EliasNote`, sem UAC.
3. Se o Windows exibir o aviso do SmartScreen, clique em **Mais informações → Executar assim mesmo**. O instalador não é assinado digitalmente.
4. Abra o EliasNote pelo atalho criado no menu Iniciar ou na área de trabalho.

> **Instalação silenciosa:** o `.msi` é a opção para empresas e scripts. Exemplo: `msiexec /i EliasNote_<versão>_x64_en-US.msi /qn`.

### macOS

1. Baixe o `.dmg` universal (funciona em Intel e Apple Silicon).
2. Abra o `.dmg` e arraste **EliasNote** para **Aplicativos**.
3. Na primeira abertura, se o macOS bloquear o app, use **Ajustes do Sistema → Privacidade e Segurança → Abrir mesmo assim**.
4. Se a mensagem for “app is damaged”, remova a quarentena pelo Terminal:

```bash
xattr -dr com.apple.quarantine /Applications/EliasNote.app
```

### Linux

- **AppImage:** dê permissão de execução e abra:

```bash
chmod +x EliasNote_<versão>_amd64.AppImage
./EliasNote_<versão>_amd64.AppImage
```

- **Debian/Ubuntu:** instale o `.deb` com `sudo apt install ./EliasNote_<versão>_amd64.deb`.
- **Fedora/openSUSE:** instale o `.rpm` com o gerenciador da distribuição.

Os pacotes Linux não são assinados. Distribuições que exigem assinatura podem pedir confirmação adicional.

### No navegador (web)

Abra [app.eliasnote.nattohen.dev](https://app.eliasnote.nattohen.dev) — não precisa instalar nem criar conta. O app web é o mesmo SPA, com os dados salvos no IndexedDB local do navegador (por perfil/origem). O seletor de pasta do Obsidian usa o seletor do próprio navegador (`webkitdirectory`) e alguns atalhos do sistema (`Ctrl+W`, `Ctrl+Tab`) podem ser interceptados. Veja [Dados e privacidade](DATA-AND-PRIVACY.md) e [Desenvolvimento](DEVELOPMENT.md#o-que-muda-entre-navegador-e-desktop).

## Primeiro contato

Na primeira execução, o EliasNote cria o workspace **Espaço pessoal** e o quadro **Bem-vindo ao EliasNote**, com uma nota, uma coluna, tarefas, um subquadro e um checklist de atalhos. Use esse quadro para explorar sem medo: tudo pode ser desfeito.

### A tela em cinco áreas

| Área | Para que serve |
| --- | --- |
| **Barra lateral** | Workspaces, árvore de quadros, busca, novo quadro, modelos, configurações e indicador de salvamento. |
| **Barra superior** | Abas abertas, botão de novo quadro, tarefas, apresentação, tema, inspector e atualização. |
| **Canvas** | Área infinita onde ficam os elementos, conectores e subquadros. |
| **Inspector** | Propriedades do elemento selecionado, referências e comentários. Pode ser redimensionado pela borda esquerda. |
| **Barra inferior** | Ferramentas de criação, seleção, conector, desenho, painel, quadro, mídia e link. |

> **Dica:** o inspector abre por padrão. Se precisar de mais espaço, recolha-o com `Mod+Shift+I`; a largura escolhida é lembrada entre sessões.

## Seu primeiro quadro em 5 minutos

### 1. Crie um quadro

Clique em **+** na barra lateral ou use `Mod+Shift+N`. O novo quadro abre em uma aba. Dê um nome no cabeçalho do canvas; o nome é salvo ao sair do campo.

### 2. Solte uma ideia

Pressione `N` para criar uma nota no centro da tela, ou dê um duplo clique em uma área vazia. Escreva um título e o conteúdo em Markdown.

A nota usa edição ao vivo: títulos, listas, tarefas, negrito e links aparecem formatados, e os marcadores (`###`, `**`, `- [ ]`) só ficam visíveis na linha em que o cursor está.

### 3. Organize com uma coluna

Pressione `Mod+Shift+K` para criar uma coluna. Arraste a nota para dentro dela. A coluna reposiciona os filhos automaticamente; arraste a alça da coluna para movê-la com todo o conteúdo.

### 4. Marque o que precisa ser feito

Crie uma tarefa com `T` ou um checklist com `L`. No checklist, clique no quadrado para concluir um item. O painel de tarefas (`Mod+Shift+P`) reúne tarefas de todos os quadros por prazo e prioridade.

### 5. Destaque uma área com um painel

Na barra inferior, escolha **Painel colorido**, selecione uma cor e crie. O painel é apenas um fundo: ele fica atrás de tudo e não “engole” os elementos. Ao mover o painel, os elementos **totalmente dentro** dele vão junto; elementos parcialmente sobrepostos não são movidos.

### 6. Conecte duas ideias

Pressione `R`, clique em um elemento e arraste até outro. A seta acompanha os elementos quando eles se movem. No inspector, ajuste curva/reta/cotovelo, cor, tracejado, rótulo e setas nas pontas.

### 7. Abra um subquadro

No cabeçalho do quadro, clique em **+** para criar um subquadro dentro do canvas. Ele abre em outra aba e aparece na árvore lateral. Use subquadros para separar sistemas, fases ou entregas sem perder o contexto do projeto.

### 8. Confirme que está salvo

O indicador no rodapé da barra lateral mostra **Salvando…** e depois **Salvo**. Para forçar a gravação, use `Mod+S`. Backups automáticos podem ser configurados em **Configurações → Geral**; para criar um backup manual, use `Mod+Shift+B`.

## O que fazer depois

- **Personalize:** `Mod+,` abre as configurações de tema, cor de destaque, textura do canvas, densidade, escala da interface, idioma, guias inteligentes e atalhos.
- **Alinhe com guias:** ao arrastar ou redimensionar, o app encaixa bordas e centros nos elementos próximos com guias inteligentes; segure `Ctrl/Cmd` para desativar temporariamente.
- **Modele:** abra **Modelos** (`Mod+Shift+T`) e comece por GDD, level design, sistemas, sprint de jogo, kanban ou ata de reunião.
- **Importe:** use **Arquivo → Cofre do Obsidian** para trazer notas, pastas, canvas e anexos; veja [Importar do Obsidian](OBSIDIAN.md).
- **Exporte:** `Mod+Shift+E` gera PNG, PDF, Markdown ou JSON do quadro.
- **Apresente:** `Mod+Shift+F` esconde a interface e percorre os quadros do workspace em modo somente leitura.

## Atalhos para começar

| Ação | Atalho |
| --- | --- |
| Nova nota | `N` |
| Nova coluna | `Mod+Shift+K` |
| Novo quadro | `Mod+Shift+N` |
| Busca global | `Mod+K` |
| Painel de tarefas | `Mod+Shift+P` |
| Salvar agora | `Mod+S` |
| Desfazer / refazer | `Mod+Z` / `Mod+Shift+Z` |
| Enquadrar quadro | `Shift+1` |

A lista completa, incluindo o editor de desenho, está em [Atalhos](SHORTCUTS.md).

## Onde ficam seus dados

No desktop, o banco SQLite e os anexos ficam em:

```text
Windows:  %APPDATA%\com.eliasnote.desktop\
macOS:    ~/Library/Application Support/com.eliasnote.desktop/
Linux:    ~/.local/share/com.eliasnote.desktop/
```

No app web (`app.eliasnote.nattohen.dev`) ou no navegador em desenvolvimento, os dados ficam no IndexedDB `eliasnote`. Para backup, restauração, exportação e detalhes de privacidade, consulte [Dados e privacidade](DATA-AND-PRIVACY.md); para guardar em Drive, OneDrive, Dropbox ou Git, veja [Backup e nuvem externa](CLOUD.md).

## Se algo não funcionar

- **O app não abre:** confirme WebView2 (Windows) ou as dependências do WebKitGTK (Linux). No macOS, verifique a quarentena.
- **A pasta de dados não aparece:** ela só é criada após a primeira gravação; abra o app e crie um quadro.
- **O seletor de pastas não abre:** reinstale a versão mais recente; o diálogo nativo depende do plugin `tauri-plugin-dialog`.
- **Atualização não aparece:** a verificação consulta a API do GitHub ao abrir e a cada 6 horas. Use **Configurações → Sobre** para verificar manualmente.

O guia completo está em [Solução de problemas](TROUBLESHOOTING.md).
