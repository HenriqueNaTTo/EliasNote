# Estudo de monetização

> **Documento interno de estratégia.** Nada descrito aqui está implementado no aplicativo. Números são cenários e referências de mercado, não previsões financeiras.
>
> **Base:** EliasNote 0.9.3 (beta), 28/11/2026 · câmbio de referência US$ 1 = R$ 5,50.

## Resumo executivo

| Pergunta | Resposta curta |
| --- | --- |
| O que vender? | Serviço opcional (nuvem/IA) e conveniência, não funções locais. |
| Qual plano primeiro? | **Pro** anual com IA gerenciada + backup versionado; **Founder** antes do 1.0 para validar preço. |
| Qual o maior risco? | Quebrar a promessa “sem nuvem” ou cobrar por algo que o MIT permite copiar. |
| Qual o gargalo? | Aquisição e retenção, não preço. |
| Qual a recomendação? | App local completo grátis + nuvem opcional com E2E + IA com franquia/BYOK. |

## 1. Ponto de partida

| Fato do produto | Consequência comercial |
| --- | --- |
| Desktop **local-first** (Tauri 2 + React + SQLite), sem conta, servidor ou sync | A nuvem só pode ser vendida como **opcional** |
| Público: game devs solo/indie e estúdios pequenos, com templates de GDD, level design, sistemas e sprint | Nicho pequeno, mas com disposição a pagar acima da média de “app de notas” |
| Licença **MIT** e repositório público | Cobrar por função local é frágil; o valor está em serviço, conteúdo e colaboração |
| Backups locais e export JSON já existem | O primeiro produto de nuvem pode ser **backup versionado**, não sync bidirecional |
| Autosave por quadro, sem CRDT | Colaboração em tempo real é caro; sync entre dispositivos é viável com resolução por elemento |
| Sem telemetria | Não há dados de conversão/uso; projeções são cenários |
| 1 desenvolvedor, várias releases em poucos dias | Velocidade é o ativo; custo fixo baixo permite ticket baixo |

## 2. Duas hipóteses em disputa

| Critério | Assinatura só de IA | Nuvem (sync/backup) |
| --- | --- | --- |
| Esforço para lançar | 2–4 semanas | 3–6 meses |
| Custo variável por usuário | R$ 3–20/mês (texto barato, imagem cara) | R$ 0,20–1,00/mês |
| Valor percebido | “Já tenho ChatGPT/Copilot” | “Não quero perder meses de GDD” |
| Retenção | Churn alto quando o hype passa | Churn baixo: os dados ficam |
| Conflito com o posicionamento | Médio (manda conteúdo para fora) | Alto (“sem nuvem” é argumento de venda) |
| Barreira competitiva | Quase nula | Média (ops, confiança, E2E, NDA) |
| Ticket sustentável | Baixo | Médio |

**Leitura:** IA tem margem alta e entrada barata, mas é commodity e sozinha não sustenta assinatura. Nuvem tem custo marginal baixo e dor real, mas exige engenharia e reposicionamento. A combinação é mais forte que qualquer uma isolada.

## 3. Custos

### 3.1 Fixos mensais (referência)

| Item | Custo estimado | Quando entra |
| --- | --- | --- |
| Domínio | ~R$ 5/mês (R$ 60/ano) | já |
| Site (Vercel Hobby) | R$ 0 | já |
| GitHub (repo público, releases, Actions) | R$ 0 | já |
| Assinatura Windows (Azure Artifact Signing) | ~US$ 10/mês ≈ R$ 55 | antes do 1.0 |
| Apple Developer (notarização) | US$ 99/ano ≈ R$ 45/mês | quando macOS importar |
| Supabase Pro (auth + Postgres) | US$ 25/mês ≈ R$ 138 | ao lançar nuvem |
| Storage de anexos (Cloudflare R2) | ~R$ 0,08/GB/mês | ao lançar nuvem |
| E-mail transacional (Resend) | R$ 0–110/mês | nuvem/billing |
| Contador | R$ 150–350/mês | ao faturar |
| MEI/Simples | ~R$ 80/mês (MEI) | ao faturar — confirmar limites |

- **Base sem monetização:** R$ 60–110/mês.
- **Com nuvem + IA gerenciada:** R$ 250–450/mês fixos + variável.

### 3.2 Custo variável de IA

Preços públicos de API variam; a ordem de grandeza é:

| Ação típica | Tokens (entrada + saída) | Custo por ação |
| --- | --- | --- |
| Resumir nota/brainstorm curto (modelo barato) | 10k + 1,5k | **R$ 0,005** |
| Revisar/expandir seção de GDD (modelo médio) | 10k + 1,5k | **R$ 0,19** |
| Gerar GDD completo de um sistema | 20k + 8k | **R$ 0,66** |
| Gerar imagem de moodboard | ~2k saída | **R$ 0,35–0,65** |

Consumo mensal estimado de um usuário Pro ativo:

| Perfil | Consumo | Custo de IA |
| --- | --- | --- |
| Casual | 50 curtas + 8 médias + 2 longas | **~R$ 3/mês** |
| Pesado | 300 curtas + 40 médias + 20 longas + 30 imagens | **~R$ 25–35/mês** |
| Abusivo (sem limite) | — | R$ 100+/mês |

**Conclusão:** IA não inviabiliza o produto, mas exige **franquia**. Imagem é o item que estoura; texto é centavos.

### 3.3 Taxas de pagamento

| Provedor | Taxa | Imposto internacional |
| --- | --- | --- |
| Lemon Squeezy/Paddle (merchant of record) | 5% + US$ 0,50 por transação | Resolvido pelo provedor |
| Stripe Brasil | 3,99% + R$ 0,39 no cartão nacional (PIX disponível) | Responsabilidade do vendedor |

| Ticket | Lemon Squeezy | Stripe BR |
| --- | --- | --- |
| R$ 19,90/mês | R$ 3,75 (**19%**) | R$ 1,18 (5,9%) |
| R$ 179/ano | R$ 11,70 (**6,5%**) | R$ 7,53 (4,2%) |
| R$ 449/ano (Studio) | R$ 25,20 (5,6%) | R$ 18,31 (4,1%) |

**Consequência:** a taxa fixa de US$ 0,50 mata o ticket mensal baixo. **Venda anual por padrão**; mensal só no Brasil via Stripe/PIX. Internacional: anual via MoR.

### 3.4 Custo de engenharia

| Frente | Esforço | Manutenção |
| --- | --- | --- |
| Licenciamento + billing (webhooks, token offline) | 1–2 semanas | baixa |
| IA gerenciada (proxy, prompts, franquia, BYOK, rate limit) | 2–4 semanas | média |
| Backup versionado na nuvem | 3–5 semanas | baixa |
| Sync bidirecional (delta, conflitos, E2E, anexos) | 3–5 meses | alta |
| Colaboração em tempo real | +4–8 meses | alta |

## 4. Comparáveis

| Produto | Modelo | Preço público de referência |
| --- | --- | --- |
| **Obsidian** | App grátis + serviços | Sync US$ 4/mês anual; Publish US$ 8/10; Comercial US$ 50/usuário/ano |
| Milanote | Grátis limitado + assinatura | ~US$ 12,50/mês anual · ~US$ 15 mensal · Time ~US$ 20/usuário |
| Excalidraw+ | Assinatura por usuário | ~US$ 6–7/mês anual |
| Notion / Miro / FigJam / Whimsical | Assinatura por assento | ~US$ 8–16/usuário/mês |
| Heptabase / Scrintal | Assinatura individual | ~US$ 8–9/mês |

**Ancoragem:** o Obsidian prova que existe mercado para app local grátis + serviço de US$ 4–5/mês. O app grátis é o motor de distribuição; a receita vem de conveniência, não de paywall.

## 5. Estrutura recomendada

| Plano | Preço | Inclui | Papel |
| --- | --- | --- | --- |
| **Grátis** | R$ 0, para sempre | Todo o app local, sem limite artificial, 1 dispositivo | Distribuição, confiança, comunidade |
| **Founder** (beta, 200 unidades) | **R$ 149 único** (ou 3× R$ 55) | Pro por 12 meses + selo de fundador | Caixa inicial e validação de preço |
| **Pro** | **R$ 179/ano** ou R$ 19,90/mês (Stripe) · **US$ 39/ano** fora do Brasil | IA gerenciada com franquia, backup versionado, sync em 3 dispositivos, templates novos, exportações premium | Receita recorrente principal |
| **Créditos de IA** | R$ 19 por 500 ações ou 100 imagens | Estouro de franquia | Power users, sem subsidiar abuso |
| **Studio** | **R$ 449/ano por assento** (mín. 3) · US$ 99/ano | Quadros compartilhados, permissões, comentários, histórico, suporte prioritário | ARPU alto, contratos com estúdio |

### Regras de arquitetura comercial

1. **BYOK é grátis.** Quem usa a própria chave não paga IA; vende-se conveniência, não o modelo.
2. **Nada de bloquear função local.** Importar Obsidian, exportar PDF, templates e backup local continuam livres.
3. **Nuvem opcional e com E2E.** Estúdio com NDA exige criptografia ponta a ponta.
4. **Anual por padrão**, mensal só no Brasil via Stripe/PIX.
5. **Parcele a vitalícia/founder** — o público brasileiro compra parcelado.

## 6. Unit economics (por assinante, por ano)

| Plano | Receita | Taxa | IA | Infra | Líquido | Margem |
| --- | --- | --- | --- | --- | --- | --- |
| Pro anual (uso típico) | R$ 179 | R$ 11,70 | R$ 36 | R$ 6 | **R$ 125** | **70%** |
| Pro anual (teto da franquia) | R$ 179 | R$ 11,70 | R$ 116 | R$ 6 | **R$ 45** | 25% |
| Pro mensal (LS, 12 meses) | R$ 238,80 | R$ 45,00 | R$ 36 | R$ 6 | **R$ 152** | 64% |
| Pro mensal (Stripe, 12 meses) | R$ 238,80 | R$ 14,16 | R$ 36 | R$ 6 | **R$ 183** | 76% |
| Founder | R$ 149 | R$ 10,20 | R$ 36 | R$ 6 | **R$ 97** | 65% |
| Studio (assento/ano) | R$ 449 | R$ 18,31 | R$ 0–60 | R$ 24 | **R$ 350–400** | 80–89% |

O pior caso do Pro anual (25%) mostra por que a franquia é necessária: sem teto, um usuário pesado consome a margem de três.

## 7. Cenários de receita (12 meses após o 1.0)

Premissas: distribuição orgânica (GitHub, itch.io, Discord de Godot/Unity, Reddit, YouTube devlog, game jams), sem mídia paga, conversão de 1,5–3,5% sobre downloads.

| Cenário | Downloads | Conversão | Pagantes | Receita bruta ano 1 | Líquido/mês |
| --- | --- | --- | --- | --- | --- |
| Pessimista | 1.500 | 1,5% | ~22 | R$ 3,5 mil | ~R$ 250 |
| Base | 6.000 | 2,5% | ~150 | R$ 25–30 mil | ~R$ 1.700 |
| Otimista | 20.000 | 3,5% | ~700 | R$ 110–120 mil | ~R$ 8 mil |

No cenário otimista, **2 estúdios com 5 assentos** (R$ 4,5 mil/ano) equivalem a ~25 assinantes individuais. Studio é a alavanca de ARPU; Pro é a base.

**Breakeven:** com ~R$ 350/mês de custo fixo e R$ 125 líquido por Pro anual, são **~34 assinantes anuais**. Um estúdio de 5 assentos quase cobre o ano.

**Realidade:** 20 mil downloads não acontecem só por publicar. O gargalo é **aquisição**, não preço.

## 8. Alternativas complementares

| Ideia | Esforço | Potencial |
| --- | --- | --- |
| Packs de templates (GDD de RPG, level design, pitch deck, game jam kit) | dias | R$ 500–3.000/ano |
| Licença institucional para cursos/faculdades (30–100 assentos) | semanas | R$ 3.000–15.000/contrato |
| Consultoria de migração (Obsidian/Notion) | dias por cliente | R$ 500–2.000/job |
| Patrocínio de asset stores/ferramentas | semanas | baixo e instável |
| Doação/PWYW (Ko-fi) no beta | horas | R$ 100–500/mês |

## 9. Riscos e mitigação

1. **Quebrar o “sem nuvem”.** Se a nuvem virar requisito, a base local-first migra para o Obsidian. Mitigação: comunicar “nuvem opcional, E2E, o app funciona 100% sem conta”.
2. **Cobrar por função local.** Com MIT e comunidade local-first, gera fork e má fama. Não faça.
3. **IA como produto principal.** É commodity; use como diferencial de conversão.
4. **Abuso de IA.** Rate limit + franquia + créditos.
5. **LGPD/NDA.** Guardar GDD de cliente exige E2E, política de privacidade, retenção e exclusão.
6. **Suporte.** Assinantes escrevem; sem SLA e base de conhecimento, o suporte consome o fim de semana.
7. **Pirataria.** Licença offline sempre pode ser compartilhada; DRM custa mais do que recupera nesse volume.
8. **Sync é dívida permanente.** Migração de schema, anexos grandes e conflitos exigem plano de versionamento.

## 10. Recomendação

**Não escolha entre IA e nuvem: venda as duas juntas, nesta ordem.**

1. **Agora, no beta:** pesquisa de demanda com 10–20 game devs e **Founder** a R$ 149 com Pro de 12 meses. Engenharia: ~2 semanas.
2. **No 1.0:** **Pro** com IA gerenciada + backup versionado no mesmo plano. A IA converte; o backup retém. Um plano, R$ 179/ano.
3. **Depois de 500+ usuários ativos:** **Studio** com colaboração. É o produto que paga salário.
4. **Sempre:** BYOK grátis, app local completo grátis, nuvem opcional com E2E.

**Se tiver que apostar em uma só:** a nuvem. É o que o Obsidian faz há anos, tem dor real, custo marginal baixo e churn baixo. A IA é o argumento do primeiro mês; a nuvem é o motivo de continuar pagando no décimo segundo.

**Se precisar de caixa rápido (60 dias):** Founder + IA gerenciada, sem sync. Não trate isso como estratégia — é ponte.

## 11. Métricas antes de decidir preço

- Downloads por plataforma e origem (GitHub, itch, site).
- Retenção D7/D30 — exige telemetria **opt-in** e mínima.
- Quantos usuários abrem o app em 2+ dispositivos (demanda de sync).
- Quantos importam cofre Obsidian (proxy de migração).
- Tamanho médio de anexos por workspace (custo de storage).
- Quadros/workspaces por usuário (limite do plano grátis, se houver).

Sem esses números, qualquer preço é chute. Com eles, o preço vira cálculo.

## 12. O que não fazer

- Paywall no export, no import do Obsidian ou em templates que já existem.
- Assinatura só de IA, sem serviço por trás.
- Cobrar mensal abaixo de R$ 19,90 via MoR.
- Lançar sync sem E2E e sem política de privacidade.
- Gastar em anúncios antes de medir retenção.

## 13. Licenciamento depois do beta

**Fato que define tudo:** MIT não é revogável para o que já foi publicado. Todo commit distribuído continua utilizável sob MIT. Trocar a licença na 1.0 muda o futuro, não o passado; um fork do último commit MIT vai existir. A proteção real vem de marca, serviço e velocidade.

### Recomendação: FSL-1.1-MIT (Functional Source License)

- **Source-available, não OSI:** código visível e colaborativo, mas ninguém pode oferecer o EliasNote (ou substituto) como produto/serviço concorrente.
- **Converte para MIT 2 anos após cada versão.**
- **Uso interno comercial é permitido** — estúdio usando o app no trabalho não é concorrência.
- **Padrão do Sentry**, dentro da Fair Source.

### Alternativas

| Licença | O que faz | Por que não é a primeira escolha |
| --- | --- | --- |
| Proprietária | Fecha tudo, exige EULA | Perde comunidade e confiança; só vale se o repositório fechar |
| BUSL-1.1 | Restrição configurável + data de conversão | Cada adoção é um contrato sob medida |
| Elastic License 2.0 | Proíbe serviço gerenciado | Nunca vira open source; não impede revenda do binário |
| PolyForm Noncommercial | Proíbe uso comercial | Inviabiliza o Studio (game dev usa no trabalho) |
| AGPL-3.0 | Copyleft forte para rede | Não impede vender binário; adoção ruim em estúdios |
| GPL-3.0 | Copyleft para distribuição | Mesma adoção ruim; pouca proteção contra concorrente |
| Open core | Núcleo MIT + módulo privado | Exige separar código; desagrada os dois lados |

**Consequência para o design:** com código público, qualquer recurso pago dentro do binário pode ser recompilado sem o gate. A receita deve ficar no serviço (nuvem, IA) ou em módulo privado.

### Checklist da troca

1. Fazer na **1.0**, em commit isolado, com nota no CHANGELOG: “versões 0.x permanecem MIT”.
2. Manter `LICENSE` (novo) e `LICENSE-MIT` (antigo) lado a lado.
3. Preencher `license` em `package.json` e `src-tauri/Cargo.toml`.
4. Atualizar `README.md` e os quatro locales da landing.
5. Trocar “open source” por **“local-first, sem conta, seus dados são seus”** (Fair Source onde couber).
6. CLA ou DCO antes do primeiro PR externo.
7. Auditar dependências: MIT/BSD/Apache-2.0 são compatíveis com distribuição proprietária; Apache exige preservar o NOTICE.
8. Proteger a marca “EliasNote” e o logo separadamente.
9. Distribuição: Flathub/AUR podem recusar; GitHub Releases, site e winget seguem normais.
10. Separar EULA/ToS do app pago e dos serviços.

## 14. Decisão em uma página

| Etapa | O que fazer | Critério de sucesso |
| --- | --- | --- |
| Beta | Founder + pesquisa de demanda | 20+ entrevistas, 50 founders |
| 1.0 | Pro anual com IA + backup | Retenção D30 e margem > 60% |
| 500+ ativos | Studio com colaboração | 3 contratos de estúdio |
| 2 anos | Reavaliar licença e preço | Receita previsível e suporte sustentável |

> **Regra de ouro:** o app grátis precisa ser bom o suficiente para ser recomendado sem a assinatura. A assinatura compra conveniência, não permissão para usar o que já é seu.
