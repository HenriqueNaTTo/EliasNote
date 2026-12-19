# Backup e nuvem externa

O EliasNote é **local-first** e não tem nuvem própria nem sincronização automática entre dispositivos. Este tutorial mostra como usar serviços externos — Google Drive/Drive para desktop, OneDrive, Dropbox, iCloud Drive ou um repositório Git — para guardar backups e levar os quadros de uma máquina para outra.

> **Importante:** quem move e armazena os arquivos é o serviço externo escolhido. O aplicativo não faz login nem se conecta a essas contas.

## Como funciona

- **Desktop:** a pasta de dados reúne `eliasnote.sqlite3` (quadros, configurações e backups) e `attachments/` (bytes dos anexos). Caminhos:
  - Windows: `%APPDATA%\com.eliasnote.desktop\`
  - macOS: `~/Library/Application Support/com.eliasnote.desktop/`
  - Linux: `~/.local/share/com.eliasnote.desktop/`
- **Exportações:** JSON do workspace/quadro e Markdown **não incluem os anexos**; PNG e PDF são imagens renderizadas do quadro, não backups editáveis.
- **App web:** os dados ficam no IndexedDB daquele navegador e perfil; use exportar/importar JSON.

> **Atenção:** evite abrir a mesma pasta sincronizada em dois dispositivos ao mesmo tempo. SQLite com WAL, disputas de arquivo e sincronização em tempo real podem gerar arquivos de conflito ou corromper o banco.

## Google Drive, OneDrive, Dropbox e iCloud

### Método recomendado: cópia com o app fechado

1. Instale o cliente do serviço (Drive para desktop, OneDrive, Dropbox ou iCloud Drive) e escolha uma pasta local sincronizada.
2. Feche o EliasNote e confirme que ele não está aberto em outra máquina.
3. Copie a pasta de dados inteira para uma subpasta datada dentro da nuvem, por exemplo `EliasNote/backups/2026-12-19/`.
4. Abra o app e espere o envio terminar. Repita antes de atualizações e mantenha várias cópias antigas.
5. Para restaurar: feche o app, substitua a pasta de dados pela cópia desejada e confira no rodapé da sidebar se o armazenamento é SQLite.

### Pasta de dados ao vivo na nuvem (avançado)

Se quiser manter o banco dentro da pasta sincronizada sem copiar manualmente, mova a pasta de dados para dentro da nuvem e crie um link no caminho original. Prefira clientes em modo espelho/offline: arquivos sob demanda podem atrasar a gravação do SQLite.

**Windows (Prompt de Comando, com o app fechado):**

```bat
:: Troque os caminhos pelos do seu serviço e usuário
move "%APPDATA%\com.eliasnote.desktop" "C:\Users\SEU_USUARIO\Google Drive\EliasNote"
mklink /J "%APPDATA%\com.eliasnote.desktop" "C:\Users\SEU_USUARIO\Google Drive\EliasNote"
```

**macOS / Linux (terminal, com o app fechado):**

```bash
# macOS (exemplo com iCloud Drive; ajuste o caminho do seu serviço)
mv "$HOME/Library/Application Support/com.eliasnote.desktop" "$HOME/Library/Mobile Documents/com~apple~CloudDocs/EliasNote"
ln -s "$HOME/Library/Mobile Documents/com~apple~CloudDocs/EliasNote" "$HOME/Library/Application Support/com.eliasnote.desktop"

# Linux (exemplo com Dropbox)
mv "$HOME/.local/share/com.eliasnote.desktop" "$HOME/Dropbox/EliasNote"
ln -s "$HOME/Dropbox/EliasNote" "$HOME/.local/share/com.eliasnote.desktop"
```

> **Atenção:** no modo ao vivo, use **um dispositivo por vez**, espere a sincronização terminar antes de abrir em outra máquina e desconfie de arquivos de conflito/cópia. Na dúvida, use o backup por cópia.

## Repositório Git (versionado)

Um repositório **privado** no GitHub, GitLab ou Bitbucket guarda histórico versionado. Como o banco SQLite é binário, versione cópias datadas com o app fechado e nunca faça commit com o app aberto em outra máquina.

1. Crie um repositório privado e clone-o em uma pasta local, por exemplo `C:\Backups\eliasnote-backup`.
2. Use um script que copie a pasta de dados para `snapshots/AAAA-MM-DD/` e faça commit e push.
3. Ignore `*.sqlite3-wal` e `*.sqlite3-shm` no `.gitignore`; se quiser, versione só as exportações JSON/Markdown.

**PowerShell (Windows):**

```powershell
$pasta = "C:\Backups\eliasnote-backup"
$destino = Join-Path $pasta ("snapshots\" + (Get-Date -Format "yyyy-MM-dd"))
New-Item -ItemType Directory -Force $destino | Out-Null
Copy-Item "$env:APPDATA\com.eliasnote.desktop\*" $destino -Recurse -Force
Set-Location $pasta
git add snapshots
git commit -m "backup: $(Get-Date -Format 'yyyy-MM-dd')"
git push
```

**Bash (macOS/Linux):**

```bash
pasta="$HOME/Backups/eliasnote-backup"
destino="$pasta/snapshots/$(date +%F)"
mkdir -p "$destino"
# macOS: troque pela pasta em ~/Library/Application Support/com.eliasnote.desktop
cp -R "$HOME/.local/share/com.eliasnote.desktop/." "$destino/"
cd "$pasta"
git add snapshots
git commit -m "backup: $(date +%F)"
git push
```

**Alternativa leve (sem anexos):** exporte o workspace em **Configurações → Dados → Exportar workspace** e salve o JSON em `exports/` no repositório. O Git mostra o histórico do texto, mas anexos precisam ser reanexados manualmente.

> **Atenção:** repositório privado não é criptografia — o provedor consegue ler o que for enviado. Nunca commite tokens ou senhas e, para dados sensíveis, prefira um provedor confiável ou criptografe o backup antes.

## App web

O app web em [app.eliasnote.nattohen.dev](https://app.eliasnote.nattohen.dev) não acessa a pasta de dados nem o sistema de arquivos: os quadros ficam no IndexedDB daquele navegador e perfil.

1. Em **Configurações → Dados → Exportar workspace** (ou no menu de exportação do quadro), salve os arquivos JSON/Markdown em Downloads.
2. Mova os arquivos para a pasta do Drive/OneDrive/Dropbox ou para o repositório Git.
3. Em outro navegador ou máquina, use **Importar arquivo** para carregar o JSON e reanexe imagens e vídeos manualmente.

> Limpar os dados do site no navegador apaga o IndexedDB. Exporte o workspace antes.

## Qual método escolher

| Método | Inclui anexos | Automático | Risco | Quando usar |
| --- | --- | --- | --- | --- |
| Cópia para Drive/OneDrive/Dropbox | Sim | Manual ou agendada | Baixo | Backup recomendado, com o app fechado |
| Pasta ao vivo na nuvem (link/junction) | Sim | Sim (cliente da nuvem) | Médio/alto com dois dispositivos | Uma máquina por vez, arquivos sempre locais |
| Repositório Git privado | Sim | Script | Baixo | Histórico versionado e restauração pontual |
| Exportar JSON/Markdown | Não | Manual | Baixo | Texto, migração e app web |

## Como restaurar um backup completo

1. Feche o EliasNote em todas as máquinas.
2. Guarde a pasta de dados atual como segurança e substitua o conteúdo pela cópia ou snapshot desejado.
3. Abra o app e confirme no rodapé da sidebar que o armazenamento é SQLite e que quadros e anexos aparecem.
4. Se o app não abrir com a cópia, feche-o e volte à pasta anterior; tente um backup mais antigo.

O EliasNote continua local-first: não há criptografia ponta a ponta nem sincronização bidirecional embutidas. Quem move e guarda os arquivos é o serviço externo que você escolher.
