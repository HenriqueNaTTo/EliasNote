# Dados e privacidade

O EliasNote é **local-first**: quadros, anexos, configurações e backups ficam no seu dispositivo. Não há conta, servidor de sincronização, telemetria ou upload de conteúdo.

## Onde ficam os dados

### Aplicativo desktop

| Plataforma | Pasta de dados |
| --- | --- |
| Windows | `%APPDATA%\com.eliasnote.desktop\` |
| macOS | `~/Library/Application Support/com.eliasnote.desktop/` |
| Linux | `~/.local/share/com.eliasnote.desktop/` |

Dentro dela:

```text
com.eliasnote.desktop/
├── eliasnote.sqlite3      documentos, configurações e snapshots de backup
├── eliasnote.sqlite3-wal  journal do SQLite (quando o app está aberto)
├── eliasnote.sqlite3-shm  memória compartilhada do SQLite
└── attachments/           anexos copiados para o armazenamento local
```

O Windows também pode manter cache do WebView em `%LOCALAPPDATA%\com.eliasnote.desktop`; isso não é o banco de quadros. O instalador visual usa `%LOCALAPPDATA%\EliasNote` para os arquivos do programa.

### Navegador (app web e desenvolvimento)

No app web (`https://app.eliasnote.nattohen.dev`, build estático servido pela Vercel) ou em `npm run dev`, o app usa o IndexedDB `eliasnote`, com as object stores:

- `documents` — documentos `app`, `settings` e `board:<id>`;
- `attachments` — blobs de imagens, vídeos e arquivos;
- `backups` — snapshots.

Se o IndexedDB não estiver disponível, o app cai para um adaptador em memória; nesse caso, os dados **não** sobrevivem ao recarregamento.

> **Nota:** o app web é hospedado como site estático; a Vercel apenas entrega os arquivos do app e pode manter logs de acesso padrão da requisição HTTP. O conteúdo dos quadros, anexos e backups **não** é enviado — fica no IndexedDB daquele navegador/perfil.

> **Dica:** o rodapé da barra lateral mostra **SQLite**, **IndexedDB** ou **Memória** e o estado do último salvamento.

## Como o autosave funciona

- O store é observado por um serviço de persistência.
- Apenas os **quadros alterados** e os metadados afetados são gravados.
- A gravação tem debounce (padrão **700 ms**, configurável) e é enfileirada para não bloquear a interface.
- Ao fechar/ocultar a janela, o app tenta gravar o que estiver pendente.
- O indicador mostra **Salvando…**, **Salvo há …** ou **Falha ao salvar**.
- `Mod+S` força uma gravação imediata.
- Se o app falhar antes de gravar, a última alteração pode ser perdida; por isso existem backups.

### O que é gravado

| Documento | Conteúdo |
| --- | --- |
| `app` | Workspaces, ordem, abas ativas, viewports e modelos personalizados |
| `settings` | Tema, atalhos, autosave, backups, largura do inspector e demais preferências |
| `board:<id>` | Elementos, conectores, ordem dos filhos e metadados do quadro |

Os anexos são imutáveis e referenciados por `attachmentId`. O banco guarda o caminho/metadado; os bytes ficam em `attachments/` (desktop) ou na object store `attachments` (navegador).

## Backups

### Como criar

- **Manual:** abra **Backups** (`Mod+Shift+B`) e clique em **Criar backup agora**, ou use **Configurações → Dados → Criar backup**.
- **Automático:** o serviço verifica o intervalo configurado (desativado, 10, 20, 30 ou 60 min) e cria um snapshot quando necessário.
- **Retenção:** o número de snapshots mantidos é configurável (padrão 20).

### O que o snapshot contém

Um backup inclui:

- o documento `app` (workspaces, abas, viewports, modelos);
- as configurações;
- todos os quadros (elementos, conectores e metadados).

Um backup **não inclui os bytes dos anexos**. Ele referencia os `attachmentId` existentes no armazenamento local. Se um anexo for apagado do armazenamento, restaurar um snapshot antigo não o recria.

### Restaurar

1. Abra **Backups** (`Mod+Shift+B`).
2. Escolha o snapshot e clique em **Restaurar**.
3. Confirme. O estado atual é substituído pelo snapshot **sem criar um backup automático do estado atual**.
4. A restauração substitui o estado e **limpa o histórico**; não há undo automático. Crie um backup do estado atual antes de restaurar se precisar voltar.

### Backup completo (com anexos)

Para levar tudo para outra máquina:

1. Feche o EliasNote.
2. Copie a pasta de dados inteira (incluindo `attachments/`).
3. No destino, feche o app e substitua a pasta de dados.
4. Abra o EliasNote e confira o rodapé da sidebar.

No navegador (app web ou desenvolvimento), não há uma pasta para copiar; use exportação JSON para os quadros e reimporte/reatache os arquivos manualmente. Exportar JSON **não** embute anexos.

Para usar Google Drive/Drive para desktop, OneDrive, Dropbox ou um repositório Git como backup externo, siga o tutorial em [Backup e nuvem externa](CLOUD.md).

## Exportação e importação

| Recurso | Inclui anexos? | Observações |
| --- | --- | --- |
| JSON do quadro | Não | Reimportável; mantém referências por `attachmentId`, que podem não existir em outra instalação |
| JSON do workspace | Não | Gerado em **Configurações → Dados → Exportar workspace** |
| Markdown | Não | Texto legível; mídia é listada pelo nome |
| PNG/PDF | Sim, visualmente | Imagem renderizada do quadro; não é um backup editável |
| SVG de desenho | Sim, vetorial | Apenas o desenho selecionado |
| Snapshot de backup | Não | Inclui quadros e configurações, não os bytes dos anexos |

> **Para arquivamento de longo prazo**, copie a pasta de dados inteira ou mantenha os arquivos originais junto do JSON. O JSON é ótimo para estrutura e texto, mas não é um contêiner de mídia.

## Privacidade e rede

O EliasNote não envia conteúdo para servidores. As exceções são todas iniciadas por você ou pelo verificador de atualizações:

| Chamada | Quando acontece | O que trafega |
| --- | --- | --- |
| `api.github.com/repos/.../releases/latest` | Ao abrir e a cada 6 horas | Nenhum dado do usuário; apenas a consulta da release |
| Download do instalador | Ao clicar em **Atualizar** | O instalador é baixado do GitHub para a pasta de downloads |
| Abertura de link externo | Ao clicar em um link | O endereço é aberto no navegador padrão |
| Importação do Obsidian | Ao importar um cofre | Nada sai da máquina; leitura e cópia locais |

O app não tem analytics, crash reporting, login ou sincronização. A CSP do Tauri restringe scripts, estilos e conexões; o protocolo de assets é limitado à pasta de dados do app.

## Segurança

- O banco SQLite e os anexos **não são criptografados em repouso**. A proteção é a conta do sistema operacional e as permissões da pasta.
- Instaladores e atualizações **não são assinados digitalmente**. O download usa HTTPS e o instalador é aberto pelo sistema; confira a origem (repositório oficial) antes de executar.
- O app sanitiza Markdown e HTML (DOMPurify) e restringe cores inline a `#hex`.
- Arquivos importados são tratados como dados; não são executados.
- Evite abrir cofres ou arquivos de origem desconhecida em qualquer aplicativo.

## Apagar dados

### Desktop

1. Feche o EliasNote.
2. Apague a pasta de dados da plataforma (tabela acima).
3. Se quiser remover também o programa, use o desinstalador. No Windows, o assistente oferece uma opção explícita para apagar quadros, anexos e configurações; por padrão, os dados são mantidos.

### Navegador (app web e desenvolvimento)

- Limpe os dados do site nas ferramentas de desenvolvedor (IndexedDB `eliasnote` e armazenamento local). No app web, o IndexedDB é por origem (`app.eliasnote.nattohen.dev`) e por perfil do navegador.
- Não há botão universal de “apagar tudo” no app; a remoção é feita pelo armazenamento do navegador.

> **Atenção:** apagar a pasta de dados remove quadros, anexos e backups de uma vez. Exporte o que precisa antes.

## Migrações e compatibilidade

- Os documentos têm versão de dados (`CURRENT_DATA_VERSION = 3`) e passam por migração na leitura.
- Campos desconhecidos são preservados; campos ausentes recebem padrões.
- Painéis antigos (colunas com `panel: true`) são convertidos para o tipo `panel`, com os ex-filhos desanexados e as posições mantidas.
- Desenhos antigos mantêm `scene` (Excalidraw); desenhos novos usam `sketch` (motor nativo) e o campo `drawingEngine`.
- Imagens inseridas no desenho nativo ficam embutidas em `sketch.elements` como data URL; por isso fazem parte dos snapshots, exportações e backups do quadro (diferente dos anexos, que ficam fora dos backups).
- Um documento parcialmente corrompido é normalizado; nós inválidos podem ser descartados em vez de derrubar o app.

## Ver também

- [Primeiros passos](GETTING-STARTED.md) — instalação e primeira execução.
- [Backup e nuvem externa](CLOUD.md) — Drive, OneDrive, Dropbox, Git e restauração.
- [Funcionalidades](FEATURES.md) — autosave, backups e exportação no contexto de uso.
- [Solução de problemas](TROUBLESHOOTING.md) — falhas de gravação, restauração e armazenamento.
- [Release](RELEASE.md) — instaladores, atualizações e assinatura.
