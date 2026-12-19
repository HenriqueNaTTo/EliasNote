# Release

O EliasNote publica releases pelo GitHub Actions: um push de tag `v*` dispara checks, cria a release e compila instaladores para Windows, Linux e macOS. O site (Vercel) e o app web (`app.eliasnote.nattohen.dev`, segundo projeto Vercel) são publicados pelo push na `main`.

## Pré-requisitos

- Repositório no GitHub com Actions habilitado.
- `GITHUB_TOKEN` ou `GH_TOKEN` recomendado para elevar o limite da API durante o acompanhamento. Sem token, o script pode aguardar a janela de limite ou interromper o acompanhamento — a release e o push já terão acontecido.
- Nenhum secret extra: o workflow usa o `GITHUB_TOKEN` embutido com `contents: write`.
- Assinatura de código é opcional. Sem certificados, o Windows exibe SmartScreen e o macOS bloqueia o app até liberação manual.

## Publicar com um comando

```bash
npm run release -- "feat: descrição da mudança"
npm run release -- "feat: recurso novo" --minor
npm run release -- --version 1.0.0
npm run release -- --dry-run
```

O script `scripts/release.mjs`:

1. valida branch (`main` por padrão), sincronia com `origin`, conflitos e tags existentes;
2. avisa se mudou código do app sem mudar nada em `src/landing`;
3. roda `typecheck`, `npm test`, `npm run build` e `npm run build:site`;
4. roda `cargo check --locked` em `src-tauri` e `setup/src-tauri` quando há `.rs`/`Cargo.toml` alterado;
5. sincroniza a versão nos manifestos, site e `Cargo.lock`;
6. roda `typecheck` novamente com a versão nova;
7. faz `git add -A` + commit, cria a tag anotada `vX.Y.Z`, empurra `main --follow-tags`;
8. acompanha o workflow da tag até o fim e lista os assets.

> **Atenção:** o script usa `git add -A`. Revise `git status` antes de rodar; arquivos não rastreados também entram no commit.

## App web (`app.eliasnote.nattohen.dev`)

O app também roda no navegador, em build próprio (`npm run build:web` → `vite.config.web.ts`), publicado como um **segundo projeto Vercel** ligado ao mesmo repositório. Site e app compartilham o `vercel.json`; o script `scripts/vercel-build.mjs` escolhe o alvo:

- `ELIASNOTE_DEPLOY_TARGET=site` (padrão) ou domínio de produção que não comece com `app.` → `npm run build:site` (landing em `dist-site`);
- `ELIASNOTE_DEPLOY_TARGET=app` ou domínio de produção `app.*` → `npm run build:web -- --outDir dist-site` (somente o SPA, sem landing/setup).

Como o `vercel.json` sobrepõe as configurações de build do painel, os dois projetos usam o mesmo `buildCommand` e `outputDirectory`; o alvo vem da variável de ambiente (ou do domínio de produção do projeto).

### Configuração no painel da Vercel

1. **Projeto do site** (existente): nada muda no painel; ele continua gerando a landing.
2. **Novo projeto do app:** Vercel → **Add New → Project** → importe o mesmo repositório `HenriqueNaTTo/EliasNote`. Nome sugerido: `eliasnote-app`. Framework `Vite`, Root Directory `.`.
3. **Variável de ambiente do projeto do app:** `ELIASNOTE_DEPLOY_TARGET=app` em Production, Preview e Development (Settings → Environment Variables). Ela garante o build do app mesmo antes do domínio próprio ou em previews.
4. **Domínio:** no projeto do app, Settings → Domains → **Add Existing** → `app.eliasnote.nattohen.dev`.
5. **DNS** (no provedor de DNS de `nattohen.dev`, caso não use os nameservers da Vercel):
   - crie um `CNAME` com nome `app` (ou `app.eliasnote` se a zona for `nattohen.dev`) apontando para o destino exibido pela Vercel no projeto (algo como `d1d4fc829fe7bc7c.vercel-dns-017.com`; use o valor da tela);
   - não deixe registros `A`/`AAAA` conflitantes no mesmo nome;
   - se o domínio já pertencer a outra conta/projeto Vercel, adicione o `TXT` de verificação `_vercel` (ou `_vercel.eliasnote`) exibido no painel;
   - com `nattohen.dev` nos nameservers da Vercel, o registro é criado automaticamente.
6. Aguarde a emissão do certificado (Settings → Domains) e valide `https://app.eliasnote.nattohen.dev`.

Cada push na `main` gera um deploy do site e outro do app. O build copia fontes e dados do Excalidraw para `excalidraw-assets/` (`scripts/copy-excalidraw-assets.mjs`) e injeta `__APP_VERSION__` a partir do `package.json`. Os dados do app web ficam no IndexedDB do navegador (por origem/perfil); a Vercel só entrega arquivos estáticos, sem funções de servidor.

```bash
npm run build:web                                               # SPA em dist-web/
$env:ELIASNOTE_DEPLOY_TARGET="app"; node scripts/vercel-build.mjs   # simula o projeto do app (PowerShell)
npm run build:site                                              # landing em dist-site/
```

### Opções

| Opção | Efeito |
| --- | --- |
| `--patch` | Incremento de patch (padrão) |
| `--minor` | Incremento de minor |
| `--major` | Incremento de major |
| `--version x.y.z` | Versão explícita (sobrepõe o incremento) |
| `--branch <nome>` | Branch de push (padrão `main`) |
| `--dry-run` | Mostra o plano sem alterar nada |
| `--skip-checks` | Pula typecheck/testes/build (emergência) |
| `--skip-cargo` | Pula `cargo check` (emergência) |
| `--no-watch` | Não acompanha o workflow |
| `--timeout <min>` | Tempo máximo de acompanhamento (padrão 45) |
| `-m`, `--message` | Mensagem do commit |

Use `--skip-checks`/`--skip-cargo` somente quando o CI já validou a mudança ou quando o ambiente local impede o build. A release ainda passa pelos checks do workflow.

## Fluxo manual

Equivalente, para quebrar em etapas:

```bash
npm run version:set 0.9.4
git add -A
git commit -m "chore: release v0.9.4"
git tag -a v0.9.4 -m "EliasNote v0.9.4"
git push origin main --follow-tags
```

A tag `v*` dispara o workflow. O workflow roda `set-version.mjs` com a tag antes do build, então os artefatos saem com a versão da tag mesmo que os manifestos estejam desatualizados.

### O que `version:set` altera

- `package.json`
- `src-tauri/tauri.conf.json`
- `src-tauri/Cargo.toml`
- `setup/src-tauri/tauri.conf.json`
- `setup/src-tauri/Cargo.toml`
- `src/landing/site.ts` (`APP_VERSION`)
- `src-tauri/Cargo.lock` (pacote `eliasnote`)
- `setup/src-tauri/Cargo.lock` (pacote `eliasnote-setup`)

A versão do site também é comparada com o histórico de releases tipado em `src/landing/releases.ts`/`Updates.tsx`; o `typecheck` depois do bump pega esquecimentos.

## O que o workflow faz

`.github/workflows/release.yml`:

| Job | Runner | O que faz |
| --- | --- | --- |
| `checks` | Ubuntu 22.04 | `npm ci`, `typecheck`, `npm test`, `npm run build` |
| `release` | Ubuntu 22.04 | Gera notas via `generate-notes`, cria/reaproveita a release, marca pré-release se a tag tiver sufixo |
| `build` | Matriz | Compila e envia os instaladores para a release |
| `summary` | Ubuntu 22.04 | Publica o resultado no job summary |

Matriz de build:

| Alvo | Runner | Bundles |
| --- | --- | --- |
| Windows x64 | `windows-latest` | MSI (WiX) + assistente visual `.exe` |
| Linux x64 | `ubuntu-22.04` | AppImage, `.deb` e `.rpm` |
| macOS universal | `macos-latest` | `.dmg` com `universal-apple-darwin` |

O job `release` publica a release **antes** das builds. O upload do assistente visual usa o `release_id`, então reexecutar a mesma tag substitui assets existentes sem duplicar nomes.

### Assets esperados

- **Windows:** `EliasNote_<versão>_x64-setup.exe` (assistente visual) e `EliasNote_<versão>_x64_en-US.msi`.
- **Linux:** `.AppImage`, `.deb` e `.rpm`.
- **macOS:** `.dmg` universal.

O instalador NSIS clássico (`--bundles nsis`) continua disponível localmente, mas **não** é publicado pelo CI: ele sai com o mesmo nome do assistente visual e um sobrescreveria o outro.

## Pré-releases

Tags com sufixo (`v0.10.0-beta.1`, `v1.0.0-rc.1`) são publicadas como **pré-release**. O updater consulta `releases/latest`, que ignora pré-releases; quem está na versão estável não recebe uma pré-release automaticamente.

## Atualização no app

Depois que a release é publicada:

- o app consulta `https://api.github.com/repos/HenriqueNaTTo/EliasNote/releases/latest` ao abrir e a cada 6 horas;
- se houver versão mais nova, mostra **Atualizar** no topo direito;
- o clique escolhe o asset da plataforma:
  - Windows: `.exe` de setup, depois qualquer `.exe`, depois `.msi`;
  - macOS: `.dmg`;
  - Linux: `.AppImage`, depois `.deb`, depois `.rpm`;
- no desktop, o comando Rust `download_update_installer` baixa com `curl` para Downloads/temp e abre o instalador;
- no navegador, o asset é aberto em uma nova aba;
- **Configurações → Sobre** mostra a versão instalada, a verificação manual e o mesmo download.

Releases são baixadas por HTTPS, mas **não há verificação de assinatura** no updater. A confiança está na origem do GitHub e na integridade do HTTPS.

## Instaladores

### Assistente visual (Windows)

O `.exe` publicado é um app Tauri próprio (`setup/`), com etapas de boas-vindas, opções, instalação e conclusão. Ele:

- instala só para o usuário atual em `%LOCALAPPDATA%\EliasNote`, sem UAC;
- copia o app e o próprio assistente como `uninstall.exe`;
- cria atalhos via `WScript.Shell`;
- registra em **Aplicativos** com tamanho estimado;
- preserva `%APPDATA%\com.eliasnote.desktop` por padrão na remoção, com opção explícita de apagar dados;
- é reutilizado para atualizar: a versão instalada é detectada no registro.

Build local:

```bash
npm run setup:build
# saída: dist-setup/EliasNote_<versão>_x64-setup.exe
```

O payload `setup/src-tauri/payload/eliasnote.exe` e os ícones são gerados; não versione o payload. `cargo build` isolado em `setup/src-tauri` falha até o payload existir.

### MSI

O MSI (WiX) usa o instalador padrão do Tauri e cobre instalação silenciosa:

```powershell
msiexec /i EliasNote_<versão>_x64_en-US.msi /qn
```

### NSIS clássico

O template `src-tauri/installer/installer.nsi` é uma cópia do template oficial com identidade visual da marca (BMPs, paleta e textos pt-BR). O build local:

```bash
npm run tauri build -- --bundles nsis
```

As artes são commitadas; depois de mexer na marca, rode `npm run installer:assets`. O teste `src/test/installerAssets.test.ts` falha se os BMPs ficarem desatualizados ou se o template perder um placeholder usado pelo bundler.

Ao atualizar o `@tauri-apps/cli`, compare o template local com `crates/tauri-bundler/src/bundle/windows/nsis/installer.nsi` da tag correspondente no repositório do Tauri e traga as mudanças de lógica (WebView2, MultiUser, reinstalação, `/P`, `/S`, `/UPDATE`).

### macOS e Linux

- macOS: `.dmg` universal; sem assinatura/notarização, o Gatekeeper pode bloquear. Libere com `xattr -dr com.apple.quarantine /Applications/EliasNote.app` ou assine com certificado.
- Linux: AppImage (executável), `.deb` e `.rpm`; dependências WebKitGTK 4.1. O AppImage é marcado como executável pelo updater após o download.

## Ajustar a matriz

Edite `build.strategy.matrix.include` em `.github/workflows/release.yml`:

- **Só Windows:** mantenha apenas a entrada `Windows (x64)`.
- **macOS por arquitetura:** troque `args` para `aarch64-apple-darwin` (`macos-latest`) ou `x86_64-apple-darwin` (`macos-13`) e remova o passo que adiciona os alvos do Rust.
- **Bundles específicos:** informe em `args`, por exemplo `--bundles msi` ou `--bundles deb,appimage`.

Se mudar o runner Linux, ajuste a lista de pacotes do passo **Dependências do sistema (Linux)**.

## Conferir antes da tag

```bash
npm ci
npm run typecheck && npm test && npm run build
npm run build:site
npm run tauri build -- --bundles nsis      # Windows
```

O release script já executa a maior parte disso. O build local do Tauri é o teste mais próximo do instalador final.

## Rollback e correções

- **App web com bug:** publique uma nova versão patch; para conter imediatamente, faça rollback/promova um deploy anterior em Vercel → Deployments (o site e o app têm projetos separados).
- **Domínio do app não valida:** confira o `CNAME` e o `TXT` exibidos em Settings → Domains do projeto do app e remova registros conflitantes.
- **Release com bug:** publique uma nova versão patch com a correção; não mova a tag de uma release já publicada.
- **Workflow falhou em uma plataforma:** corrija a causa e use **Re-run failed jobs**; os assets vão para a mesma release.
- **Release criada como rascunho:** o workflow recria/reaproveita a release; para publicar manualmente, edite a release no GitHub.
- **Tag errada antes do push:** apague a tag local (`git tag -d vX.Y.Z`) e refaça. Se já foi enviada, prefira uma nova versão em vez de reescrever a tag.
- **Asset faltando:** confira o job `build` correspondente; o assistente visual é enviado em um passo separado do MSI.

## Problemas comuns

| Sintoma | O que verificar |
| --- | --- |
| `cargo` reclama da versão no `Cargo.lock` | Rode `cargo check` em `src-tauri` ou `cargo update -p eliasnote`; o release usa `--locked`. |
| Linux falha no build | Instale `libwebkit2gtk-4.1-dev`, `librsvg2-dev`, `patchelf`, `libxdo-dev` e `libssl-dev`; confira o runner. |
| macOS “app is damaged” | Build sem assinatura; use o comando de quarentena ou assine/notarize. |
| Windows SmartScreen | Esperado sem assinatura; o usuário precisa confirmar. |
| Updater não vê a versão | A release é pré-release/rascunho, a API está limitada ou a versão instalada é igual/maior. |
| Download do instalador falha | `curl` no PATH, conexão com GitHub e espaço em disco; veja o toast de erro. |
| Workflow não aparece | Confirme o push da tag (`git push origin vX.Y.Z`) e o gatilho `push.tags` em `release.yml`. |
| Release sem notas | `generate-notes` pode falhar; o workflow usa uma nota padrão e segue. |

## Segurança da cadeia de suprimentos

- Fixe actions por versão maior (`@v4`, `@v0`) e revise atualizações.
- Não coloque secrets em logs; o workflow usa o token embutido.
- O instalador visual é gerado a partir do binário compilado no próprio job; o payload não é versionado.
- A release publica checksums? Não no fluxo atual. Se precisar, adicione um passo de `sha256sum` e anexe o arquivo.
- Assinatura de código e notarização são o próximo passo para reduzir avisos do sistema.

## Ver também

- [Desenvolvimento](DEVELOPMENT.md) — comandos e testes.
- [Dados e privacidade](DATA-AND-PRIVACY.md) — pastas e atualização.
- [Solução de problemas](TROUBLESHOOTING.md#atualização-e-release) — sintomas por área.
