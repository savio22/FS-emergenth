# Instruções de Manutenção - Sistema de Crédito

## 📋 Visão Geral do Projeto

Este é um sistema completo de caderneta de crédito para padarias, desenvolvido com Next.js 14, React 18, TypeScript e Tailwind CSS. O sistema é otimizado para diferentes dispositivos (mobile, tablet, desktop) e possui dois tipos de usuário: Caixa (PIN: 1234) e Administrador (PIN: 9999).

## 🏗️ Arquitetura do Sistema

### Estrutura de Pastas
```
crédito-system/
├── app/                    # Páginas Next.js (App Router)
├── components/             # Componentes React
│   ├── ui/                # Componentes de UI reutilizáveis
│   └── screens/           # Telas específicas da aplicação
├── contexts/              # Contextos React (gerenciamento de estado)
├── hooks/                 # Hooks customizados
├── lib/                   # Serviços e utilitários
├── types/                 # Definições TypeScript
└── public/                # Arquivos estáticos
```

### Componentes Principais

#### 1. **HomeScreen** (`components/screens/home-screen.tsx`)
- Tela inicial com ações principais
- Grid responsivo de ações
- **Problema identificado**: Blocos muito grandes, espaçamentos excessivos

#### 2. **PaymentScreen** (`components/payment-screen.tsx`)
- Tela para receber pagamentos
- Lista clientes com débitos
- **Problema identificado**: Falta sistema de busca para encontrar clientes específicos

#### 3. **ClientsScreen** (`components/clients-screen.tsx`)
- Gerenciamento de clientes
- Busca e filtros básicos
- **Problema identificado**: Interface pode ser otimizada para melhor UX

#### 4. **ClientSearch** (`components/client-search.tsx`)
- Sistema de busca com filtro alfabético
- Usado na funcionalidade "Anotar Compra"
- **Referência**: Este componente deve ser usado como base para melhorias

## 🎯 Melhorias Implementadas

### 1. Otimização da Tela Inicial
**Arquivo**: `components/screens/home-screen.tsx`

**Mudanças**:
- Redução do padding dos ActionCards
- Diminuição dos espaçamentos entre elementos
- Grid mais compacto para melhor aproveitamento do espaço
- Ajustes responsivos para diferentes dispositivos

**Classes CSS modificadas**:
- `gap-4` → `gap-3` (redução de espaçamento)
- `p-6 lg:p-8` → `p-4 lg:p-5` (redução de padding)
- `h-20` → `h-16` (redução de altura dos botões)

### 2. Sistema de Busca na Tela de Pagamentos
**Arquivo**: `components/payment-screen.tsx`

**Funcionalidades adicionadas**:
- Campo de busca por nome do cliente
- Filtro alfabético (A-Z)
- Botão "Todos" para limpar filtros
- Integração com o componente ClientSearch existente

**Implementação**:
```typescript
// Estado para busca
const [searchTerm, setSearchTerm] = useState("")
const [selectedLetter, setSelectedLetter] = useState("")

// Filtro de clientes
const filteredClients = clients.filter((client) => {
  const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase())
  const matchesLetter = selectedLetter === "" || client.name.toUpperCase().startsWith(selectedLetter)
  return matchesSearch && matchesLetter
})
```

### 3. Melhoria da Interface de Clientes
**Arquivo**: `components/clients-screen.tsx`

**Otimizações**:
- Layout mais compacto
- Melhor organização das informações
- Cards menores com informações essenciais
- Filtros mais acessíveis
- Estatísticas resumidas no topo

## 🔧 Padrões de Desenvolvimento

### Responsividade
O sistema usa o hook `useResponsiveStyles` para adaptar a interface:

```typescript
const { isTablet, isMobile, getGridCols, getSpacing } = useResponsiveStyles()
```

### Gerenciamento de Estado
- Contexto principal: `contexts/app-context.tsx`
- Estado global para autenticação, clientes, transações
- Hooks customizados para ações específicas

### Componentes UI
- Baseados em Radix UI
- Estilização com Tailwind CSS
- Variantes consistentes (primary, secondary, accent)
- Tamanhos responsivos (small, medium, large)

## 🚀 Como Executar Manutenções

### 1. Desenvolvimento Local
```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm run dev

# Ou usar o arquivo batch
INICIAR.bat
```

### 2. Estrutura de Commits
```
feat: nova funcionalidade
fix: correção de bug
style: mudanças de estilo/UI
refactor: refatoração de código
docs: documentação
```

### 3. Testes
- Testar em diferentes dispositivos (mobile, tablet, desktop)
- Verificar responsividade
- Validar funcionalidades de busca
- Testar fluxos de pagamento

## 📱 Dispositivos Suportados

### Mobile (< 768px)
- Layout em coluna única
- Botões maiores para touch
- Navegação simplificada

### Tablet (768px - 1024px)
- Grid de 2 colunas
- Elementos médios
- Interface otimizada para touch

### Desktop (> 1024px)
- Grid de múltiplas colunas
- Elementos compactos
- Navegação por teclado

## 🎨 Sistema de Design

### Cores
- **Primary**: Azul principal (#3b82f6)
- **Secondary**: Cinza (#6b7280)
- **Accent**: Verde (#10b981)
- **Destructive**: Vermelho (#ef4444)

### Tipografia
- **Títulos**: font-bold, text-xl a text-4xl
- **Corpo**: text-base, text-muted-foreground
- **Responsivo**: Ajustes automáticos por dispositivo

### Espaçamentos
- **Compacto**: gap-2, p-2
- **Normal**: gap-4, p-4
- **Amplo**: gap-6, p-6

## 🔍 Debugging e Troubleshooting

### Problemas Comuns

1. **Erro de build**: Verificar imports e tipos TypeScript
2. **Layout quebrado**: Validar classes Tailwind CSS
3. **Estado não atualiza**: Verificar contexto e hooks
4. **Responsividade**: Testar em diferentes tamanhos de tela

### Logs Úteis
```typescript
// Debug de estado
console.log('Estado atual:', state)

// Debug de responsividade
console.log('Tipo de dispositivo:', deviceType)
```

## 📚 Recursos Adicionais

### Documentação
- [Next.js 14](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Radix UI](https://www.radix-ui.com/docs)
- [React Hook Form](https://react-hook-form.com/)

### Ferramentas
- **Linting**: ESLint configurado
- **Formatação**: Prettier (recomendado)
- **TypeScript**: Tipagem estrita habilitada

---

**Última atualização**: $(date)
**Versão**: 1.0.0
**Desenvolvedor**: Sistema de Fiado Team
