### ARQUITETURA DO PROJETO, SINCRONIZAÇÃO, USUÁRIOS E BACKUP

Este documento descreve a estrutura atual do projeto ("caderneta online"), como os dados são manipulados no cliente, como a fila de sincronização funciona, e traz recomendações práticas para implantar: autenticação/usuários, sincronização em nuvem e backup. O objetivo é orientar a decisão de quais plataformas usar para ter tudo em um único lugar (quando possível) e quais mudanças seriam necessárias no código.

---

## Visão Geral Atual do Projeto

- **Stack**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix UI.
- **Hospedagem**: `vercel.json` indica deploy na Vercel (região `gru1`).
- **Persistência local**: Os dados vivem no navegador, via `localStorage`. Não há banco de dados remoto configurado.
- **Autenticação simulada (PIN)**: Controlada em `localStorage` com chaves como `padaria-moderna-auth`. Não há provedores externos (ex.: OAuth, email/senha, etc.).
- **Sincronização simulada**: Há uma fila local (em `localStorage`) e um serviço de sync que simula chamadas a uma API e executa um “backup em nuvem” também no `localStorage`.

### Principais módulos

- `types/index.ts`
  - Modelos principais:
    - `Client { id, name, phone?, address?, balance, createdAt, lastPurchase, status }`
    - `Transaction { id, clientId, clientName, type(purchase|payment), amount, description?, createdAt, createdBy }`
    - `DailyStats` agregado por dia.

- `lib/data-service.ts`
  - Fonte de verdade atual (lado cliente). Guarda e lê `Client[]` e `Transaction[]` do `localStorage`.
  - Gera IDs client-side, atualiza saldo do cliente, produz estatísticas e exportações.
  - Interage com a fila de sincronização chamando `syncService.addToSyncQueue(...)` para cada criação/atualização.

- `lib/sync-service.ts`
  - Mantém status de sync (`isOnline`, `lastSync`, `pendingItems`, etc.).
  - Fila de sync em `localStorage` (`crédito_sync_queue`).
  - Agenda sincronização periódica a cada 5min quando online; detecta `online/offline` via `navigator.onLine`.
  - `syncItem(...)` simula chamadas de API; não há backend real. Falhas são simuladas (10%).
  - “Backup em nuvem” armazena um snapshot (`clients`, `transactions`, `timestamp`, `version`) no `localStorage` com a chave `crédito_cloud_backup`.
  - Permite restaurar a partir desse snapshot local.

- `contexts/app-context.tsx`
  - Gerencia estado global (autenticação por PIN, navegação entre telas, dados carregados do `dataService`).
  - Persistência de sessão em `localStorage` com expiração de 24h.

- UI principal
  - `app/page.tsx` roteia entre `PinLogin`, `TabletInterface` (caixa) e `AdminDashboard` (admin).
  - `components/sync-status-indicator.tsx` exibe status de sincronização, permite sincronizar/backup/restaurar manualmente.

---

## Limitações da Arquitetura Atual

- Sem banco remoto: dados apenas no navegador (perfis diferentes de navegador/dispositivo não compartilham dados).
- Sem autenticação real: qualquer um com o PIN e acesso ao dispositivo tem acesso; não há multiusuário, redefinição de senha, etc.
- “Backup” local: não resiliente a perda de dispositivo/cache.
- Fila de sync não persiste no servidor; itens nunca chegam a um backend.

---

## Objetivos de Evolução

1. **Banco de dados de usuários e dados do app** (multiusuário, por estabelecimento): clientes, transações, usuários (admin/caixa), possivelmente lojas/unidades.
2. **Sincronização**: envio confiável dos eventos da fila para uma API com confirmação/reatemptativas, resolução de conflitos e suporte offline-first.
3. **Backup em nuvem**: snapshots/versionamento em storage gerenciado; restauração self-service.
4. **Hospedagem/DevOps**: manter ou migrar da Vercel conforme a plataforma escolhida para banco/sync/backup.

---

## Opções de Plataforma (combinando tudo ou separando)

### Opção A — Uma única plataforma gerenciada (recomendação principal)

- **Supabase** (Postgres gerenciado + Auth + Storage + Edge Functions):
  - Autenticação pronta (email/senha, magic link, OAuth) e regras por Role; controle de acesso por RLS (Row Level Security) no Postgres.
  - Banco relacional com `clients`, `transactions`, `users`, `stores` (se necessário multiunidade), `sync_events` (opcional para auditoria).
  - Storage para backups em JSON (snapshots) e exportações (CSV/PDF) por usuário/loja.
  - Edge Functions (ou cron da própria Vercel) para tarefas de rotina (backup agendado, limpeza, relatórios).
  - Realtime opcional se desejar propagação live.
  - Hospedagem do frontend pode continuar na Vercel (sem conflito) usando chaves do Supabase via variáveis de ambiente.

Quando usar apenas uma plataforma: com Supabase você cobre autenticação, banco e storage em um só lugar. É a opção com melhor equilíbrio entre simplicidade, custo e controle.

### Opção B — Firebase (tudo no mesmo ecossistema, NoSQL)

- **Firebase Authentication + Firestore + Cloud Storage + Cloud Functions**:
  - Vantagens: ecossistema unificado, SDK muito bom para offline-first (Firestore cache), escalabilidade horizontal.
  - Desvantagens: modelo NoSQL exige desenhar coleções/documentos; consultas analíticas ficam mais complexas; custos podem escalar com leituras.
  - Frontend segue na Vercel sem problemas.

### Opção C — Separar componentes

- Banco: PlanetScale (MySQL) ou Neon (Postgres) + ORM (Prisma/Drizzle)
- Auth: Auth.js (Vercel), Clerk, Stytch
- Storage/Backup: AWS S3/R2/GCS
- Funções/CRON: Vercel Functions/CRON

Benefício: liberdade de escolha e otimização fina. Custo: mais integrações, mais manutenção.

---

## Recomendações de Implementação com Supabase (passo a passo)

### 1) Modelagem de Dados

Tabelas mínimas sugeridas:

- `users` (gerido pelo Auth do Supabase; tabela shadow `auth.users`).
- `profiles` (1-para-1 com `auth.users`): `id`, `role` (admin|cashier), `store_id`.
- `stores` (opcional se houver multiunidade): `id`, `name`.
- `clients`: `id`, `store_id`, `name`, `phone`, `address`, `status`, `created_at`, `last_purchase`, `balance` (ou calcular via view/materialized view).
- `transactions`: `id`, `store_id`, `client_id`, `client_name`, `type` (purchase|payment), `amount`, `description`, `created_at`, `created_by` (user id).
- `backups`: metadados de snapshot (opcional; o binário/JSON vai para o Storage).

Políticas RLS por `store_id` e por `user_id` (via `profiles`) garantindo que cada usuário só vê/escreve sua loja.

### 2) Autenticação e Controle de Acesso

- Implementar login real (email/senha ou OTP) usando o Auth do Supabase.
- Migrar a lógica de PIN para uma camada de autorização adicional (p.ex., PIN local para fluxo rápido no caixa, mas com sessão real por usuário/loja vinda do Supabase).
- Guardar `role` em `profiles` e aplicar regras na UI e no backend.

### 3) Sincronização

- Substituir `sync-service.ts` por um serviço que:
  - Continue capturando eventos localmente quando offline (fila em `IndexedDB` é preferível ao `localStorage` para volume e confiabilidade).
  - Ao ficar online, faça batch HTTP para uma API (Supabase REST ou RPC/Edge Function) com confirmação por item.
  - Regras de retry exponencial e idempotência (enviar `client_generated_id`/`event_id`).
  - Resolver conflitos: estratégia simples “última escrita vence” por `updated_at`, ou melhor, detectar divergências e priorizar servidor.

- Opções de rota:
  - Usar o cliente do Supabase diretamente no frontend: inserir/atualizar tabelas quando online; se offline, enfileirar operações e reexecutar ao reconectar.
  - Para lógica de negócios mais robusta, criar uma Edge Function que receba um lote de eventos da fila e faça upsert transacional.

### 4) Backup em Nuvem

- Gerar snapshots JSON (clientes + transações + metadados) e gravar no Supabase Storage em um bucket privado por `store_id`.
- Padrão de chave: `backups/{store_id}/{yyyy-mm-dd}/{timestamp}.json`.
- Criar uma função/cron (Vercel Cron ou Supabase Scheduled Functions) para backup diário automatizado.
- Fornecer UI para listar e restaurar snapshots (download e reimportação). Restaurar deve limpar os dados locais e refazer o seed a partir do servidor.

### 5) Migração do Código

- `lib/data-service.ts`:
  - Introduzir uma camada de repositório: `LocalRepository` (IndexedDB) e `RemoteRepository` (Supabase). Um `SyncOrchestrator` decide quando ler/escrever em qual fonte.
  - Leituras: preferir cache local + revalidação com servidor (stale-while-revalidate). Escritas: gravar local e enfileirar sync.

- `lib/sync-service.ts`:
  - Reescrever para: fila em IndexedDB, batch para API, confirmação e remoção; logs de erro persistentes; idempotência.
  - Trocar “backup localStorage” por upload no Storage do Supabase.

- `contexts/app-context.tsx`:
  - Recolher autenticação real do Supabase; remover PIN como único gate (pode manter como atalho após sessão válida).
  - Carregar dados iniciais do repositório orquestrado.

### 6) Infra e Deploy

- Manter frontend na Vercel.
- Conectar variáveis de ambiente (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- Opcional: mover para Supabase Functions o processamento de lote; agendar CRON para backups.

---

## Alternativa com Firebase (resumo de implementação)

- Modelo em coleções: `stores/{storeId}/clients`, `stores/{storeId}/transactions`, `profiles/{userId}`.
- Offline-first nativo no Firestore (cache e replays). A fila pode ser abstraída pelo próprio SDK.
- Auth do Firebase e Storage para backups.
- Cloud Functions para validações e batch writes.
- Trade-offs: modelagem NoSQL, agregações analíticas demandam Cloud Functions/BigQuery.

---

## O que a IA precisa saber para recomendar a melhor plataforma

- Volume esperado de dados e picos (quantidade de clientes, transações/dia).
- Requisitos de consistência: pode ser eventual? precisa de transações relacionais?
- Requisitos de relatórios/analytics (SQL complexo, agregações, BI).
- Orçamento mensal alvo e preferências de vendor lock-in.
- Necessidade de tempo real (ex.: várias caixas simultâneas) e latência.
- Política de conformidade/privacidade (LGPD, storage em região BR).
- Fluxos offline essenciais (caixa opera sem internet por horas?).

---

## Respostas objetivas às suas perguntas

- **Dá para fazer tudo em um único lugar?** Sim. Supabase cobre Auth, Postgres e Storage em um só provedor, mantendo o frontend na Vercel. Firebase também cobre tudo em um ecossistema único (NoSQL).
- **Vou precisar de mais de uma plataforma?** Não necessariamente. Um provedor “tudo em um” simplifica. Separar pode ser útil se você já tem preferências específicas (ex.: Auth de terceiros ou S3 por custo).
- **Recomendação prática**: Comece com Supabase. Facilita SQL/relatórios, RLS para multi-loja e backups via Storage. Escala suficiente e curva de aprendizado tranquila.

---

## Plano de Ação Sugerido (curto a médio prazo)

1. Criar projeto no Supabase e definir esquema SQL e RLS.
2. Adicionar SDK do Supabase no frontend (env vars). Criar `RemoteRepository` e `SyncOrchestrator`.
3. Migrar autenticação: tela de login real; mapear `role` em `profiles`.
4. Trocar `localStorage` por IndexedDB para fila/cache offline.
5. Implementar sync batch com idempotência e retries (Edge Function opcional).
6. Implementar backup automático diário no Storage e UI de restauração.
7. Medir métricas e custos; considerar refinamentos (ex.: views/materialized views para relatórios).

---

## Notas de Compatibilidade com o Código Atual

- As interfaces de `types/index.ts` já são adequadas para tabelas SQL.
- Os componentes de UI (ex.: `SyncStatusIndicator`) podem ser mantidos, trocando apenas as chamadas para o novo serviço de sync e backup.
- O cálculo de métricas hoje é local; com banco remoto, considere mover agregações para o servidor (views ou queries com filtros por período) para evitar transferir grandes volumes.

---

## Checklist Técnico (para a implementação)

- Variáveis de ambiente na Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Buckets de Storage com regras por `store_id`.
- Políticas RLS cobrindo `select/insert/update/delete` por usuário/loja.
- Página de administração para exportar CSV/JSON e acionar restauração.
- Logs e telemetria mínimos no cliente (falhas de sync, tempo médio de sync, tamanho da fila).

