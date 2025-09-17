# Guia de Implementação Firebase - Sistema de Crédito Padaria Moderna

## 📋 Visão Geral

Este documento fornece instruções detalhadas para migrar sua aplicação de sistema de crédito/fiado do localStorage para Firebase, incluindo Firestore, Authentication e implementação de uma aplicação de usuário separada.

## 🎯 Objetivos

1. **Migrar dados** do localStorage para Firestore
2. **Implementar autenticação** real com Firebase Auth
3. **Criar sistema de roles** (caixa/admin)
4. **Desenvolver aplicação de usuário** separada para cadastro
5. **Migrar do Vercel** para Google Cloud Platform (opcional)

---

## 🚀 Fase 1: Configuração do Firebase

### 1.1 Criar Projeto Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Nome: `sistema-credito-padaria-moderna`
4. Habilite Google Analytics (recomendado)
5. Escolha conta do Google Analytics

### 1.2 Configurar Firestore Database

1. No console Firebase, vá em "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Iniciar no modo de teste" (configuraremos regras depois)
4. Escolha localização: `southamerica-east1` (São Paulo)

### 1.3 Configurar Authentication

1. No console Firebase, vá em "Authentication"
2. Clique em "Começar"
3. Na aba "Sign-in method", habilite:
   - **Email/senha**
   - **Telefone** (opcional, para SMS)

### 1.4 Instalar Dependências

```bash
npm install firebase
npm install @firebase/auth
npm install @firebase/firestore
```

### 1.5 Configurar Firebase no Projeto

Crie o arquivo `lib/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "sua-api-key",
  authDomain: "sistema-credito-padaria-moderna.firebaseapp.com",
  projectId: "sistema-credito-padaria-moderna",
  storageBucket: "sistema-credito-padaria-moderna.appspot.com",
  messagingSenderId: "123456789",
  appId: "sua-app-id"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export default app
```

**⚠️ IMPORTANTE:** Adicione as credenciais do Firebase no arquivo `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=sua-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=sistema-credito-padaria-moderna.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=sistema-credito-padaria-moderna
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=sistema-credito-padaria-moderna.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=sua-app-id
```

---

## 🗄️ Fase 2: Estrutura do Firestore

### 2.1 Schema do Banco de Dados

```typescript
// Coleção: users
interface User {
  uid: string
  email: string
  role: 'cashier' | 'admin' | 'client'
  name: string
  phone?: string
  createdAt: Timestamp
  lastLogin: Timestamp
  isActive: boolean
}

// Coleção: clients
interface Client {
  id: string
  name: string
  phone?: string
  address?: string
  balance: number
  createdAt: Timestamp
  lastPurchase: Timestamp
  status: 'active' | 'inactive'
  createdBy: string // uid do usuário que criou
  businessId: string // para multi-tenant
}

// Coleção: transactions
interface Transaction {
  id: string
  clientId: string
  clientName: string
  type: 'purchase' | 'payment'
  amount: number
  description?: string
  createdAt: Timestamp
  createdBy: string // uid do usuário
  businessId: string
}

// Coleção: businesses (para multi-tenant)
interface Business {
  id: string
  name: string
  ownerId: string
  settings: {
    currency: string
    timezone: string
    maxCreditLimit: number
  }
  createdAt: Timestamp
}
```

### 2.2 Regras de Segurança do Firestore

Crie as regras em `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuários podem ler/escrever seus próprios dados
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Clientes - apenas usuários autenticados do mesmo business
    match /clients/{clientId} {
      allow read, write: if request.auth != null && 
        resource.data.businessId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.businessId;
    }
    
    // Transações - apenas usuários autenticados do mesmo business
    match /transactions/{transactionId} {
      allow read, write: if request.auth != null && 
        resource.data.businessId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.businessId;
    }
    
    // Businesses - apenas o owner pode modificar
    match /businesses/{businessId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.ownerId;
    }
  }
}
```

---

## 🔐 Fase 3: Implementação da Autenticação

### 3.1 Criar Hook de Autenticação

Crie `hooks/use-auth.ts`:

```typescript
import { useState, useEffect } from 'react'
import { 
  User, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'

interface AuthUser extends User {
  role?: 'cashier' | 'admin' | 'client'
  businessId?: string
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Buscar dados adicionais do usuário
        const userDoc = await getDoc(doc(db, 'users', user.uid))
        if (userDoc.exists()) {
          const userData = userDoc.data()
          setUser({
            ...user,
            role: userData.role,
            businessId: userData.businessId
          })
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const login = async (email: string, password: string) => {
    const result = await signInWithEmailAndPassword(auth, email, password)
    return result.user
  }

  const logout = async () => {
    await signOut(auth)
  }

  const createUser = async (email: string, password: string, userData: any) => {
    const result = await createUserWithEmailAndPassword(auth, email, password)
    await setDoc(doc(db, 'users', result.user.uid), {
      ...userData,
      createdAt: new Date(),
      lastLogin: new Date(),
      isActive: true
    })
    return result.user
  }

  return {
    user,
    loading,
    login,
    logout,
    createUser
  }
}
```

### 3.2 Atualizar Context de Autenticação

Modifique `contexts/app-context.tsx`:

```typescript
// Adicione no início do arquivo
import { useAuth } from '@/hooks/use-auth'

// Modifique a interface AppState
interface AppState {
  // Remova isAuthenticated e userRole
  // Adicione:
  user: AuthUser | null
  authLoading: boolean
  
  // ... resto das propriedades
}

// Modifique o reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_USER":
      return {
        ...state,
        user: action.payload,
      }
    
    case "SET_AUTH_LOADING":
      return {
        ...state,
        authLoading: action.payload,
      }
    
    // ... outros cases
  }
}

// No AppProvider, use o hook useAuth
export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading, login, logout } = useAuth()
  const [state, dispatch] = useReducer(appReducer, initialState)
  
  // ... resto da implementação
}
```

---

## 📊 Fase 4: Migração do Data Service

### 4.1 Criar Novo Data Service Firebase

Crie `lib/firebase-data-service.ts`:

```typescript
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp 
} from 'firebase/firestore'
import { db } from './firebase'
import type { Client, Transaction, DailyStats } from '@/types'

class FirebaseDataService {
  private getCurrentUser() {
    // Implementar lógica para obter usuário atual
    // Retornar uid e businessId
  }

  // Client Management
  async getClients(): Promise<Client[]> {
    const { businessId } = this.getCurrentUser()
    const clientsRef = collection(db, 'clients')
    const q = query(
      clientsRef, 
      where('businessId', '==', businessId),
      orderBy('name')
    )
    
    const snapshot = await getDocs(q)
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt.toDate().toISOString(),
      lastPurchase: doc.data().lastPurchase.toDate().toISOString(),
    })) as Client[]
  }

  async addClient(clientData: Omit<Client, 'id' | 'createdAt' | 'lastPurchase' | 'balance'>): Promise<Client> {
    const { uid, businessId } = this.getCurrentUser()
    
    const newClient = {
      ...clientData,
      balance: 0,
      createdAt: Timestamp.now(),
      lastPurchase: Timestamp.now(),
      createdBy: uid,
      businessId
    }

    const docRef = await addDoc(collection(db, 'clients'), newClient)
    
    return {
      id: docRef.id,
      ...newClient,
      createdAt: newClient.createdAt.toDate().toISOString(),
      lastPurchase: newClient.lastPurchase.toDate().toISOString(),
    }
  }

  async updateClient(id: string, updates: Partial<Client>): Promise<Client | null> {
    const clientRef = doc(db, 'clients', id)
    const updateData = {
      ...updates,
      updatedAt: Timestamp.now()
    }
    
    await updateDoc(clientRef, updateData)
    
    // Buscar e retornar cliente atualizado
    const clientDoc = await getDoc(clientRef)
    if (clientDoc.exists()) {
      const data = clientDoc.data()
      return {
        id: clientDoc.id,
        ...data,
        createdAt: data.createdAt.toDate().toISOString(),
        lastPurchase: data.lastPurchase.toDate().toISOString(),
      } as Client
    }
    
    return null
  }

  // Transaction Management
  async getTransactions(): Promise<Transaction[]> {
    const { businessId } = this.getCurrentUser()
    const transactionsRef = collection(db, 'transactions')
    const q = query(
      transactionsRef,
      where('businessId', '==', businessId),
      orderBy('createdAt', 'desc')
    )
    
    const snapshot = await getDocs(q)
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt.toDate().toISOString(),
    })) as Transaction[]
  }

  async addTransaction(transactionData: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction> {
    const { uid, businessId } = this.getCurrentUser()
    
    const newTransaction = {
      ...transactionData,
      createdAt: Timestamp.now(),
      createdBy: uid,
      businessId
    }

    const docRef = await addDoc(collection(db, 'transactions'), newTransaction)
    
    // Atualizar saldo do cliente
    await this.updateClientBalance(transactionData.clientId, transactionData.type, transactionData.amount)
    
    return {
      id: docRef.id,
      ...newTransaction,
      createdAt: newTransaction.createdAt.toDate().toISOString(),
    }
  }

  private async updateClientBalance(clientId: string, type: 'purchase' | 'payment', amount: number): Promise<void> {
    const clientRef = doc(db, 'clients', clientId)
    const clientDoc = await getDoc(clientRef)
    
    if (clientDoc.exists()) {
      const currentBalance = clientDoc.data().balance
      const newBalance = type === 'purchase' 
        ? currentBalance + amount 
        : Math.max(0, currentBalance - amount)
      
      await updateDoc(clientRef, {
        balance: newBalance,
        lastPurchase: Timestamp.now()
      })
    }
  }

  // Analytics
  async getDailyStats(days = 30): Promise<DailyStats[]> {
    const { businessId } = this.getCurrentUser()
    const transactionsRef = collection(db, 'transactions')
    
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    
    const q = query(
      transactionsRef,
      where('businessId', '==', businessId),
      where('createdAt', '>=', Timestamp.fromDate(startDate)),
      where('createdAt', '<=', Timestamp.fromDate(endDate)),
      orderBy('createdAt', 'desc')
    )
    
    const snapshot = await getDocs(q)
    const transactions = snapshot.docs.map(doc => ({
      ...doc.data(),
      createdAt: doc.data().createdAt.toDate().toISOString(),
    })) as Transaction[]
    
    // Processar estatísticas diárias
    const stats: { [date: string]: DailyStats } = {}
    
    // Inicializar últimos N dias
    for (let i = 0; i < days; i++) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      stats[dateStr] = {
        date: dateStr,
        totalPurchases: 0,
        totalPayments: 0,
        netAmount: 0,
        transactionCount: 0,
      }
    }
    
    // Agregar transações
    transactions.forEach((transaction) => {
      const date = transaction.createdAt.split('T')[0]
      if (stats[date]) {
        stats[date].transactionCount++
        if (transaction.type === 'purchase') {
          stats[date].totalPurchases += transaction.amount
          stats[date].netAmount += transaction.amount
        } else {
          stats[date].totalPayments += transaction.amount
          stats[date].netAmount -= transaction.amount
        }
      }
    })
    
    return Object.values(stats).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )
  }

  async getTotalBalance(): Promise<number> {
    const clients = await this.getClients()
    return clients.reduce((sum, client) => sum + client.balance, 0)
  }

  async getClientsWithHighDebt(threshold = 500): Promise<Client[]> {
    const clients = await this.getClients()
    return clients.filter(client => client.balance > threshold)
  }

  async getOverdueClients(days = 30): Promise<Client[]> {
    const clients = await this.getClients()
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)
    
    return clients.filter(client => {
      return client.balance > 0 && new Date(client.lastPurchase) < cutoffDate
    })
  }
}

export const firebaseDataService = new FirebaseDataService()
```

### 4.2 Atualizar Context para Usar Firebase

Modifique `contexts/app-context.tsx` para usar o novo serviço:

```typescript
// Substitua a importação
import { firebaseDataService } from '@/lib/firebase-data-service'

// Modifique a função loadData
const loadData = async () => {
  dispatch({ type: "SET_LOADING", payload: true })
  
  try {
    const [clients, transactions, dailyStats] = await Promise.all([
      firebaseDataService.getClients(),
      firebaseDataService.getTransactions(),
      firebaseDataService.getDailyStats(30)
    ])
    
    // Calcular estatísticas
    const totalOpen = await firebaseDataService.getTotalBalance()
    const activeClients = clients.filter(c => c.status === 'active').length
    const overdueClients = (await firebaseDataService.getOverdueClients(30)).length
    const highDebtClients = (await firebaseDataService.getClientsWithHighDebt(500)).length
    
    // Calcular receita mensal
    const thisMonth = new Date()
    const startOfMonth = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1)
    const monthlyTransactions = transactions.filter(t => 
      new Date(t.createdAt) >= startOfMonth
    )
    const monthlyRevenue = monthlyTransactions
      .filter(t => t.type === 'payment')
      .reduce((sum, t) => sum + t.amount, 0)
    
    dispatch({
      type: "LOAD_DATA_SUCCESS",
      payload: {
        clients,
        transactions,
        dailyStats,
        stats: {
          totalOpen,
          activeClients,
          todayAmount: 0, // Calcular baseado nas transações do dia
          overdueClients,
          highDebtClients,
          monthlyRevenue,
        }
      }
    })
  } catch (error) {
    console.error('Erro ao carregar dados:', error)
    dispatch({ type: "SET_ERROR", payload: 'Erro ao carregar dados' })
  } finally {
    dispatch({ type: "SET_LOADING", payload: false })
  }
}
```

---

## 🔄 Fase 5: Sistema de Sincronização em Tempo Real

### 5.1 Criar Hook de Sincronização

Crie `hooks/use-realtime-sync.ts`:

```typescript
import { useEffect, useState } from 'react'
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy 
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuth } from './use-auth'

export function useRealtimeSync() {
  const { user } = useAuth()
  const [isOnline, setIsOnline] = useState(true)
  const [lastSync, setLastSync] = useState<Date | null>(null)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Sincronização em tempo real para clientes
  const useClientsSync = (callback: (clients: any[]) => void) => {
    useEffect(() => {
      if (!user?.businessId) return

      const clientsRef = collection(db, 'clients')
      const q = query(
        clientsRef,
        where('businessId', '==', user.businessId),
        orderBy('name')
      )

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const clients = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate().toISOString(),
          lastPurchase: doc.data().lastPurchase.toDate().toISOString(),
        }))
        
        callback(clients)
        setLastSync(new Date())
      })

      return unsubscribe
    }, [user?.businessId])
  }

  // Sincronização em tempo real para transações
  const useTransactionsSync = (callback: (transactions: any[]) => void) => {
    useEffect(() => {
      if (!user?.businessId) return

      const transactionsRef = collection(db, 'transactions')
      const q = query(
        transactionsRef,
        where('businessId', '==', user.businessId),
        orderBy('createdAt', 'desc')
      )

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const transactions = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate().toISOString(),
        }))
        
        callback(transactions)
        setLastSync(new Date())
      })

      return unsubscribe
    }, [user?.businessId])
  }

  return {
    isOnline,
    lastSync,
    useClientsSync,
    useTransactionsSync
  }
}
```

---

## 👥 Fase 6: Aplicação de Usuário Separada

### 6.1 Estrutura da Aplicação de Usuário

Crie um novo projeto Next.js para a aplicação de usuário:

```bash
npx create-next-app@latest sistema-credito-usuario --typescript --tailwind --app
cd sistema-credito-usuario
```

### 6.2 Funcionalidades da Aplicação de Usuário

**Páginas principais:**
- `/` - Landing page
- `/cadastro` - Cadastro de novos usuários
- `/login` - Login de usuários existentes
- `/perfil` - Perfil do usuário
- `/termos` - Termos de uso
- `/politica-privacidade` - Política de privacidade

### 6.3 Implementação do Cadastro

Crie `app/cadastro/page.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'

export default function CadastroPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    businessName: '',
    acceptTerms: false
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Validar senhas
      if (formData.password !== formData.confirmPassword) {
        throw new Error('Senhas não coincidem')
      }

      // Validar termos
      if (!formData.acceptTerms) {
        throw new Error('Você deve aceitar os termos de uso')
      }

      // Criar usuário
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      )

      // Criar business
      const businessRef = doc(collection(db, 'businesses'))
      await setDoc(businessRef, {
        name: formData.businessName,
        ownerId: userCredential.user.uid,
        settings: {
          currency: 'BRL',
          timezone: 'America/Sao_Paulo',
          maxCreditLimit: 1000
        },
        createdAt: new Date()
      })

      // Criar perfil do usuário
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: 'admin', // Primeiro usuário é admin
        businessId: businessRef.id,
        createdAt: new Date(),
        lastLogin: new Date(),
        isActive: true
      })

      // Redirecionar para aplicação principal
      router.push(`/app?businessId=${businessRef.id}`)
      
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Criar Conta
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Cadastre-se para usar o sistema de crédito
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Campos do formulário */}
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Nome completo"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            
            <input
              type="tel"
              placeholder="Telefone (opcional)"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            
            <input
              type="text"
              placeholder="Nome do estabelecimento"
              value={formData.businessName}
              onChange={(e) => setFormData({...formData, businessName: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            
            <input
              type="password"
              placeholder="Senha"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            
            <input
              type="password"
              placeholder="Confirmar senha"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="acceptTerms"
              checked={formData.acceptTerms}
              onChange={(e) => setFormData({...formData, acceptTerms: e.target.checked})}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="acceptTerms" className="ml-2 block text-sm text-gray-900">
              Aceito os <a href="/termos" className="text-blue-600">termos de uso</a> e 
              <a href="/politica-privacidade" className="text-blue-600"> política de privacidade</a>
            </label>
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Criando conta...' : 'Criar Conta'}
          </button>
        </form>
      </div>
    </div>
  )
}
```

---

## 🚀 Fase 7: Deploy e Configuração

### 7.1 Opção 1: Manter no Vercel (Recomendado)

**Vantagens:**
- Mais simples de configurar
- Deploy automático do GitHub
- CDN global
- Custo-benefício para aplicações pequenas/médias

**Configuração:**
1. Mantenha o `vercel.json` atual
2. Adicione as variáveis de ambiente no Vercel:
   - Vá em Settings > Environment Variables
   - Adicione todas as variáveis do Firebase

### 7.2 Opção 2: Migrar para Google Cloud Platform

**Vantagens:**
- Integração nativa com Firebase
- Melhor performance
- Mais controle sobre infraestrutura

**Configuração:**

1. **Instalar Google Cloud SDK:**
```bash
# Ubuntu/Debian
curl https://sdk.cloud.google.com | bash
exec -l $SHELL

# Configurar projeto
gcloud init
gcloud config set project sistema-credito-padaria-moderna
```

2. **Configurar App Engine:**
```bash
# Criar app.yaml
echo "runtime: nodejs18
env: standard
automatic_scaling:
  min_instances: 1
  max_instances: 10
env_variables:
  NODE_ENV: production" > app.yaml
```

3. **Deploy:**
```bash
npm run build
gcloud app deploy
```

### 7.3 Configuração de Domínio Personalizado

1. **No Firebase Console:**
   - Vá em Hosting
   - Adicione domínio personalizado
   - Configure DNS conforme instruções

2. **No Vercel:**
   - Vá em Settings > Domains
   - Adicione domínio personalizado
   - Configure DNS

---

## 📱 Fase 8: Implementação Mobile (PWA)

### 8.1 Configurar PWA

1. **Instalar dependências:**
```bash
npm install next-pwa
```

2. **Configurar next.config.mjs:**
```javascript
import withPWA from 'next-pwa'

const nextConfig = {
  // ... configurações existentes
}

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development'
})(nextConfig)
```

3. **Criar manifest.json:**
```json
{
  "name": "Sistema de Crédito - Padaria Moderna",
  "short_name": "Crédito Padaria",
  "description": "Sistema de caderneta de crédito para padarias",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000",
  "icons": [
    {
      "src": "/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

---

## 🔧 Fase 9: Migração de Dados Existentes

### 9.1 Script de Migração

Crie `scripts/migrate-data.js`:

```javascript
const { initializeApp } = require('firebase/app')
const { getFirestore, collection, addDoc, Timestamp } = require('firebase/firestore')

const firebaseConfig = {
  // Suas credenciais Firebase
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

async function migrateData() {
  try {
    // Ler dados do localStorage (você precisará exportar manualmente)
    const clients = [
      // Dados dos clientes existentes
    ]
    
    const transactions = [
      // Dados das transações existentes
    ]

    // Migrar clientes
    for (const client of clients) {
      await addDoc(collection(db, 'clients'), {
        ...client,
        createdAt: Timestamp.fromDate(new Date(client.createdAt)),
        lastPurchase: Timestamp.fromDate(new Date(client.lastPurchase)),
        businessId: 'seu-business-id', // ID do seu business
        createdBy: 'seu-user-id' // Seu UID
      })
    }

    // Migrar transações
    for (const transaction of transactions) {
      await addDoc(collection(db, 'transactions'), {
        ...transaction,
        createdAt: Timestamp.fromDate(new Date(transaction.createdAt)),
        businessId: 'seu-business-id',
        createdBy: 'seu-user-id'
      })
    }

    console.log('Migração concluída com sucesso!')
  } catch (error) {
    console.error('Erro na migração:', error)
  }
}

migrateData()
```

---

## 📋 Checklist de Implementação

### ✅ Fase 1: Configuração Firebase
- [ ] Criar projeto Firebase
- [ ] Configurar Firestore
- [ ] Configurar Authentication
- [ ] Instalar dependências
- [ ] Configurar credenciais

### ✅ Fase 2: Estrutura Firestore
- [ ] Definir schema do banco
- [ ] Configurar regras de segurança
- [ ] Criar índices necessários

### ✅ Fase 3: Autenticação
- [ ] Implementar hook useAuth
- [ ] Atualizar context de autenticação
- [ ] Criar sistema de roles

### ✅ Fase 4: Data Service
- [ ] Criar FirebaseDataService
- [ ] Migrar funções do localStorage
- [ ] Atualizar context para usar Firebase

### ✅ Fase 5: Sincronização
- [ ] Implementar sincronização em tempo real
- [ ] Criar hook useRealtimeSync
- [ ] Remover sync-service antigo

### ✅ Fase 6: Aplicação de Usuário
- [ ] Criar projeto separado
- [ ] Implementar cadastro
- [ ] Implementar login
- [ ] Criar páginas de termos

### ✅ Fase 7: Deploy
- [ ] Configurar variáveis de ambiente
- [ ] Fazer deploy da aplicação principal
- [ ] Fazer deploy da aplicação de usuário
- [ ] Configurar domínio personalizado

### ✅ Fase 8: PWA
- [ ] Configurar PWA
- [ ] Criar manifest.json
- [ ] Adicionar ícones
- [ ] Testar instalação

### ✅ Fase 9: Migração
- [ ] Exportar dados existentes
- [ ] Executar script de migração
- [ ] Validar dados migrados
- [ ] Fazer backup

---

## 🚨 Considerações Importantes

### Segurança
1. **Nunca exponha credenciais** no código frontend
2. **Use regras de segurança** rigorosas no Firestore
3. **Implemente validação** tanto no frontend quanto no backend
4. **Use HTTPS** em produção

### Performance
1. **Implemente paginação** para listas grandes
2. **Use índices** apropriados no Firestore
3. **Cache dados** quando possível
4. **Otimize queries** para evitar custos desnecessários

### Custos
1. **Monitore uso** do Firestore
2. **Implemente limites** de leitura/escrita
3. **Use cache** para reduzir chamadas
4. **Configure alertas** de custo no Firebase

### Backup
1. **Configure backup automático** do Firestore
2. **Exporte dados** regularmente
3. **Teste restauração** periodicamente
4. **Mantenha backups** em múltiplas localizações

---

## 📞 Suporte e Manutenção

### Monitoramento
- Use Firebase Analytics para monitorar uso
- Configure alertas de erro no Firebase Console
- Monitore custos mensalmente

### Atualizações
- Mantenha dependências atualizadas
- Teste em ambiente de desenvolvimento antes de produção
- Use versionamento semântico

### Documentação
- Mantenha este guia atualizado
- Documente mudanças importantes
- Crie guias para novos desenvolvedores

---

**🎉 Parabéns! Com este guia, você terá um sistema completo de crédito/fiado com Firebase, autenticação real, sincronização em tempo real e uma aplicação de usuário separada. O sistema será escalável, seguro e fácil de manter.**