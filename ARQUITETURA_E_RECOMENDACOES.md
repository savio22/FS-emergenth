# Guia de Arquitetura, Sincronização, Banco de Usuários e Backup em Nuvem

Este documento descreve em detalhes como o projeto está estruturado hoje (caderneta/fiado), suas limitações, e apresenta recomendações técnicas para implementar: sincronização online, banco de dados de usuários, e sistema de backup em nuvem. Também inclui um plano de implementação por fases, um modelo de dados proposto e opções de plataformas (uma única plataforma vs. múltiplas) com prós e contras.

## 1) Visão geral do projeto atual (estado observado no repositório)

- **Stack**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix UI.
- **Hospedagem**: `vercel.json` aponta deploy no Vercel (região `gru1`).
- **Arquitetura**: 100% client-side para dados. Não há rotas de API nem backend persistente. Dados são salvos no `localStorage`.
- **Domínios relevantes do código**:
  - `lib/data-service.ts`: CRUD local de clientes e transações via `localStorage` (`crédito_clients`, `crédito_transactions`). Atualiza saldo do cliente ao registrar compra/pagamento. Exposição de relatórios para exportação.
  - `lib/sync-service.ts`: Simulação de sincronização. Mantém fila local (`crédito_sync_queue`) e realiza "sync" com logs (sem chamada real de API). Executa tarefa periódica a cada 5 minutos quando online. Faz "backup em nuvem" apenas gravando um objeto no `localStorage` (`crédito_cloud_backup`).
  - `components/sync-status-indicator.tsx`: UI de status da sincronização (online/offline, pendências, backup) e ações manuais (sincronizar, backup, restaurar).
  - `contexts/app-context.tsx`: Estado global da aplicação (autenticação simplificada, navegação, dados, estatísticas). Persistência de login em `localStorage` (`padaria-moderna-auth`). Sem usuários reais; usa PIN fixo em `components/pin-login.tsx`.
  - `lib/whatsapp-service.ts`: Serviço de WhatsApp simulado (gera mensagem e faz `console.log`). Sem integração real com WhatsApp Business Cloud API.
  - `components/pdf-generator.tsx`: Geração de "PDF" via `window.print` (abre janela com HTML formatado e executa impressão).

### Fluxos atuais (resumo)

- **Adicionar cliente**: `dataService.addClient` persiste cliente em `localStorage` e adiciona item à fila do `syncService` (tipo `client_create`).
- **Atualizar cliente**: `dataService.updateClient` edita em `localStorage` e enfileira `client_update`.
- **Adicionar transação**: `dataService.addTransaction` salva transação, atualiza saldo do cliente e enfileira `transaction_create`.
- **Sincronização**: `syncService.syncPendingItems()` percorre a fila, simula chamadas (sem backend), faz retry até 3x e, no sucesso, executa `performCloudBackup()` que apenas grava um snapshot no `localStorage`.
- **Backup/Restore**: `performCloudBackup` e `restoreFromBackup` apenas leem/escrevem o `localStorage`. Não há backup externo.

### Limitações do estado atual

- **Sem backend real**: Não há banco de dados remoto; não há sincronização entre dispositivos/caixas; não há multiusuário/multilojas.
- **Persistência frágil**: `localStorage` é volátil e por navegador. Perda de dados se limpar cache, trocar dispositivo ou reinstalar app.
- **Sem segurança e LGPD**: Dados de clientes ficam no navegador; não há criptografia, controle de acesso, trilhas de auditoria.
- **WhatsApp**: Somente simulado; sem envio real, sem gerenciamento de opt-in, sem métricas.
- **Backup**: Não existe backup em nuvem; o "backup" atual é local.

## 2) Requisitos alvo (para orientar a escolha de plataforma)

- **Sincronização**: Dados em nuvem com sincronização near real-time e suporte a uso offline (fila local + retry + resolução de conflitos).
- **Banco de usuários**: Autenticação (admin/caixa), autorização por papéis, e multi-tenant (cada mercado/loja com seus dados isolados).
- **Backup em nuvem**: Backups automáticos, restauração pontual, política de retenção e observabilidade.
- **Relatórios**: Exportações (CSV/PDF) e análises; idealmente geradas do lado do servidor com dados consistentes.
- **Integrações**: Envio de notificações WhatsApp (oficial), com métricas e limites.
- **Operação**: Hospedagem do front (Next.js), logs e monitoramento, custos previsíveis, latência baixa no Brasil.

## 3) Modelo de dados proposto (multiusuário/multilojas)

Entidades mínimas e campos principais (pode ser traduzido para Postgres, Firestore, ou outro)

- **users**: `id`, `email`, `name`, `role` ("admin"/"cashier"), `created_at`.
- **organizations (stores/markets)**: `id`, `name`, `owner_user_id`, `created_at`.
- **memberships**: `user_id`, `organization_id`, `role`.
- **clients**: `id`, `organization_id`, `name`, `phone`, `address`, `status` ("active"|"inactive"), `balance`, `created_at`, `updated_at`, `last_activity_at`.
- **transactions**: `id`, `organization_id`, `client_id`, `type` ("purchase"|"payment"), `amount`, `description`, `created_at`, `created_by_user_id`.
- **settings**: `organization_id`, `config` (JSON), `updated_at`.
- (Opcional) **change_log/sync_events**: trilhas para reprocessar eventos, auditoria e reconstrução.

Índices recomendados: por `organization_id` em todas as tabelas de domínio; por `client_id` em `transactions`; por `created_at` para relatórios.

## 4) Opções de plataforma (uma vs. múltiplas)

### A) Supabase + Vercel (recomendação prática)

- **Componentes**: Supabase (Auth + Postgres + Storage + Edge Functions + Realtime) e Vercel (hosting Next, Edge, Cron).
- **Vantagens**:
  - Postgres gerenciado com Row Level Security (RLS) para multi-tenant.
  - Auth integrada (email/senha, OAuth, magic link, OTP) e Storage S3-compatível.
  - Edge Functions e CRON (via Vercel Cron ou Supabase Scheduler) para backups/exportações.
  - Integrações simples com Next 14 e ORMs (Drizzle/Prisma).
- **Desvantagens**:
  - Offline-first não é nativo (precisa Dexie/IndexedDB + fila + policies de conflito).
  - "Um único lugar" estrito não se cumpre (frontend no Vercel, backend no Supabase). Porém é o combo mais simples e popular.

### B) Firebase (tudo em um único provedor)

- **Componentes**: Hosting/Cloud Run (para Next SSR), Firestore (DB), Auth, Cloud Storage, Cloud Functions, Cloud Scheduler, Realtime/Subscriptions, SDK com offline.
- **Vantagens**:
  - SDK com **offline e sincronização** embutidos (Firestore), reduzindo esforço do sync.
  - Autenticação, Storage, Functions e Scheduler no mesmo lugar.
  - Pode hospedar o Next em Cloud Run/Functions mantendo um provedor único (Google Cloud/Firebase).
- **Desvantagens**:
  - Complexidade maior para SSR/Edge com Next comparado ao Vercel.
  - Modelo NoSQL (Firestore) exige cuidado no desenho de queries e custos.
  - Custos e lock-in do ecossistema Google.

### C) AWS Amplify (tudo em AWS)

- **Componentes**: Amplify Hosting (Next SSR), Cognito (Auth), DynamoDB/Aurora Serverless (DB), S3 (Storage), Lambda (Functions), EventBridge/Scheduler (CRON).
- **Vantagens**: Um ecossistema único, escalável, global e com serviços maduros.
- **Desvantagens**: Curva de aprendizado/custos operacionais maiores e setup mais verboso.

### D) Convex + Vercel (sync-first)

- **Componentes**: Convex (database + functions com sincronização reativa), Auth via integradores (Clerk/NextAuth), Vercel para o front.
- **Vantagens**: Modelo de **sincronização reativa** e DX muito boa; simplifica offline/sync.
- **Desvantagens**: Ecossistema menor; custo/lock-in; Auth/Storage ainda precisam de provedores externos.

### E) Appwrite Cloud + Vercel (ou self-host)

- **Componentes**: Appwrite (DB + Auth + Storage + Functions), Vercel (front).
- **Vantagens**: Console amigável, pode ser self-host em VPS reduzindo custos.
- **Desvantagens**: Menos consolidado; precisa orquestrar hosting se self-host; sync/offline exigem customização.

### F) PocketBase + VPS (mínimo custo, self-host)

- **Componentes**: PocketBase (SQLite + realtime + auth) em um VPS; Nginx/Caddy; backups de arquivos/DB; front pode ficar no Vercel.
- **Vantagens**: Simplicidade e custo baixo; bom para MVP/mercados pequenos.
- **Desvantagens**: Operação/backup por sua conta; escala limitada; offline ainda customizado.

### Tabela comparativa (resumo)

| Opção | Backend | Auth | Storage | Funções/Cron | Offline nativo | Hosting Next | "Um único lugar" |
|---|---|---|---|---|---|---|---|
| Supabase + Vercel | Postgres | Supabase | Supabase | Supabase/Vercel | Não | Vercel | Quase |
| Firebase | Firestore | Firebase | Firebase | Functions/Scheduler | Sim | Cloud Run/Functions | Sim |
| AWS Amplify | Dynamo/Aurora | Cognito | S3 | Lambda/Scheduler | Não | Amplify | Sim |
| Convex + Vercel | Convex | Externo | Externo | Convex | Parcial | Vercel | Não |
| Appwrite + Vercel | Appwrite | Appwrite | Appwrite | Functions | Não | Vercel | Parcial |
| PocketBase + VPS | PocketBase | PocketBase | FS/S3 | Cron do sistema | Não | Vercel/Próprio | Sim (self-host) |

## 5) Recomendações

- **Se preferir simplicidade e DX excelente**: Supabase + Vercel. É o caminho mais rápido e previsível para sair de `localStorage` com Postgres, Auth e backups gerenciados.
- **Se a prioridade é sincronização e uso offline nativos em uma única plataforma**: Firebase (Firestore + Auth + Storage + Functions + Hosting/Cloud Run). Reduz muito o esforço do sync.
- **Se busca custo baixíssimo e controle total**: PocketBase self-host + VPS (com responsabilidade operacional) — adequado para operação pequena.

Observação: Mesmo com Firebase, o front pode continuar no Vercel, mas se a exigência é "um único lugar", hospedar o Next no próprio Firebase (Cloud Run/Functions) é viável.

## 6) Plano de implementação por fases

### Fase 0 — Preparação

- Definir plataforma (Supabase ou Firebase) e criar projeto.
- Criar conta de WhatsApp Business Cloud (Meta) e obter `accessToken`/`phoneNumberId`.
- Adicionar observabilidade (Sentry/Logtail) e métricas (Vercel Analytics ou equivalente).

### Fase 1 — Autenticação e multi-tenant

- Implementar Auth real (Supabase Auth ou Firebase Auth). Substituir PIN fixo.
- Introduzir entidades `organizations/memberships` e associar tudo a `organization_id`.
- Aplicar RLS (Postgres/Supabase) ou regras de segurança (Firestore) por organização/usuário.

### Fase 2 — Persistência em nuvem

- Definir schema (Drizzle/Prisma para Postgres ou coleções Firestore).
- Criar rotas de API em `app/api/**` (Next) ou Functions (Firebase) para CRUD de clientes/transações.
- Ajustar `lib/data-service.ts` para usar um repositório com duas camadas: cache local (IndexedDB/Dexie) + API remota.

### Fase 3 — Sincronização (offline-first)

- Substituir `localStorage` por **IndexedDB (Dexie)** para dados e fila.
- Implementar fila de mudanças com metadados: `id`, `type`, `payload`, `createdAt`, `retryCount`, `version`/`updatedAt`.
- Criar endpoint de **batch sync** (`POST /api/sync/batch`) idempotente no backend.
- Estratégia de conflitos: `updatedAt` + LWW (last write wins) inicialmente; opcionalmente logs/auditoria.
- Adicionar Service Worker com Background Sync (quando aplicável) para tentar reenvio.

### Fase 4 — Backup e restauração em nuvem

- Agendar backup diário do banco (Supabase: backups gerenciados/Storage + cron; Firebase: export Firestore para Cloud Storage via Scheduler).
- Exportar dumps CSV/JSON para Storage com retenção (por exemplo, 30/90/365 dias).
- Implementar UI de restauração (somente admin) e trilhas de auditoria.

### Fase 5 — WhatsApp Business

- Implementar envio via **WhatsApp Business Cloud API** (Meta), com rate limit, templates e consentimento.
- Guardar tokens/IDs em variáveis de ambiente seguras e usar Functions/rotas server-side para disparos.

### Fase 6 — Relatórios e PDFs server-side

- Mover geração de relatórios para o servidor (PDF/CSV) para dados consistentes e performance.
- Oferecer filtros e paginação no backend.

### Fase 7 — Observabilidade e segurança

- Sentry para erros, logs estruturados, alertas.
- Revisão de LGPD: política de retenção, direito ao esquecimento, criptografia em repouso/trânsito, mínimo de dados pessoais.

## 7) Alterações no código (mapa de implementação)

- `app/api/**` (Next) ou Functions: rotas `clients`, `transactions`, `sync/batch`, `reports`.
- `lib/db/**`: configuração ORM (Drizzle/Prisma) com schema e migrations (Supabase) OU inicialização do SDK Firestore.
- `lib/repository/**`: abstração de dados (cache Dexie + API). Substituir uso direto de `dataService` dentro dos componentes.
- `lib/sync/**`: reescrever `sync-service.ts` para operar com IndexedDB + API real + políticas de conflito.
- `lib/whatsapp-service.ts`: trocar `console.log` por chamadas server-side à API do WhatsApp.
- `lib/pdf/**`: geração server-side (ex.: `pdfkit`, `puppeteer`/`playwright` em função serverless conforme limite da plataforma).
- `env`/variáveis: chaves de Auth, banco, WhatsApp, Storage, etc.

## 8) API sugerida (exemplo REST minimalista)

```
POST   /api/clients           { name, phone, address, status }
GET    /api/clients           ?search= &status=
PATCH  /api/clients/:id       { ...updates }

POST   /api/transactions      { clientId, type: purchase|payment, amount, description }
GET    /api/transactions      ?clientId=&from=&to=

POST   /api/sync/batch        { changes: [{id,type,payload,version,deviceId}] }  // idempotente

POST   /api/reports/export    { type: clients|transactions|analytics, filters }
```

Diretrizes:

- Validar com Zod; atribuir `updatedAt` no servidor; garantir idempotência (ex.: `requestId`).
- Em Postgres, habilitar RLS por `organization_id` + `user_id` (claims do JWT do provedor de Auth).
- Em Firestore, regras de segurança por `organization_id` (document path) + `request.auth.uid`.

## 9) Backup em nuvem (padrões por plataforma)

- **Supabase (Postgres)**:
  - Backups automáticos gerenciados (PITR nos planos pagos) + exportações para Storage.
  - Cron (Scheduler/Edge Functions) para exportar CSV/JSON diários por organização.
  - Restauração via scripts SQL ou importação controlada.

- **Firebase (Firestore)**:
  - `gcloud firestore export` para Cloud Storage agendado via Cloud Scheduler.
  - Restauração com `gcloud firestore import` (ambiente controlado) ou rotinas de reprocessamento.

- **PocketBase/Appwrite**:
  - Snapshots de arquivo/DB para Storage S3 ou bucket; cron de sistema; testes regulares de restauração.

Boas práticas: retenção (30/90/365 dias), criptografia, testes de restauração trimestrais, registro de RPO/RTO.

## 10) Integração WhatsApp Business (oficial)

- Usar **WhatsApp Business Cloud API** (Meta) ou provedor (Twilio, Gupshup) com templates aprovados.
- Envio via função server-side (nunca no cliente) com autenticação e rate limit.
- Armazenar estado de envios, erros e opt-in do cliente.

## 11) Custos (estimativa simplificada)

- **Supabase + Vercel**: camadas grátis atendem MVP; custos crescem com uso (armazenamento, conexões, edge/functions). Geralmente previsível e baixo para operação pequena.
- **Firebase**: generoso free tier; custos de Firestore por leitura/escrita/armazenamento; ideal calibrar padrões de acesso.
- **PocketBase + VPS**: custo fixo do VPS pequeno; manutenção por sua conta.
- **WhatsApp Business**: custo por conversa/template; prever orçamento mensal.

## 12) O que outra IA precisa saber para recomendar a plataforma

- **Prioridade de offline nativo**: offline é requisito obrigatório? (Se sim, Firestore/Convex tendem a ganhar.)
- **Volume esperado**: nº de clientes, transações/dia, dispositivos simultâneos, crescimento anual.
- **Orçamento**: limite mensal e previsibilidade desejada.
- **Operação**: prefere serviço gerenciado ou pode operar VPS/self-host?
- **Região**: latência no Brasil (São Paulo) é crítica?
- **LGPD**: dados pessoais coletados (nome, telefone, endereço), políticas de retenção e exclusão.
- **Vendor lock-in**: nível aceitável de dependência de provedor.
- **Requisitos de relatórios**: geração server-side, templates, agendamentos.
- **Integrações**: WhatsApp (oficial), e-mail/SMS no futuro?
- **"Um único lugar"**: exigência estrita (um provedor) ou flexível (front em Vercel + backend em outro)?

## 13) Próximos passos práticos (checklist)

- Escolher plataforma alvo (Supabase ou Firebase) considerando offline e "um único lugar".
- Criar projeto e variáveis de ambiente; configurar Auth (provedor e métodos).
- Implementar schema (Postgres/Firestore) e políticas de segurança (RLS/regras).
- Criar rotas `app/api/**` (ou Functions) e migrar gradualmente chamadas do `dataService` para o repositório (API + Dexie/IndexedDB).
- Reescrever `sync-service` para fila real + endpoint batch + conflitos.
- Implementar backup agendado, UI de restauração e auditoria.
- Integrar WhatsApp Business via função server-side.
- Monitorar erros (Sentry), logs e custos.

---

### Resumo das recomendações

- Para sair rápido do `localStorage` com segurança e baixo atrito: **Supabase (DB/Auth/Storage) + Vercel (Next)**.
- Se quiser tudo verdadeiramente em um único provedor com offline nativo: **Firebase (Firestore + Hosting/Cloud Run + Auth + Storage + Functions + Scheduler)**.
- Para custo mínimo e controle total (pequenas operações): **PocketBase + VPS** (exige operação própria).

Com qualquer escolha, implemente IndexedDB/Dexie no cliente para cache offline e uma fila de sincronização robusta com endpoint batch idempotente no backend. Isso garante uma experiência fluida no caixa mesmo com internet intermitente.

