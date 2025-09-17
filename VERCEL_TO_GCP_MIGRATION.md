# Migração do Vercel para Google Cloud Platform

## 🎯 Por que Migrar para GCP?

### Vantagens do Google Cloud Platform:
- **Integração nativa** com Firebase
- **Melhor performance** para aplicações Firebase
- **Custos otimizados** para uso intensivo do Firestore
- **Controle total** sobre infraestrutura
- **Escalabilidade** automática
- **CDN global** do Google

### Quando Considerar a Migração:
- ✅ Aplicação com alto volume de dados
- ✅ Necessidade de integração com outros serviços Google
- ✅ Requisitos específicos de compliance
- ✅ Necessidade de controle granular sobre infraestrutura

---

## 🚀 Guia Passo a Passo

### 1. Preparação

#### 1.1 Criar Conta Google Cloud
1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie uma conta ou use sua conta Google existente
3. Ative o período de teste gratuito ($300 em créditos)

#### 1.2 Instalar Google Cloud SDK
```bash
# Ubuntu/Debian
curl https://sdk.cloud.google.com | bash
exec -l $SHELL

# macOS
brew install google-cloud-sdk

# Windows
# Baixe o instalador do site oficial
```

#### 1.3 Configurar Projeto
```bash
# Fazer login
gcloud auth login

# Criar projeto (se não existir)
gcloud projects create sistema-credito-padaria-moderna

# Configurar projeto padrão
gcloud config set project sistema-credito-padaria-moderna

# Habilitar APIs necessárias
gcloud services enable appengine.googleapis.com
gcloud services enable firestore.googleapis.com
gcloud services enable firebase.googleapis.com
```

### 2. Configuração do App Engine

#### 2.1 Criar app.yaml
```yaml
# app.yaml
runtime: nodejs18
env: standard

# Configurações de instância
automatic_scaling:
  min_instances: 1
  max_instances: 10
  target_cpu_utilization: 0.6
  target_throughput_utilization: 0.6

# Variáveis de ambiente
env_variables:
  NODE_ENV: production
  NEXT_PUBLIC_FIREBASE_API_KEY: "sua-api-key"
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "sistema-credito-padaria-moderna.firebaseapp.com"
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "sistema-credito-padaria-moderna"
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "sistema-credito-padaria-moderna.appspot.com"
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "123456789"
  NEXT_PUBLIC_FIREBASE_APP_ID: "sua-app-id"

# Configurações de rede
network:
  session_affinity: true

# Headers de segurança
handlers:
  - url: /.*
    secure: always
    redirect_http_response_code: 301
    script: auto
    http_headers:
      X-Content-Type-Options: nosniff
      X-Frame-Options: DENY
      X-XSS-Protection: 1; mode=block
      Strict-Transport-Security: max-age=31536000; includeSubDomains
```

#### 2.2 Atualizar package.json
```json
{
  "scripts": {
    "build": "next build",
    "start": "next start",
    "deploy": "gcloud app deploy",
    "deploy:staging": "gcloud app deploy --version=staging",
    "logs": "gcloud app logs tail -s default"
  }
}
```

### 3. Configuração do Next.js para GCP

#### 3.1 Atualizar next.config.mjs
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone', // Importante para App Engine
  experimental: {
    outputFileTracingRoot: undefined,
  },
  // Configurações de imagem
  images: {
    domains: ['firebasestorage.googleapis.com'],
  },
  // Headers de segurança
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
        ],
      },
    ]
  },
}

export default nextConfig
```

#### 3.2 Criar .gcloudignore
```
# .gcloudignore
node_modules/
.next/
.git/
.gitignore
README.md
.env.local
.env.development.local
.env.test.local
.env.production.local
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.DS_Store
*.tsbuildinfo
```

### 4. Configuração de Domínio Personalizado

#### 4.1 Configurar DNS
1. **No Google Cloud Console:**
   - Vá em App Engine > Settings > Custom Domains
   - Clique em "Add a custom domain"
   - Siga as instruções para verificar domínio

2. **No seu provedor de DNS:**
   ```
   # Adicionar registros CNAME
   www    CNAME    ghs.googlehosted.com
   @      A        216.58.220.35
   ```

#### 4.2 Configurar SSL
```bash
# O App Engine automaticamente provisiona certificados SSL
# Para forçar HTTPS, adicione no app.yaml:
handlers:
  - url: /.*
    secure: always
    redirect_http_response_code: 301
```

### 5. Configuração de CI/CD

#### 5.1 GitHub Actions
Crie `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Google Cloud Platform

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Build application
      run: npm run build
      env:
        NEXT_PUBLIC_FIREBASE_API_KEY: ${{ secrets.FIREBASE_API_KEY }}
        NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: ${{ secrets.FIREBASE_AUTH_DOMAIN }}
        NEXT_PUBLIC_FIREBASE_PROJECT_ID: ${{ secrets.FIREBASE_PROJECT_ID }}
        NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: ${{ secrets.FIREBASE_STORAGE_BUCKET }}
        NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.FIREBASE_MESSAGING_SENDER_ID }}
        NEXT_PUBLIC_FIREBASE_APP_ID: ${{ secrets.FIREBASE_APP_ID }}
    
    - name: Setup Google Cloud SDK
      uses: google-github-actions/setup-gcloud@v1
      with:
        service_account_key: ${{ secrets.GCP_SA_KEY }}
        project_id: sistema-credito-padaria-moderna
    
    - name: Deploy to App Engine
      run: gcloud app deploy --quiet
```

#### 5.2 Configurar Secrets no GitHub
1. Vá em Settings > Secrets and variables > Actions
2. Adicione os seguintes secrets:
   - `GCP_SA_KEY`: Chave da service account
   - `FIREBASE_API_KEY`: Sua API key do Firebase
   - `FIREBASE_AUTH_DOMAIN`: Seu auth domain
   - `FIREBASE_PROJECT_ID`: Seu project ID
   - `FIREBASE_STORAGE_BUCKET`: Seu storage bucket
   - `FIREBASE_MESSAGING_SENDER_ID`: Seu messaging sender ID
   - `FIREBASE_APP_ID`: Seu app ID

### 6. Configuração de Monitoramento

#### 6.1 Google Cloud Monitoring
```bash
# Habilitar Cloud Monitoring
gcloud services enable monitoring.googleapis.com

# Configurar alertas
gcloud alpha monitoring policies create --policy-from-file=monitoring-policy.yaml
```

#### 6.2 Criar monitoring-policy.yaml
```yaml
displayName: "App Engine Error Rate"
conditions:
  - displayName: "Error rate is high"
    conditionThreshold:
      filter: 'resource.type="gae_app" AND resource.labels.module_id="default"'
      comparison: COMPARISON_GREATER_THAN
      thresholdValue: 0.05
      duration: 300s
      aggregations:
        - alignmentPeriod: 60s
          perSeriesAligner: ALIGN_RATE
          crossSeriesReducer: REDUCE_MEAN
          groupByFields:
            - resource.label.module_id
alertStrategy:
  autoClose: 604800s
notificationChannels:
  - "projects/sistema-credito-padaria-moderna/notificationChannels/123456789"
```

### 7. Otimizações de Performance

#### 7.1 Configurar CDN
```bash
# Habilitar Cloud CDN
gcloud compute backend-services create app-engine-backend \
  --global

gcloud compute url-maps create app-engine-map \
  --default-service app-engine-backend

gcloud compute target-http-proxies create app-engine-proxy \
  --url-map app-engine-map

gcloud compute forwarding-rules create app-engine-rule \
  --global \
  --target-http-proxy app-engine-proxy \
  --ports 80
```

#### 7.2 Configurar Cache
```yaml
# Adicionar no app.yaml
handlers:
  - url: /_next/static
    static_dir: .next/static
    expiration: 1y
    secure: always
  
  - url: /images
    static_dir: public/images
    expiration: 1d
    secure: always
```

### 8. Configuração de Backup

#### 8.1 Backup do Firestore
```bash
# Configurar backup automático
gcloud firestore export gs://sistema-credito-backup/$(date +%Y%m%d) \
  --project=sistema-credito-padaria-moderna
```

#### 8.2 Script de Backup Automático
```bash
#!/bin/bash
# backup-firestore.sh

DATE=$(date +%Y%m%d_%H%M%S)
BUCKET="sistema-credito-backup"
PROJECT="sistema-credito-padaria-moderna"

# Criar backup
gcloud firestore export gs://$BUCKET/backup_$DATE \
  --project=$PROJECT

# Limpar backups antigos (manter últimos 30 dias)
gsutil ls gs://$BUCKET/ | grep backup_ | head -n -30 | xargs -r gsutil rm

echo "Backup criado: backup_$DATE"
```

### 9. Configuração de Custos

#### 9.1 Configurar Orçamento
```bash
# Criar orçamento
gcloud billing budgets create \
  --billing-account=BILLING_ACCOUNT_ID \
  --display-name="Sistema Crédito Padaria" \
  --budget-amount=100USD \
  --threshold-rule=percent=50 \
  --threshold-rule=percent=90 \
  --threshold-rule=percent=100
```

#### 9.2 Monitorar Custos
```bash
# Ver custos atuais
gcloud billing budgets list

# Ver uso de recursos
gcloud app instances list
gcloud firestore databases describe --database=(default)
```

### 10. Migração dos Dados

#### 10.1 Script de Migração
```javascript
// migrate-to-gcp.js
const { initializeApp } = require('firebase/app')
const { getFirestore, collection, addDoc, Timestamp } = require('firebase/firestore')

const firebaseConfig = {
  // Suas credenciais Firebase
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

async function migrateFromVercel() {
  try {
    // 1. Exportar dados do Vercel (se necessário)
    // 2. Importar para Firestore
    // 3. Validar migração
    // 4. Atualizar DNS
    
    console.log('Migração concluída com sucesso!')
  } catch (error) {
    console.error('Erro na migração:', error)
  }
}

migrateFromVercel()
```

---

## 📊 Comparação de Custos

### Vercel vs GCP (Estimativa Mensal)

| Recurso | Vercel | GCP App Engine |
|---------|--------|----------------|
| Hosting | $20/mês | $10-30/mês |
| Firestore | $0 (até 50k reads) | $0 (até 50k reads) |
| CDN | Incluído | $5-15/mês |
| SSL | Incluído | Incluído |
| **Total** | **$20/mês** | **$15-45/mês** |

*Valores aproximados para aplicação pequena/média*

---

## 🚨 Checklist de Migração

### ✅ Preparação
- [ ] Criar conta Google Cloud
- [ ] Instalar Google Cloud SDK
- [ ] Configurar projeto
- [ ] Habilitar APIs necessárias

### ✅ Configuração
- [ ] Criar app.yaml
- [ ] Atualizar next.config.mjs
- [ ] Configurar .gcloudignore
- [ ] Configurar variáveis de ambiente

### ✅ Deploy
- [ ] Fazer primeiro deploy
- [ ] Configurar domínio personalizado
- [ ] Configurar SSL
- [ ] Testar aplicação

### ✅ CI/CD
- [ ] Configurar GitHub Actions
- [ ] Configurar secrets
- [ ] Testar pipeline de deploy
- [ ] Configurar monitoramento

### ✅ Otimização
- [ ] Configurar CDN
- [ ] Configurar cache
- [ ] Configurar backup
- [ ] Configurar orçamento

### ✅ Migração
- [ ] Fazer backup dos dados
- [ ] Migrar dados para Firestore
- [ ] Atualizar DNS
- [ ] Validar funcionamento
- [ ] Desativar Vercel

---

## 🎯 Próximos Passos

1. **Teste em ambiente de desenvolvimento** primeiro
2. **Configure monitoramento** antes da migração
3. **Faça backup completo** dos dados atuais
4. **Teste todas as funcionalidades** após migração
5. **Configure alertas** de custo e performance
6. **Documente** o processo para futuras referências

---

**💡 Dica:** Comece com um ambiente de staging no GCP para testar tudo antes de migrar a produção. Isso reduz riscos e permite ajustes antes do go-live.