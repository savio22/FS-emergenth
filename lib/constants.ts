// App Configuration
export const APP_CONFIG = {
  name: "Sistema- Padaria Moderna",
  version: "1.0.0",
  description: "Sistema completo de caderneta de crédito para padarias",
} as const

// Device Breakpoints
export const BREAKPOINTS = {
  mobile: 768,
  tablet: 1024,
  desktop: 1025,
} as const

// PIN Configuration
export const PINS = {
  cashier: "1234",
  admin: "9999",
} as const

// Business Rules
export const BUSINESS_RULES = {
  highDebtThreshold: 500,
  overdueDays: 30,
  monthlyRevenueTarget: 10000,
  todayAmountMock: 890,
} as const

// UI Configuration
export const UI_CONFIG = {
  // Tablet specific sizes
  tablet: {
    iconSize: {
      primary: "w-16 h-16",
      secondary: "w-12 h-12",
      small: "w-10 h-10",
    },
    textSize: {
      title: "text-4xl",
      subtitle: "text-3xl",
      body: "text-xl",
      small: "text-lg",
    },
    buttonSize: "lg",
    padding: "p-10",
    cardPadding: "p-8",
    height: {
      button: "h-20",
      input: "h-16",
      card: "h-28",
    },
  },
  // Mobile specific sizes
  mobile: {
    iconSize: {
      primary: "w-10 h-10",
      secondary: "w-6 h-6",
      small: "w-4 h-4",
    },
    textSize: {
      title: "text-2xl",
      subtitle: "text-lg",
      body: "text-base",
      small: "text-sm",
    },
    buttonSize: "default",
    padding: "p-4",
    cardPadding: "p-4",
    height: {
      button: "h-12",
      input: "h-12",
      card: "h-20",
    },
  },
  // Desktop specific sizes
  desktop: {
    iconSize: {
      primary: "w-12 h-12",
      secondary: "w-8 h-8",
      small: "w-6 h-6",
    },
    textSize: {
      title: "text-2xl lg:text-3xl",
      subtitle: "text-xl lg:text-2xl",
      body: "text-base",
      small: "text-sm",
    },
    buttonSize: "default",
    padding: "p-6",
    cardPadding: "p-4 lg:p-6",
    height: {
      button: "h-12",
      input: "h-12",
      card: "h-20",
    },
  },
} as const

// Screen Navigation
export const SCREENS = {
  home: "home",
  clientSearch: "client-search",
  numericInput: "numeric-input",
  payment: "payment",
  clients: "clients",
  history: "history",
} as const

// Report Types
export const REPORT_TYPES = [
  {
    id: "transactions",
    name: "Exportar Transações",
    icon: "Download",
    description: "Exportar todas as transações para análise",
  },
  {
    id: "clients",
    name: "Relatório de Clientes",
    icon: "Users",
    description: "Lista completa de clientes e seus débitos",
  },
  {
    id: "monthly",
    name: "Análise Mensal",
    icon: "BarChart3",
    description: "Relatório de performance mensal",
  },
  {
    id: "overdue",
    name: "Clientes em Atraso",
    icon: "AlertTriangle",
    description: "Clientes com pagamentos em atraso",
  },
  {
    id: "daily",
    name: "Relatório Diário",
    icon: "Calendar",
    description: "Movimentação diária do sistema",
  },
  {
    id: "performance",
    name: "Performance",
    icon: "TrendingUp",
    description: "Métricas de performance e crescimento",
  },
] as const

// Client Categories
export const CLIENT_CATEGORIES = [
  { value: "regular", label: "Regular" },
  { value: "vip", label: "VIP" },
  { value: "wholesale", label: "Atacado" },
] as const

// Payment Methods
export const PAYMENT_METHODS = [
  { value: "dinheiro", label: "Dinheiro" },
  { value: "pix", label: "PIX" },
  { value: "cartao_credito", label: "Cartão de Crédito" },
  { value: "cartao_debito", label: "Cartão de Débito" },
  { value: "ticket", label: "Vale/Ticket" },
] as const

// Local Storage Keys
export const STORAGE_KEYS = {
  clients: "crédito_clients",
  transactions: "crédito_transactions",
  settings: "crédito_settings",
} as const

// Chart Configuration
export const CHART_CONFIG = {
  colors: {
    primary: "hsl(var(--primary))",
    secondary: "hsl(var(--secondary))",
    destructive: "hsl(var(--destructive))",
    muted: "hsl(var(--muted-foreground))",
  },
  margins: {
    tablet: { top: 20, right: 40, left: 30, bottom: 10 },
    default: { top: 20, right: 30, left: 20, bottom: 5 },
  },
  heights: {
    tablet: "h-96",
    default: "h-80",
  },
} as const
