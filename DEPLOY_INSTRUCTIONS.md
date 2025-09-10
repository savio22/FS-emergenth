# Instruções de Deploy - Sistema de Fiado

## 🚀 Deploy no Vercel

### Pré-requisitos
- Conta no [Vercel](https://vercel.com)
- Conta no [GitHub](https://github.com)
- Git instalado localmente

### Passo a Passo

#### 1. Preparar o Repositório Git

```bash
# Inicializar repositório (se ainda não foi feito)
git init

# Adicionar todos os arquivos
git add .

# Fazer commit inicial
git commit -m "feat: sistema de crédito completo com melhorias de UX/UI"

# Conectar com repositório remoto (substitua pela sua URL)
git remote add origin https://github.com/SEU_USUARIO/sistema-crédito-padaria.git

# Enviar para o GitHub
git push -u origin main
```

#### 2. Deploy no Vercel

1. **Acesse o Vercel**: https://vercel.com
2. **Faça login** com sua conta GitHub
3. **Clique em "New Project"**
4. **Importe seu repositório** do GitHub
5. **Configure o projeto**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (padrão)
   - **Build Command**: `npm run build` (automático)
   - **Output Directory**: `.next` (automático)
   - **Install Command**: `npm install` (automático)

#### 3. Configurações Avançadas (Opcional)

Se precisar de configurações específicas, adicione no painel do Vercel:

**Environment Variables** (se necessário):
```
NEXT_PUBLIC_APP_NAME=Sistema de Fiado
NEXT_PUBLIC_VERSION=1.0.0
```

**Build Settings**:
- **Node.js Version**: 18.x (recomendado)
- **Region**: São Paulo (gru1) para melhor performance no Brasil

#### 4. Deploy Automático

Após a configuração inicial:
- **Push para main**: Deploy automático
- **Pull Requests**: Preview deployments automáticos
- **Domínio personalizado**: Disponível no painel do Vercel

### 🔧 Comandos Úteis

#### Desenvolvimento Local
```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build de produção
npm run build

# Executar build de produção
npm start

# Verificar tipos TypeScript
npm run type-check
```

#### Git Workflow
```bash
# Criar nova branch
git checkout -b feature/nova-funcionalidade

# Fazer commit
git add .
git commit -m "feat: adicionar nova funcionalidade"

# Push da branch
git push origin feature/nova-funcionalidade

# Merge para main (via GitHub ou Vercel)
git checkout main
git merge feature/nova-funcionalidade
git push origin main
```

### 📱 Testando o Deploy

#### URLs de Teste
- **Produção**: `https://seu-projeto.vercel.app`
- **Preview**: `https://seu-projeto-git-branch.vercel.app`

#### Funcionalidades para Testar
1. **Login com PINs**:
   - Caixa: `1234`
   - Administrador: `9999`

2. **Responsividade**:
   - Mobile (< 768px)
   - Tablet (768px - 1024px)
   - Desktop (> 1024px)

3. **Funcionalidades principais**:
   - Anotar compra
   - Receber pagamentos
   - Gerenciar clientes
   - Histórico de transações

### 🐛 Troubleshooting

#### Problemas Comuns

**Build falha**:
```bash
# Limpar cache
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

**Erro de TypeScript**:
```bash
# Verificar tipos
npm run type-check
```

**Problemas de responsividade**:
- Testar em diferentes dispositivos
- Usar DevTools do navegador
- Verificar breakpoints do Tailwind

#### Logs do Vercel
- Acesse o painel do Vercel
- Vá em "Functions" → "View Function Logs"
- Verifique erros de build ou runtime

### 🔒 Segurança

#### Configurações Aplicadas
- **Headers de segurança** no `vercel.json`
- **HTTPS obrigatório** (Vercel padrão)
- **CSP headers** para proteção XSS
- **Frame options** para prevenir clickjacking

#### Recomendações
- **Nunca commitar** arquivos `.env` com dados sensíveis
- **Usar variáveis de ambiente** do Vercel para configurações
- **Monitorar logs** regularmente
- **Atualizar dependências** periodicamente

### 📊 Monitoramento

#### Métricas Disponíveis
- **Performance**: Core Web Vitals
- **Uptime**: 99.9% garantido pelo Vercel
- **Analytics**: Integração com Vercel Analytics
- **Logs**: Function logs em tempo real

#### Alertas Recomendados
- Configurar alertas de downtime
- Monitorar performance
- Acompanhar uso de bandwidth

### 🔄 Atualizações

#### Deploy Contínuo
- **Push para main**: Deploy automático
- **Rollback**: Disponível no painel do Vercel
- **Preview**: Cada PR gera preview automático

#### Versionamento
- **Tags Git**: Para releases
- **Changelog**: Manter histórico de mudanças
- **Semantic Versioning**: MAJOR.MINOR.PATCH

---

**Status**: ✅ Pronto para Deploy
**Última atualização**: $(date)
**Versão**: 1.0.0
