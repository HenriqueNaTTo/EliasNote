# Estudo de monetização — EliasNote

> Documento de estratégia, não de implementação. Nada aqui está no app.
> Data: 30/11/2026 · versão: 0.9.1 (beta) · câmbio de referência: US$ 1 = R$ 5,50

## 1. Ponto de partida (fatos do produto)

| Fato | Consequência para o negócio |
| --- | --- |
| App desktop **local-first** (Tauri 2 + React + SQLite), sem conta, servidor ou sync — e o site vende isso ("No cloud. No account. No surprises.") | A nuvem só pode ser vendida como **opcional**, nunca como requisito |
| Público: **game devs** (solo/indie e estúdios pequenos), com templates de GDD, level design, sistemas e sprint | Nicho pequeno, mas com disposição a pagar acima da média de "app de notas" |
| Licença **MIT**, repositório público | Cobrar por função local é frágil (fork trivial). O que se vende é **serviço**, **conteúdo** e **colaboração** |
| Backups rotativos locais + export JSON já existem | O primeiro produto de nuvem pode ser *backup versionado*, não sync bidirecional |
| Autosave incremental **por quadro** (sem CRDT) | Collaboration em tempo real é caro; sync entre dispositivos é viável com resolução por elemento |
| Sem telemetria hoje | Não há dado de conversão/uso — qualquer projeção abaixo é **cenário**, não previsão |
| 1 dev, 9 versões em 9 dias (0.2.0 → 0.9.1) | Velocidade de entrega é o ativo; custo fixo baixo permite ticket baixo |

## 2. As duas hipóteses em disputa

| Critério | Assinatura só de IA | Serviço de nuvem (sync/backup) |
| --- | --- | --- |
| Esforço para lançar | 2–4 semanas (proxy + prompts + licença) | 3–6 meses (auth, storage, conflitos, E2E, migração) |
| Custo variável por usuário | R$ 3–20/mês (texto barato, imagem cara) | R$ 0,20–1,00/mês |
| Valor percebido | "Legal, mas eu já tenho ChatGPT/Copilot" | "Não quero perder 6 meses de GDD" |
| Retenção / churn | Churn alto: cancela quando o hype passa | Churn baixo: os dados ficam lá |
| Recorrência natural | Fraca | Forte |
| Conflito com o posicionamento | Médio (manda o GDD do cliente para fora) | Alto ("sem nuvem" é argumento de venda atual) |
| Barreira competitiva | Quase nula (qualquer fork pluga uma API) | Média (ops, confiança, E2E, NDA de estúdio) |
| Ticket sustentável | Baixo | Médio |

**Leitura:** a IA tem margem alta e custo de entrada baixo, mas é **commodity** e sozinha não sustenta assinatura. A nuvem tem custo marginal quase zero e **dor real**, mas exige engenharia pesada e reposicionamento de marca. Nenhuma das duas é a resposta isolada.

## 3. Custos reais

### 3.1 Fixos mensais (referência R$ 5,50/US$)

| Item | Custo | Quando entra |
| --- | --- | --- |
| Domínio | ~R$ 5/mês (R$ 60/ano) | já |
| Hospedagem do site (Vercel Hobby) | R$ 0 | já |
| GitHub (repo público, releases, Actions) | R$ 0 | já |
| Assinatura de código Windows (Azure Artifact Signing, Basic) | ~US$ 10/mês ≈ R$ 55 | antes do 1.0 (sem isso o SmartScreen assusta) |
| Apple Developer (notarização macOS) | US$ 99/ano ≈ R$ 45/mês | quando o público macOS importar |
| Supabase Pro (auth + Postgres + 100k MAU) | US$ 25/mês ≈ R$ 138 | ao lançar nuvem |
| Storage de anexos (Cloudflare R2, US$ 0,015/GB-mês, egress grátis) | ~R$ 0,08/GB/mês | ao lançar nuvem |
| E-mail transacional (Resend) | R$ 0–110/mês | nuvem/billing |
| Contador | R$ 150–350/mês | ao faturar |
| MEI (DAS) ou Simples Nacional | ~R$ 80/mês (MEI) | ao faturar — confirmar limites com contador |

- **Base sem monetização:** R$ 60–110/mês.
- **Com nuvem + IA gerenciada:** R$ 250–450/mês fixos + variável.

### 3.2 Custo variável de IA (medido com preços públicos de API em 11/2026)

Token de modelos pequenos hoje custa quase nada (ex.: US$ 0,05/1M entrada e US$ 0,25/1M saída na faixa barata; US$ 2/1M e US$ 10/1M na faixa média).

| Ação típica | Tokens (entrada + saída) | Custo por ação |
| --- | --- | --- |
| Resumir nota, brainstorming curto (modelo barato) | 10k + 1,5k | **R$ 0,005** |
| Revisar/expandir seção de GDD (modelo médio) | 10k + 1,5k | **R$ 0,19** |
| Gerar GDD completo de um sistema (modelo médio) | 20k + 8k | **R$ 0,66** |
| Gerar imagem de moodboard | ~2k saída | **R$ 0,35–0,65** |

Consumo mensal estimado de um usuário Pro ativo:

| Perfil | Consumo | Custo de IA |
| --- | --- | --- |
| Casual | 50 curtas + 8 médias + 2 longas | **~R$ 3/mês** |
| Pesado | 300 curtas + 40 médias + 20 longas + 30 imagens | **~R$ 25–35/mês** |
| Abusivo (sem limite) | — | R$ 100+/mês |

**Conclusão:** o custo de IA não inviabiliza o produto, mas **obriga a ter franquia**. Imagem é o item que estoura; texto é centavos.

### 3.3 Taxas de pagamento — o detalhe que define o preço

Lemon Squeezy/Paddle (merchant of record): **5% + US$ 0,50** por transação, e resolvem VAT/imposto internacional por você.
Stripe Brasil: **3,99% + R$ 0,39** no cartão nacional (PIX disponível), mas você é o responsável tributário.

| Ticket | Lemon Squeezy (MoR) | Stripe BR |
| --- | --- | --- |
| R$ 19,90/mês | R$ 3,75 (**19%**) | R$ 1,18 (5,9%) |
| R$ 179/ano | R$ 11,70 (**6,5%**) | R$ 7,53 (4,2%) |
| R$ 449/ano (Studio) | R$ 25,20 (5,6%) | R$ 18,31 (4,1%) |

**Consequência prática:** a taxa fixa de US$ 0,50 mata o ticket mensal baixo. **Venda anual por padrão** e deixe o mensal só para cartão/PIX nacional via Stripe. Internacional: só anual, via MoR.

### 3.4 Custo de engenharia (seu tempo, o custo mais caro)

| Frente | Esforço | Manutenção contínua |
| --- | --- | --- |
| Licenciamento + billing (webhooks, token assinado Ed25519 offline) | 1–2 semanas | baixa |
| IA gerenciada (proxy, chave, prompts, franquia, BYOK, rate limit) | 2–4 semanas | média (prompts e modelos mudam) |
| Backup versionado na nuvem (upload de snapshot + restore) | 3–5 semanas | baixa |
| Sync bidirecional (delta por quadro, conflitos, E2E, anexos) | 3–5 meses | alta (suporte, migração de schema) |
| Colaboração em tempo real (presença, permissões, comentários) | +4–8 meses | alta |

## 4. Comparáveis de mercado (referência para ancoragem)

| Produto | Modelo | Preço público |
| --- | --- | --- |
| **Obsidian** (o análogo mais próximo: app grátis + serviços) | Grátis; Sync opcional; Publish; licença comercial | Sync **US$ 4/mês** (anual) ou 5 (mensal); Publish US$ 8/10; Comercial US$ 50/usuário/ano; Catalyst US$ 25 único |
| Milanote | Grátis limitado (~100 itens) + assinatura | ~US$ 12,50/mês anual · ~US$ 15 mensal · Time ~US$ 20/usuário |
| Excalidraw+ | Assinatura por usuário | ~US$ 6–7/mês (anual) |
| Notion / Miro / FigJam / Whimsical | Assinatura por assento | ~US$ 8–16/usuário/mês |
| Heptabase / Scrintal | Assinatura individual | ~US$ 8–9/mês |

**Ancoragem que importa:** o Obsidian prova que existe mercado para *app local grátis + serviço de US$ 4–5/mês*. Ele também prova que o app grátis é o motor de distribuição — e que a receita vem de quem quer conveniência, não de paywall.

## 5. Estrutura recomendada

| Plano | Preço | Inclui | Papel |
| --- | --- | --- | --- |
| **Grátis** | R$ 0, para sempre | Todo o app local de hoje, sem limite artificial, 1 dispositivo | Distribuição, confiança, comunidade |
| **Founder** (só no beta, 200 unidades) | **R$ 149 único** (ou 3× R$ 55) | Pro por 12 meses + selo de fundador | Caixa inicial e validação de preço |
| **Pro** | **R$ 179/ano** ou R$ 19,90/mês (Stripe) · **US$ 39/ano** fora do Brasil | IA gerenciada com franquia (150 ações curtas + 20 longas + 15 imagens/mês), backup versionado na nuvem, sync em 3 dispositivos, templates novos, exportações premium | Receita recorrente principal |
| **Créditos de IA** (avulso) | R$ 19 por 500 ações ou 100 imagens | Estouro de franquia | Power users, sem subsidiar abuso |
| **Studio** | **R$ 449/ano por assento** (mín. 3) · US$ 99/ano | Quadros compartilhados, permissões, comentários, histórico de versões, suporte prioritário | ARPU alto, contratos com estúdio |

Regras de arquitetura comercial:

1. **BYOK é grátis.** Quem coloca a própria chave de API usa IA sem pagar. Você vende conveniência (chave gerenciada, franquia, sem setup), não o modelo. Isso elimina o custo variável do usuário avançado e o discurso de "paywall de IA".
2. **Nada de bloquear função local.** Importar Obsidian, exportar PDF, templates embutidos e backup local ficam livres — é o que constrói a marca e o que a licença MIT já permite.
3. **Nuvem é opcional e com E2E.** Estúdio com publisher e NDA não sobe GDD para servidor que você consegue ler. Criptografia ponta a ponta é requisito de venda, não luxo.
4. **Anual por padrão**, mensal só no Brasil via Stripe/PIX.
5. **Parcele a vitalícia/founder** — público brasileiro compra parcelado; a taxa fixa do cartão é a mesma.

## 6. Unit economics (por assinante, por ano)

| Plano | Receita | Taxa de pagamento | IA | Infra | Líquido | Margem |
| --- | --- | --- | --- | --- | --- | --- |
| Pro anual (uso típico) | R$ 179 | R$ 11,70 | R$ 36 | R$ 6 | **R$ 125** | **70%** |
| Pro anual (no teto da franquia) | R$ 179 | R$ 11,70 | R$ 116 | R$ 6 | **R$ 45** | 25% |
| Pro mensal (LS, 12 meses) | R$ 238,80 | R$ 45,00 | R$ 36 | R$ 6 | **R$ 152** | 64% |
| Pro mensal (Stripe, 12 meses) | R$ 238,80 | R$ 14,16 | R$ 36 | R$ 6 | **R$ 183** | 76% |
| Founder | R$ 149 | R$ 10,20 | R$ 36 | R$ 6 | **R$ 97** | 65% |
| Studio (assento/ano) | R$ 449 | R$ 18,31 | R$ 0–60 | R$ 24 | **R$ 350–400** | 80–89% |

O worst case do Pro anual (25%) mostra por que a franquia precisa existir: sem teto, um único usuário pesado come a margem de três.

## 7. Cenários de receita — 12 meses após o 1.0

Premissas: distribuição orgânica (GitHub, itch.io, Discord de Godot/Unity, Reddit, YouTube devlog, game jams), sem mídia paga, conversão de 1,5–3,5% sobre downloads.

| Cenário | Downloads | Conversão | Pagantes | Receita bruta ano 1 | Líquido/mês |
| --- | --- | --- | --- | --- | --- |
| Pessimista | 1.500 | 1,5% | ~22 | R$ 3,5 mil | ~R$ 250 |
| Base | 6.000 | 2,5% | ~150 | R$ 25–30 mil | ~R$ 1.700 |
| Otimista | 20.000 | 3,5% | ~700 | R$ 110–120 mil | ~R$ 8 mil |

No cenário otimista, **2 estúdios com 5 assentos cada** (R$ 4,5 mil/ano) equivalem a ~25 assinantes individuais. Studio é a alavanca de ARPU; Pro é a base.

**Breakeven do custo fixo:** com ~R$ 350/mês de custo fixo e R$ 125 líquido por Pro anual, são **~34 assinantes anuais**. Um único estúdio de 5 assentos quase cobre o ano inteiro.

**Realidade:** 20 mil downloads não acontecem só por publicar. O gargalo do projeto é **aquisição**, não preço. Monetizar antes de ter 5 mil downloads é otimizar a caixa registradora de uma loja sem rua.

## 8. Alternativas complementares (baixo esforço, receita pequena)

| Ideia | Esforço | Potencial |
| --- | --- | --- |
| Packs de templates (GDD de RPG, level design, pitch deck, game jam kit) vendidos à parte | dias | R$ 500–3.000/ano |
| Licença institucional para cursos/faculdades de game dev (pacote de 30–100 assentos) | semanas | R$ 3.000–15.000 por contrato |
| Serviço de importação/consultoria para estúdios (migrar Obsidian/Notion) | dias por cliente | R$ 500–2.000 por job |
| Patrocínio de asset stores/ferramentas no site e no app | semanas | baixo e instável |
| Doação/PWYW (Ko-fi) durante o beta | horas | R$ 100–500/mês |

## 9. Riscos e armadilhas

1. **Quebrar o "sem nuvem".** Se a nuvem chegar como requisito, a base local-first migra para o Obsidian. Mitigação: desde já comunicar "nuvem opcional, E2E, o app funciona 100% sem conta".
2. **Cobrar por função local.** Com licença MIT e comunidade local-first, isso gera fork e má fama. Não faça.
3. **IA como produto principal.** Commodity: ChatGPT/Claude/Copilot já estão na máquina do usuário. IA é diferencial de conversão, não a proposta de valor.
4. **Abuso de IA.** Sem franquia, um usuário pode custar mais do que paga. Rate limit por conta + créditos.
5. **LGPD e NDA.** Guardar GDD de cliente exige E2E, política de privacidade, retenção e exclusão de dados. Custa tempo jurídico.
6. **Suporte.** Assinantes escrevem. Sem SLA e sem base de conhecimento, o suporte come o fim de semana.
7. **Pirataria.** Licença offline sempre pode ser compartilhada. Aceite: no volume dessa comunidade, DRM custa mais do que recupera.
8. **Sync é dívida técnica permanente.** Migração de schema, anexos grandes (vídeos), conflitos. Não entre sem plano de versionamento de dados.

## 10. Recomendação

**Não escolha entre as duas: venda as duas coisas juntas, nesta ordem.**

1. **Agora, ainda no beta:** rode uma pesquisa de demanda (10–20 game devs) e publique o **Founder** a R$ 149 com Pro de 12 meses. Custo de engenharia: ~2 semanas. Serve para validar preço e gerar caixa para a assinatura de código e o domínio.
2. **No 1.0:** lance o **Pro** com **IA gerenciada + backup versionado na nuvem** no mesmo plano. A IA é o "wow" que converte; o backup é o que retém. Um plano só, R$ 179/ano.
3. **Depois de 500+ usuários ativos:** abra o **Studio** com colaboração. É o único produto que paga salário — estúdio compra por assento e não questiona R$ 449/ano.
4. **Sempre:** BYOK grátis, app local completo grátis, nuvem opcional com E2E.

**Se tiver que apostar em uma só:** a nuvem. É o que o Obsidian faz há anos, o que tem dor real, custo marginal de centavos e churn baixo. A IA é o argumento de venda do primeiro mês; a nuvem é o motivo de continuar pagando no décimo segundo.

**Se precisar de caixa rápido (próximos 60 dias):** Founder + IA gerenciada, sem sync. Só não trate isso como a estratégia — é ponte.

## 11. O que medir antes de decidir preço

- Downloads por plataforma e origem (GitHub, itch, site).
- Retenção D7/D30 — hoje impossível sem telemetria **opt-in** e mínima.
- Quantos usuários abrem o app em 2+ dispositivos (demanda real de sync).
- Quantos importam cofre Obsidian (proxy de migração de ferramenta → intenção de pagar).
- Tamanho médio de anexos por workspace (define o custo de storage).
- Quantos quadros/workspaces por usuário (define limite do plano grátis, se houver).

Sem esses números, qualquer preço é chute. Com eles, o preço vira cálculo.

## 12. O que não fazer

- Paywall no export, no import do Obsidian ou em templates que já existem.
- Assinatura só de IA, sem serviço por trás.
- Cobrar mensal abaixo de R$ 19,90 via MoR.
- Lançar sync sem E2E e sem política de privacidade.
- Gastar em anúncios antes de ter retenção medida.

## 13. Licenciamento depois do beta (saída do MIT)

**Fato que define tudo:** MIT não é revogável para o que já foi publicado. Todo commit já distribuído continua utilizável, modificável e revendível sob MIT para sempre. Trocar a licença na 1.0 muda o futuro, não o passado — e um fork do último commit MIT vai existir de qualquer jeito. A proteção real vem de marca, serviço e velocidade, não do arquivo `LICENSE`.

### Recomendação: FSL-1.1-MIT (Functional Source License)

- **Source-available, não OSI:** o código continua visível, estudável e colaborativo, mas ninguém pode oferecer o EliasNote (ou um substituto) como produto ou serviço concorrente.
- **Converte para MIT 2 anos após cada versão:** quem precisa de liberdade total espera; o projeto não vira um beco sem saída.
- **Uso interno comercial é permitido** — estúdio usando o app no trabalho não é "uso concorrente". Não mata o segmento Studio.
- **Padrão do Sentry**, dentro da iniciativa Fair Source; texto curto e auditável.

### Alternativas e por que não são a primeira escolha

| Licença | O que faz | Por que não |
| --- | --- | --- |
| **Proprietária (All Rights Reserved)** | Fecha tudo, exige EULA | Máxima proteção, mas perde a comunidade e o argumento de confiança; só vale se o repositório também fechar |
| **BUSL-1.1** | Restrição configurável + data de conversão (4 anos) | Cada adoção é um contrato sob medida; jurídico de estúdio prefere licença padrão |
| **Elastic License 2.0** | Proíbe serviço gerenciado e remoção de license key | Nunca vira open source e não impede revenda do binário; só ganha se você embutir chaves no executável |
| **PolyForm Noncommercial** | Proíbe qualquer uso comercial | Inviabiliza o Studio: o game dev usa no trabalho |
| **AGPL-3.0** | Copyleft forte para rede | Não impede vender o binário, e derruba a adoção por estúdios (política interna rejeita AGPL) |
| **GPL-3.0** | Copyleft para distribuição | Mesma adoção ruim e nenhuma proteção contra concorrente que só distribui |
| **Open core (núcleo MIT + módulo privado)** | Mantém MIT no núcleo | Exige separar código agora; e "só parte é aberta" desagrada os dois lados |

**Consequência que precisa entrar no design:** com o código público, qualquer recurso pago que viva **dentro do binário** pode ser recompilado sem o gate. Por isso a receita tem de ficar no serviço (nuvem, IA gerenciada) ou em um módulo privado — o que já é a conclusão da seção 5.

### Checklist da troca

1. Fazer na **1.0**, em commit isolado, com nota no CHANGELOG: "versões 0.x permanecem MIT".
2. Manter `LICENSE` (novo) e `LICENSE-MIT` (antigo) lado a lado.
3. Preencher `license` em `package.json` e em `src-tauri/Cargo.toml`.
4. Atualizar `README.md:129-131` (§Licenças e créditos) e os quatro locales da landing — hoje o site vende "open source under MIT" em `license`, `copyright`, `footnote`, `proof`, `free` e na seção Sobre.
5. Trocar o discurso de "open source" por **"local-first, sem conta, seus dados são seus"** (Obsidian é fechado e vende exatamente isso). "Fair Source" onde couber.
6. CLA ou DCO antes do primeiro PR externo. Hoje não há colaborador externo (histórico só de Henrique Bonatto), então a relicença é limpa.
7. Auditoria de dependências: MIT/BSD/Apache-2.0 são compatíveis com distribuição proprietária; Apache exige preservar o NOTICE. Excalidraw e CodeMirror são MIT.
8. Marca: proteger "EliasNote" e o logo à parte — licença de código não concede marca.
9. Distribuição: Flathub/AUR podem recusar; GitHub Releases, site e winget seguem normais.
10. Separar **EULA/ToS** para o app pago e para os serviços (conta, nuvem, IA). A licença de código não cobre isso.
