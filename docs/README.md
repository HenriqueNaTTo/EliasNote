# Documentação do EliasNote

O EliasNote é um aplicativo desktop **local-first** para organizar projetos visualmente em um canvas infinito. Esta pasta reúne a documentação do produto, da arquitetura e do processo de desenvolvimento.

> **Versão de referência:** 0.9.x (documentação escrita para a versão 0.9.3). Comandos e caminhos valem para o repositório atual.

## Comece por aqui

| Se você quer… | Leia | Tempo |
| --- | --- | --- |
| Instalar e criar o primeiro quadro | [Primeiros passos](GETTING-STARTED.md) | 10 min |
| Conhecer todos os recursos | [Funcionalidades](FEATURES.md) | 20 min |
| Aprender os atalhos | [Atalhos](SHORTCUTS.md) | 5 min |
| Trazer um cofre do Obsidian | [Importar do Obsidian](OBSIDIAN.md) | 10 min |
| Fazer backup na nuvem ou no Git | [Backup e nuvem externa](CLOUD.md) | 10 min |
| Entender onde ficam seus dados | [Dados e privacidade](DATA-AND-PRIVACY.md) | 8 min |
| Resolver um problema | [Solução de problemas](TROUBLESHOOTING.md) | — |
| Contribuir com o código | [Arquitetura](ARCHITECTURE.md) e [Desenvolvimento](DEVELOPMENT.md) | 30 min |
| Publicar uma versão | [Release](RELEASE.md) | 15 min |

## Trilhas de leitura

### Usuário novo

1. [Primeiros passos](GETTING-STARTED.md) — instalação, tour da interface e primeiro quadro.
2. [Funcionalidades](FEATURES.md) — o que cada elemento faz e quando usar.
3. [Atalhos](SHORTCUTS.md) — produtividade no canvas, nas notas e no desenho.
4. [Dados e privacidade](DATA-AND-PRIVACY.md) — autosave, backups, exportação e limites do modo offline.
5. [Backup e nuvem externa](CLOUD.md) — como guardar e levar os quadros com Drive, OneDrive, Dropbox ou Git.

### Quem está migrando de outra ferramenta

1. [Importar do Obsidian](OBSIDIAN.md) — o que é convertido, o que não é e como resolver links quebrados.
2. [Funcionalidades](FEATURES.md#quadros-workspaces-e-abas) — como workspaces, quadros aninhados e colunas representam a hierarquia do cofre.
3. [Solução de problemas](TROUBLESHOOTING.md#importação-e-exportação) — falhas de leitura, anexos e limites de tamanho.

### Desenvolvedor

1. [Arquitetura](ARCHITECTURE.md) — camadas, domínio, estado, persistência e decisões de projeto.
2. [Desenvolvimento](DEVELOPMENT.md) — ambiente, comandos, testes, backend Rust e convenções.
3. [Release](RELEASE.md) — workflow, instaladores, updater e solução de problemas de publicação.
4. [Dados e privacidade](DATA-AND-PRIVACY.md) — contrato de armazenamento e comportamento dos adaptadores.

### Mantenedor de release

1. [Release](RELEASE.md) — fluxo único, versão, tag, assets e rollback.
2. [Desenvolvimento](DEVELOPMENT.md#testes) — o que a suíte cobre e como rodar recortes.
3. [Solução de problemas](TROUBLESHOOTING.md#atualização-e-release) — falhas de CI, instalador e updater.

## Mapa da documentação

```text
docs/
├── README.md              este hub: trilhas, conceitos e convenções
├── GETTING-STARTED.md     instalação, tour e primeiro quadro
├── FEATURES.md            guia funcional por tarefa
├── SHORTCUTS.md           teclas globais, canvas, notas e desenho
├── OBSIDIAN.md            importação de cofres Obsidian
├── CLOUD.md               backup e nuvem externa (Drive, OneDrive, Git)
├── DATA-AND-PRIVACY.md    armazenamento local, backups e privacidade
├── TROUBLESHOOTING.md     problemas comuns por área
├── ARCHITECTURE.md        visão técnica e decisões de engenharia
├── DEVELOPMENT.md         ambiente, comandos, testes e backend
├── RELEASE.md             publicação, instaladores e updater
└── MONETIZACAO.md         estudo interno de estratégia (não é funcionalidade)
```

Os guias principais também aparecem na aba **Documentação** do site. Os arquivos desta pasta são a referência técnica e a fonte para manter o site e o app coerentes.

## Conceitos essenciais

| Conceito | O que é | Onde aparece |
| --- | --- | --- |
| **Workspace** | Agrupamento de quadros, abas e configurações de navegação. | Seletor no topo da barra lateral |
| **Quadro** | Um canvas com elementos, conectores e subquadros. Pode estar aninhado em outro quadro. | Árvore lateral, abas e cartão de quadro |
| **Elemento** | Item do canvas: nota, texto, tarefa, imagem, desenho etc. | Canvas e inspector |
| **Coluna** | Container de layout: seus filhos são reposicionados e movidos junto com ela. | Menu de criação e inspector |
| **Painel** | Fundo colorido independente, sempre atrás dos elementos. Não guarda filhos. | Barra inferior do canvas e inspector |
| **Conector** | Linha, curva ou cotovelo entre elementos ou pontos livres. | Ferramenta conector (`R`) |
| **Referência** | Vínculo `node:<id>` ou `board:<id>` usado por links internos e backlinks. | Aba **Refs** do inspector |
| **Modelo** | Payload reutilizável que cria um conjunto de elementos e conectores. | Galeria **Modelos** |
| **Backup** | Snapshot completo do estado local, com retenção configurável. | **Backups** (`Mod+Shift+B`) |

### A diferença que mais confunde: painel × coluna

- Uma **coluna** organiza elementos: os filhos têm `parentId` da coluna e o layout é recalculado. Mover a coluna move os filhos.
- Um **painel** é apenas um fundo: não tem filhos, não aparece no topo dos elementos e não altera o layout. Ao mover o painel, o app move os elementos **totalmente contidos** nele; elementos parcialmente sobrepostos ficam onde estão.

## Convenções usadas nesta documentação

- `Mod` significa **Ctrl** no Windows/Linux e **⌘** no macOS.
- Caminhos como `src/features/canvas/Canvas.tsx` são relativos à raiz do repositório.
- Comandos são executados na raiz do repositório, salvo indicação de outra pasta.
- `…` em exemplos de caminho representa o diretório de dados do usuário.
- A documentação descreve o comportamento **atual**; recursos marcados como “legado” continuam acessíveis, mas não são o caminho recomendado.

## O que é documentação de produto e o que é documentação interna

- **Produto:** `GETTING-STARTED`, `FEATURES`, `SHORTCUTS`, `OBSIDIAN`, `CLOUD`, `DATA-AND-PRIVACY` e `TROUBLESHOOTING`.
- **Engenharia:** `ARCHITECTURE`, `DEVELOPMENT` e `RELEASE`.
- **Estratégia:** `MONETIZACAO` é um estudo de negócio. Nada nele está implementado no app.

## Mantendo a documentação atualizada

Sempre que uma mudança alterar comportamento, interface, formato de dados ou processo de release:

1. Atualize o guia funcional afetado (`FEATURES`, `SHORTCUTS`, `OBSIDIAN`, `CLOUD` ou `DATA-AND-PRIVACY`).
2. Se houver impacto técnico, atualize `ARCHITECTURE` e `DEVELOPMENT`.
3. Se o fluxo de publicação mudar, atualize `RELEASE`.
4. Se a mudança for visível no site, atualize `src/landing/data.ts`, `src/landing/site.ts` e os quatro locales em `src/landing/i18n/locales/`.
5. Rode `npm run typecheck` e `npm test` quando houver código ou conteúdo estruturado alterado.
6. Confira os links relativos desta pasta antes de abrir o PR.

> **Dica:** para uma revisão rápida, comece pelos títulos e pelas tabelas. Se uma tabela deixou de ser verdadeira, o restante do texto geralmente também ficou.
