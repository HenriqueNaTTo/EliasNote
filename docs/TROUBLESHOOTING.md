# Solução de problemas

Use este guia por área. Antes de qualquer procedimento destrutivo, faça um backup (`Mod+Shift+B`) ou copie a pasta de dados com o app fechado.

## Instalação e abertura

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| Instalador não abre no Windows | SmartScreen ou download incompleto | Baixe novamente da release oficial, clique em **Mais informações → Executar assim mesmo** e confira o tamanho do arquivo. |
| App abre em branco | WebView2 ausente/corrompido ou CSP bloqueando recurso | Instale/repare o WebView2; em desenvolvimento, abra o console e confira `src-tauri/tauri.conf.json`. |
| macOS diz que o app está danificado | Build sem assinatura + quarentena | `xattr -dr com.apple.quarantine /Applications/EliasNote.app`. |
| Linux não inicia o AppImage | Falta permissão de execução ou WebKitGTK | `chmod +x`, instale `libwebkit2gtk-4.1-0` e dependências do Tauri. |
| Instalação não pede UAC no Windows | Comportamento esperado | O assistente instala por usuário em `%LOCALAPPDATA%\EliasNote`. |
| “Já existe uma instalação” | Versão anterior aberta | Feche o EliasNote e execute o instalador novamente. |

## Canvas e interface

| Sintoma | O que verificar |
| --- | --- |
| Atalhos de uma letra não funcionam | O foco está em um campo de texto, nota ou editor. Clique no canvas ou pressione `Esc`. |
| Arrastar arquivos não funciona no desktop | `dragDropEnabled` deve permanecer `false` em `src-tauri/tauri.conf.json`; o HTML5 drag-and-drop depende disso. |
| Painel não move os elementos | O comportamento é intencional: só elementos **totalmente contidos** no painel acompanham o movimento. |
| Coluna “sumiu” com os itens | A coluna pode estar recolhida; clique no chevron do cabeçalho. |
| Elemento não pode ser movido | Verifique se está bloqueado no inspector; desbloqueie ou use o menu de contexto. |
| Zoom estranho após enquadrar | `Shift+1` reenquadra; `Mod+0` volta a 100%. |
| Inspector não cabe na tela | Reduza a largura arrastando a borda; em janelas estreitas ele encolhe automaticamente. |
| Tema não muda | `Mod+Shift+L` alterna claro/escuro; o modo “sistema” segue o SO. |
| Minimapa ausente | Ative em **Configurações → Canvas**. |

## Notas e edição

| Sintoma | O que verificar |
| --- | --- |
| A marcação não some fora da linha ativa | O live preview só esconde marcação nas linhas **não ativas**; ao clicar na linha, os marcadores reaparecem. |
| Menu de ortografia não aparece | Clique com o botão direito **dentro do texto da nota**. O menu nativo é suprimido no cartão para não abrir o menu do canvas. |
| Cor do texto não é aplicada | Selecione o texto e escolha a cor na barra; o app grava um `<span style="color: #hex">`. Estilos diferentes de `color` são removidos na sanitização. |
| Nota não abre no modal | Selecione a nota e clique no ícone de expandir; notas bloqueadas não mostram o botão. |
| Digitação lenta em notas grandes | O editor usa CodeMirror; notas gigantes com muitos blocos de código podem pesar. Divida o conteúdo em notas menores. |
| Editor virou um campo simples | O CodeMirror falhou ao inicializar e o componente caiu no `<textarea>` de segurança. Veja o console e reinicie o app. |
| Tarefas não aparecem no painel global | O painel lista nós do tipo **Tarefa**; itens de checklist aparecem no próprio checklist e na busca, mas não como tarefas globais. |

## Desenho

| Sintoma | O que verificar |
| --- | --- |
| Desenho antigo abre no Excalidraw | Cenas antigas têm `drawingEngine: "excalidraw"`. Use **Cena → Abrir no Excalidraw** ou crie um desenho novo para usar o motor nativo. |
| Excalidraw demora na primeira abertura | O editor é carregado sob demanda (~4,6 MB comprimido). As próximas aberturas usam o cache. |
| Traço não aparece | Confira cor, opacidade, espessura e preenchimento na barra do editor. |
| Texto não confirma | `Enter` confirma; `Shift+Enter` quebra linha; `Esc` cancela. |
| Exportação SVG/PDF vazia | Confirme que o desenho tem elementos e que o título não está vazio. |
| Miniatura desatualizada no canvas | Abra e feche o editor; a prévia é recalculada a partir do documento. |

## Busca, tarefas e apresentação

| Sintoma | O que verificar |
| --- | --- |
| Busca não encontra uma nota | Confirme o workspace/quadro e se o elemento não está oculto; a busca indexa título, conteúdo, descrição, etiqueta, URL, comentários e itens. |
| Filtro por etiqueta esconde demais | O filtro é temporário e mantém ancestrais de coluna; limpe-o no chip do topo. |
| Tarefas não aparecem | Tarefas em colunas ocultas são omitidas; verifique também o filtro de etiqueta. |
| Modo apresentação não sai | `Esc`; se o foco estiver em um diálogo, feche-o primeiro. |
| Apresentação mostra quadro errado | Ela segue a árvore do workspace a partir do quadro ativo; selecione o quadro raiz antes de iniciar. |

## Importação e exportação

| Sintoma | O que verificar |
| --- | --- |
| Nada foi encontrado no cofre | Selecione a raiz que contém os `.md`; não selecione a pasta acima. |
| Faltam imagens do Obsidian | Use `![[...]]` ou caminhos relativos válidos; ative **Anexos não referenciados**. |
| Links quebrados | Veja a contagem no resumo; use `[[Pasta/Nota]]` para desambiguar. |
| Canvas vazio | O `.canvas` precisa ser JSON válido no formato JSON Canvas. |
| Cofre truncado | Limite de 20.000 arquivos; importe subpastas separadamente. |
| Texto ignorado | Arquivos de texto acima de 8 MB não são lidos. |
| JSON não importa | O arquivo precisa ser um JSON exportado pelo EliasNote ou um fragmento com `nodes`/`elements`. |
| JSON importa sem imagens | O JSON não embute bytes de anexos; reimporte os arquivos ou copie a pasta de dados. |
| PNG em branco | Enquadre o quadro (`Shift+1`), tente escala 2x e confirme que as imagens carregaram antes de exportar. |
| PDF cortado | Use escala menor ou divida o quadro; o PDF é uma página única. |
| Markdown sem imagens | A exportação Markdown lista mídia pelo nome; não gera arquivos de imagem. |

## Dados, backups e salvamento

| Sintoma | O que verificar |
| --- | --- |
| “Falha ao salvar” | Espaço em disco, permissões da pasta de dados e outra instância do app aberta. |
| Indicador preso em “Salvando…” | Aguarde o debounce; use `Mod+S`; reinicie o app se persistir. |
| Backups não restauram anexos | Backups não incluem bytes de anexos; mantenha a pasta `attachments/` junto. |
| Restauração substituiu o estado atual | A restauração limpa o histórico e não cria um backup automático; escolha um snapshot anterior ou mantenha o estado atual exportado. |
| Dados sumiram após trocar de navegador | IndexedDB é por perfil/origem; copie os dados ou use o app desktop. |
| SQLite bloqueado | Feche outras instâncias do EliasNote e verifique antivírus/backup em tempo real. |
| Quero recomeçar do zero | Feche o app, copie a pasta de dados e apague-a; na próxima abertura o seed é recriado. |

## Atualização e release

| Sintoma | O que verificar |
| --- | --- |
| Botão **Atualizar** não aparece | A versão instalada é a mais recente, ou a API do GitHub está indisponível/limitada. Verifique em **Configurações → Sobre**. |
| Download do instalador falha | `curl` disponível no PATH, conexão com GitHub e espaço em disco. O erro detalhado aparece no toast. |
| Release sem instalador da plataforma | Veja o job `build` no Actions; reexecute os jobs que falharam. |
| Linux falha no build | Dependências `libwebkit2gtk-4.1-dev`, `librsvg2-dev`, `patchelf`, `libxdo-dev`, `libssl-dev`. |
| macOS bloqueia o `.dmg` | Build sem assinatura; use o comando de quarentena ou assine/notarize. |
| `cargo` reclama do lock | Rode `cargo check` em `src-tauri` ou `cargo update -p eliasnote`; o release usa `--locked`. |
| Workflow falhou após a tag | Corrija, reexecute os jobs; a release e a tag existentes são reaproveitadas. |

## Desempenho

- O canvas faz **culling**: só monta elementos visíveis. Quadros com milhares de elementos continuam utilizáveis, mas miniaturas e desenhos pesados custam mais.
- Evite manter dezenas de abas de quadros grandes abertas; feche as que não estiver usando.
- O editor Excalidraw é carregado sob demanda; o editor nativo é mais leve para diagramas simples.
- Anexos grandes (vídeos) aumentam o tempo de cópia e o tamanho da pasta de dados.
- Backups frequentes em bancos grandes aumentam o uso de disco; ajuste o intervalo e a retenção.

## Diagnóstico

1. **Console do app:** em desenvolvimento (`npm run dev` ou `npm run tauri dev`), abra o DevTools do WebView e veja erros de rede/CSP.
2. **Rodapé da sidebar:** confirma o adaptador (SQLite/IndexedDB/Memória) e o estado do autosave.
3. **Banco local:** com o app fechado, inspecione o SQLite:

```bash
node scripts/inspect-db.mjs "%APPDATA%\com.eliasnote.desktop\eliasnote.sqlite3"
```

4. **Logs de build:** `npm run typecheck`, `npm test`, `npm run build` e `cargo check` em `src-tauri`.
5. **Issue:** inclua sistema, versão do EliasNote, passos para reproduzir, mensagem de erro e, se possível, um quadro mínimo de exemplo. Não anexe dados pessoais.

## Ver também

- [Primeiros passos](GETTING-STARTED.md)
- [Funcionalidades](FEATURES.md)
- [Dados e privacidade](DATA-AND-PRIVACY.md)
- [Importar do Obsidian](OBSIDIAN.md)
- [Release](RELEASE.md)
