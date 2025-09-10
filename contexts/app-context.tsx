"use client"

import React, { createContext, useContext, useReducer, useEffect } from "react"
import { useDevice } from "@/hooks/use-device"
import { dataService } from "@/lib/data-service"
import type { Client, Transaction, DailyStats } from "@/types"

// Types
export type UserRole = "cashier" | "admin"
export type Screen = "home" | "client-search" | "numeric-input" | "payment" | "clients" | "history"

interface AppState {
  // Authentication
  isAuthenticated: boolean
  userRole: UserRole
  
  // Navigation
  currentScreen: Screen
  
  // Data
  clients: Client[]
  transactions: Transaction[]
  dailyStats: DailyStats[]
  
  // UI State
  selectedClient: Client | null
  purchaseAmount: string
  
  // Stats
  stats: {
    totalOpen: number
    activeClients: number
    todayAmount: number
    overdueClients: number
    highDebtClients: number
    monthlyRevenue: number
  }
  
  // Loading states
  isLoading: boolean
}

type AppAction =
  | { type: "LOGIN"; payload: { role: UserRole } }
  | { type: "LOGOUT" }
  | { type: "SET_SCREEN"; payload: Screen }
  | { type: "SET_SELECTED_CLIENT"; payload: Client | null }
  | { type: "SET_PURCHASE_AMOUNT"; payload: string }
  | { type: "LOAD_DATA" }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "ADD_CLIENT"; payload: Client }
  | { type: "UPDATE_CLIENT"; payload: Client }
  | { type: "ADD_TRANSACTION"; payload: Transaction }

// Função para carregar estado inicial do localStorage
const getInitialState = (): AppState => {
  if (typeof window === "undefined") {
    return {
      isAuthenticated: false,
      userRole: "cashier",
      currentScreen: "home",
      clients: [],
      transactions: [],
      dailyStats: [],
      selectedClient: null,
      purchaseAmount: "",
      stats: {
        totalOpen: 0,
        activeClients: 0,
        todayAmount: 0,
        overdueClients: 0,
        highDebtClients: 0,
        monthlyRevenue: 0,
      },
      isLoading: false,
    }
  }

  try {
    const savedAuth = localStorage.getItem("padaria-moderna-auth")
    if (savedAuth) {
      const { isAuthenticated, userRole, timestamp } = JSON.parse(savedAuth)
      
      // Verificar se a sessão não expirou (24 horas)
      const sessionExpiry = 24 * 60 * 60 * 1000 // 24 horas em millisegundos
      const isSessionValid = timestamp && (Date.now() - timestamp) < sessionExpiry
      
      if (isAuthenticated && isSessionValid) {
        return {
          isAuthenticated: true,
          userRole: userRole || "cashier",
          currentScreen: "home",
          clients: [],
          transactions: [],
          dailyStats: [],
          selectedClient: null,
          purchaseAmount: "",
          stats: {
            totalOpen: 0,
            activeClients: 0,
            todayAmount: 0,
            overdueClients: 0,
            highDebtClients: 0,
            monthlyRevenue: 0,
          },
          isLoading: false,
        }
      } else {
        // Sessão expirada, limpar localStorage
        localStorage.removeItem("padaria-moderna-auth")
      }
    }
  } catch (error) {
    console.error("Erro ao carregar estado de autenticação:", error)
    // Em caso de erro, limpar localStorage
    localStorage.removeItem("padaria-moderna-auth")
  }

  return {
    isAuthenticated: false,
    userRole: "cashier",
    currentScreen: "home",
    clients: [],
    transactions: [],
    dailyStats: [],
    selectedClient: null,
    purchaseAmount: "",
    stats: {
      totalOpen: 0,
      activeClients: 0,
      todayAmount: 0,
      overdueClients: 0,
      highDebtClients: 0,
      monthlyRevenue: 0,
    },
    isLoading: false,
  }
}

const initialState: AppState = getInitialState()

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "LOGIN":
      return {
        ...state,
        isAuthenticated: true,
        userRole: action.payload.role,
      }
    
    case "LOGOUT":
      return {
        ...initialState,
        isAuthenticated: false,
      }
    
    case "SET_SCREEN":
      return {
        ...state,
        currentScreen: action.payload,
      }
    
    case "SET_SELECTED_CLIENT":
      return {
        ...state,
        selectedClient: action.payload,
      }
    
    case "SET_PURCHASE_AMOUNT":
      return {
        ...state,
        purchaseAmount: action.payload,
      }
    
    case "LOAD_DATA":
      const clients = dataService.getClients()
      const transactions = dataService.getTransactions()
      const dailyStats = dataService.getDailyStats(30)
      
      // Calculate stats
      const totalOpen = dataService.getTotalBalance()
      const activeClients = clients.filter((c) => c.status === "active").length
      const overdueClients = dataService.getOverdueClients(30).length
      const highDebtClients = dataService.getClientsWithHighDebt(500).length
      
      // Calculate monthly revenue
      const thisMonth = new Date()
      const startOfMonth = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1).toISOString()
      const monthlyTransactions = dataService.exportTransactions(startOfMonth)
      const monthlyRevenue = monthlyTransactions
        .filter((t) => t.type === "payment")
        .reduce((sum, t) => sum + t.amount, 0)
      
      // Calculate today's amount (mock for now)
      const todayAmount = 890
      
      return {
        ...state,
        clients,
        transactions,
        dailyStats,
        stats: {
          totalOpen,
          activeClients,
          todayAmount,
          overdueClients,
          highDebtClients,
          monthlyRevenue,
        },
      }
    
    case "SET_LOADING":
      return {
        ...state,
        isLoading: action.payload,
      }
    
    case "ADD_CLIENT":
      return {
        ...state,
        clients: [...state.clients, action.payload],
      }
    
    case "UPDATE_CLIENT":
      return {
        ...state,
        clients: state.clients.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      }
    
    case "ADD_TRANSACTION":
      return {
        ...state,
        transactions: [...state.transactions, action.payload],
      }
    
    default:
      return state
  }
}

interface AppContextType {
  state: AppState
  dispatch: React.Dispatch<AppAction>
  deviceType: "mobile" | "tablet" | "desktop"
  
  // Actions
  login: (role: UserRole) => void
  logout: () => void
  setScreen: (screen: Screen) => void
  navigateToScreen: (screen: Screen) => void
  setSelectedClient: (client: Client | null) => void
  setPurchaseAmount: (amount: string) => void
  loadData: () => void
  addClient: (clientData: Omit<Client, "id" | "createdAt" | "lastPurchase" | "balance">) => Client
  updateClient: (id: string, updates: Partial<Client>) => Client | null
  addTransaction: (transactionData: Omit<Transaction, "id" | "createdAt">) => Transaction
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const { type: deviceType } = useDevice()

  // Load initial data
  useEffect(() => {
    if (state.isAuthenticated) {
      loadData()
    }
  }, [state.isAuthenticated])

  // Actions
  const login = (role: UserRole) => {
    dispatch({ type: "LOGIN", payload: { role } })
    // Salvar estado de autenticação no localStorage
    try {
      localStorage.setItem("padaria-moderna-auth", JSON.stringify({
        isAuthenticated: true,
        userRole: role,
        timestamp: Date.now()
      }))
    } catch (error) {
      console.error("Erro ao salvar estado de autenticação:", error)
    }
  }

  const logout = () => {
    dispatch({ type: "LOGOUT" })
    // Limpar estado de autenticação do localStorage
    try {
      localStorage.removeItem("padaria-moderna-auth")
    } catch (error) {
      console.error("Erro ao limpar estado de autenticação:", error)
    }
  }

  const setScreen = (screen: Screen) => {
    dispatch({ type: "SET_SCREEN", payload: screen })
  }

  const navigateToScreen = (screen: Screen) => {
    dispatch({ type: "SET_SCREEN", payload: screen })
  }

  const setSelectedClient = (client: Client | null) => {
    dispatch({ type: "SET_SELECTED_CLIENT", payload: client })
  }

  const setPurchaseAmount = (amount: string) => {
    dispatch({ type: "SET_PURCHASE_AMOUNT", payload: amount })
  }

  const loadData = () => {
    dispatch({ type: "LOAD_DATA" })
  }

  const addClient = (clientData: Omit<Client, "id" | "createdAt" | "lastPurchase" | "balance">) => {
    const newClient = dataService.addClient(clientData)
    dispatch({ type: "ADD_CLIENT", payload: newClient })
    return newClient
  }

  const updateClient = (id: string, updates: Partial<Client>) => {
    const updatedClient = dataService.updateClient(id, updates)
    if (updatedClient) {
      dispatch({ type: "UPDATE_CLIENT", payload: updatedClient })
    }
    return updatedClient
  }

  const addTransaction = (transactionData: Omit<Transaction, "id" | "createdAt">) => {
    const newTransaction = dataService.addTransaction(transactionData)
    dispatch({ type: "ADD_TRANSACTION", payload: newTransaction })
    // Reload data to update stats
    loadData()
    return newTransaction
  }

  const value: AppContextType = {
    state,
    dispatch,
    deviceType,
    login,
    logout,
    setScreen,
    navigateToScreen,
    setSelectedClient,
    setPurchaseAmount,
    loadData,
    addClient,
    updateClient,
    addTransaction,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
