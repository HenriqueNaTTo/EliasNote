# Importar um cofre do Obsidian

O EliasNote importa um cofre (vault) do Obsidian como um **workspace novo**, sem alterar o cofre original e sem enviar conteúdo para a internet. A leitura acontece na sua máquina.

> **Resumo:** escolha a pasta raiz do cofre, confira o resumo e clique em **Importar cofre**. Ao final, o quadro raiz do novo workspace é aberto.

## Antes de importar

- Feche edições pendentes no Obsidian; o import lê os arquivos como estão no disco.
- Confirme que a pasta selecionada é a **raiz do cofre** (a que contém os `.md` e a pasta `.obsidian`), não uma pasta acima.
- O cofre pode ter notas, canvas, desenhos e anexos. Plugins, temas e configurações não são importados.
- A importação é local e reversível no app: `Mod+Z` desfaz o workspace inteiro. O cofre no disco não é modificado.
- Cofres com mais de **20.000 arquivos** são lidos parcialmente; o app avisa e você pode importar subpastas separadamente.
- Arquivos de texto acima de **8 MB** são ignorados.

## Passo a passo

1. Abra **Arquivo → Cofre do Obsidian** ou **Importar → Importar cofre do Obsidian**.
2. Selecione a pasta raiz.
   - No desktop, o seletor nativo de pastas é aberto e o backend Rust faz a varredura (`vault_scan`).
   - No navegador, use o seletor de pasta do próprio navegador (`webkitdirectory`).
3. Confira o resumo: notas, pastas, canvas, desenhos, anexos e links não resolvidos.
4. Ajuste o nome do workspace, se necessário.
5. Escolha se deseja importar **anexos não referenciados** (imagens e arquivos que não aparecem em nenhuma nota ou canvas).
6. Clique em **Importar cofre**. O progresso mostra a leitura e a cópia dos anexos.
7. Ao concluir, o quadro raiz do workspace `Obsidian · <cofre>` é aberto.

Há um cofre de exemplo em [`examples/obsidian-vault`](../examples/obsidian-vault) para testar o fluxo.

## Como o workspace é montado

- O workspace recebe o nome `Obsidian · <cofre>` (editável).
- A raiz é um quadro com o nome do cofre. Ele contém:
  - um cartão para cada pasta de primeiro nível;
  - um cartão para cada canvas da raiz;
  - as notas que estão na raiz, em grade de três colunas;
  - uma área de anexos à direita.
- Cada pasta vira um quadro próprio, com subpastas, canvases, notas, desenhos e anexos.
- Notas são posicionadas em uma grade de três colunas; anexos ficam em uma coluna reservada à direita.
- Canvas viram subquadros e aparecem como cartões no quadro da pasta.
- Links internos já apontam para os IDs finais; a importação inteira é uma única entrada de undo.

## O que é convertido

| Obsidian | EliasNote |
| --- | --- |
| Pastas | Quadros aninhados; a raiz vira o quadro inicial e cada subpasta vira um subquadro |
| Notas `.md` / `.markdown` | Notas Markdown com título, conteúdo, tags e aliases do frontmatter |
| `[[Nota]]` / `[[Nota\|alias]]` | Link interno clicável (`eliasnote://node/...`) + referência bidirecional |
| `[[Nota#Título]]` | Link interno com o trecho no rótulo e referência para a nota |
| `![[imagem.png]]` | Anexo local + nó de imagem/vídeo/arquivo, referenciado pela nota |
| `[[arquivo.pdf]]` | Anexo local + nó de arquivo |
| `[[Quadro.canvas]]` | Link para o quadro importado do canvas |
| `[[desenho.excalidraw]]` | Link para o nó de desenho Excalidraw |
| Links Markdown relativos (`[Nota](Pasta/Nota.md)`, `![](img.png)`) | Convertidos para links internos/anexos quando o alvo existe no cofre |
| `.canvas` | Quadro próprio com notas, links, imagens, grupos e conectores |
| `.excalidraw` | Nó de desenho editável (mesma cena) |
| Imagens, vídeos e arquivos | Anexos locais; a referência vira nó de mídia |
| Canvas `group` | Coluna com os elementos contidos no grupo |
| Cores do canvas (1–6) | Paleta do EliasNote (rosa, areia, âmbar, menta, céu, lilás) |
| Arestas do canvas | Conectores com rótulo, cor e setas conforme `fromEnd`/`toEnd`; o tipo é curva |

### Links, tags e frontmatter

- O parser lê um subconjunto de YAML: `title`, `tags` e `aliases`.
- Tags do frontmatter e tags inline (`#tag`) são combinadas e importadas como etiquetas do elemento.
- Aliases participam da resolução de links por nome, caminho ou alias.
- Links não resolvidos permanecem como texto e são contados no resumo.
- Links externos (`http`, `mailto`, etc.) continuam externos e abrem no navegador padrão.

### Canvas

- Nós de texto, links, arquivos e imagens são convertidos para elementos nativos.
- Um canvas que referencia uma nota importada aponta para a nota correspondente.
- Grupos viram colunas; os elementos totalmente contidos em um grupo são vinculados à coluna e reorganizados pelo layout vertical.
- A posição dos elementos fora de grupos é preservada, com um deslocamento para caber no quadro.
- Arestas viram conectores; arestas inválidas ou sem alvo são ignoradas com aviso.

## Limitações conhecidas

- **Plugins e temas do Obsidian não são executados nem importados.** `.obsidian` é ignorado; Dataview, Templater, metadados de plugins e CSS snippets não têm efeito.
- **Dataview e blocos de consulta** entram como texto/código, não como resultados.
- **Transclusão** (`![[Nota]]`) vira um link para a nota, não conteúdo embutido.
- **Callouts** são renderizados como citações comuns; HTML é sanitizado.
- **Grupos de canvas** viram colunas e os itens são reorganizados verticalmente; a posição original dentro do grupo não é preservada como layout livre.
- **Links Markdown com espaços** no caminho entre `<...>` podem não ser resolvidos; prefira `[[...]]`.
- **Nomes repetidos** em pastas diferentes podem ser resolvidos pelo caminho mais curto; use `[[Pasta/Nota]]` para desambiguar.
- **Cofres grandes** têm limite de 20.000 arquivos; importe subpastas separadamente para o restante.
- **Arquivos de texto acima de 8 MB** são ignorados.
- **A importação não cria modelos/templates** a partir do cofre; use **Modelos → Salvar quadro atual** depois, se quiser.
- **Anexos não referenciados** só entram se a opção correspondente estiver ativada.

## Privacidade

- No desktop, a pasta é lida pelo backend Rust via seletor nativo; o conteúdo não passa por um servidor.
- No navegador, o seletor de pasta lê os arquivos localmente.
- Anexos são copiados para o armazenamento local do EliasNote (SQLite/IndexedDB), mantendo o cofre intacto.
- Links internos abrem dentro do app; links externos abrem no navegador padrão.
- Nenhum byte do cofre é enviado à rede durante a importação.

## Solução de problemas

| Problema | O que verificar |
| --- | --- |
| **Nada foi encontrado** | Selecione a raiz do cofre, que contém os `.md`; não selecione a pasta superior. |
| **Faltam imagens** | Confirme que os anexos estão dentro do cofre e que o link usa `![[...]]` ou caminho relativo válido. Ative “Anexos não referenciados” para importar imagens sem links. |
| **Links quebrados** | Veja a contagem de links não resolvidos no resumo; eles permanecem como texto. Use `[[Pasta/Nota]]` para desambiguar nomes repetidos. |
| **Canvas vazio** | O `.canvas` precisa ser JSON válido no formato JSON Canvas; arquivos inválidos aparecem como ignorados. |
| **Muitos arquivos** | Selecione uma subpasta do cofre e repita a importação; cada importação gera um workspace novo. |
| **Importação lenta** | A cópia de anexos grandes domina o tempo. Importe sem anexos não referenciados ou divida o cofre. |

## Desfazer e refazer

A importação inteira é uma única entrada no histórico. Use `Mod+Z` para remover o workspace recém-importado e `Mod+Shift+Z` para refazer. Se você já editou elementos depois da importação, o undo pode afetar apenas as alterações posteriores; nesse caso, exclua o workspace manualmente.

## Ver também

- [Funcionalidades](FEATURES.md) — notas, quadros aninhados e referências.
- [Dados e privacidade](DATA-AND-PRIVACY.md) — onde os anexos importados ficam armazenados.
- [Solução de problemas](TROUBLESHOOTING.md#importação-e-exportação) — falhas de leitura e limites.
