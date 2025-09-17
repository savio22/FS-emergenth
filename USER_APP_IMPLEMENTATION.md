# Implementação da Aplicação de Usuário Separada

## 🎯 Visão Geral

Este documento detalha como criar uma aplicação separada para cadastro e gerenciamento de usuários que se integra com o sistema principal de crédito/fiado.

## 🏗️ Estrutura do Projeto

### 1. Criar Nova Aplicação

```bash
npx create-next-app@latest sistema-credito-usuario --typescript --tailwind --app
cd sistema-credito-usuario
npm install firebase @hookform/resolvers react-hook-form zod
```

### 2. Estrutura de Pastas

```
sistema-credito-usuario/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── cadastro/
│   │   └── page.tsx            # Página de cadastro
│   ├── login/
│   │   └── page.tsx            # Página de login
│   ├── perfil/
│   │   └── page.tsx            # Perfil do usuário
│   ├── termos/
│   │   └── page.tsx            # Termos de uso
│   └── politica-privacidade/
│       └── page.tsx            # Política de privacidade
├── components/
│   ├── ui/                     # Componentes UI
│   ├── forms/                  # Formulários
│   └── layout/                 # Layout components
├── lib/
│   ├── firebase.ts             # Configuração Firebase
│   ├── auth.ts                 # Lógica de autenticação
│   └── validations.ts          # Validações de formulário
└── types/
    └── index.ts                # Tipos TypeScript
```

## 🔐 Implementação da Autenticação

### 1. Configuração Firebase

```typescript
// lib/firebase.ts
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
```

### 2. Hook de Autenticação

```typescript
// lib/auth.ts
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db } from './firebase'

export interface UserProfile {
  uid: string
  name: string
  email: string
  phone?: string
  businessName: string
  businessId: string
  role: 'admin' | 'cashier'
  createdAt: Date
  isActive: boolean
}

export async function createUser(
  email: string, 
  password: string, 
  userData: Omit<UserProfile, 'uid' | 'createdAt' | 'isActive'>
): Promise<User> {
  // Criar usuário no Firebase Auth
  const userCredential = await createUserWithEmailAndPassword(auth, email, password)
  
  // Criar business
  const businessRef = doc(collection(db, 'businesses'))
  await setDoc(businessRef, {
    name: userData.businessName,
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
    ...userData,
    businessId: businessRef.id,
    createdAt: new Date(),
    isActive: true
  })

  return userCredential.user
}

export async function loginUser(email: string, password: string) {
  return await signInWithEmailAndPassword(auth, email, password)
}

export async function logoutUser() {
  return await signOut(auth)
}

export function onAuthStateChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback)
}
```

## 📝 Implementação dos Formulários

### 1. Página de Cadastro

```typescript
// app/cadastro/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createUser } from '@/lib/auth'

const cadastroSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  confirmPassword: z.string(),
  phone: z.string().optional(),
  businessName: z.string().min(2, 'Nome do estabelecimento é obrigatório'),
  acceptTerms: z.boolean().refine(val => val === true, 'Você deve aceitar os termos')
}).refine(data => data.password === data.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword']
})

type CadastroForm = z.infer<typeof cadastroSchema>

export default function CadastroPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const { register, handleSubmit, formState: { errors } } = useForm<CadastroForm>({
    resolver: zodResolver(cadastroSchema)
  })

  const onSubmit = async (data: CadastroForm) => {
    setLoading(true)
    setError('')

    try {
      await createUser(data.email, data.password, {
        name: data.name,
        email: data.email,
        phone: data.phone,
        businessName: data.businessName,
        businessId: '', // Será preenchido na função
        role: 'admin'
      })

      // Redirecionar para aplicação principal
      router.push('/app')
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">
            Criar Conta
          </h2>
          <p className="mt-2 text-center text-gray-600">
            Cadastre-se para usar o sistema de crédito
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nome Completo
            </label>
            <input
              {...register('name')}
              type="text"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              {...register('email')}
              type="email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Telefone (opcional)
            </label>
            <input
              {...register('phone')}
              type="tel"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nome do Estabelecimento
            </label>
            <input
              {...register('businessName')}
              type="text"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.businessName && (
              <p className="mt-1 text-sm text-red-600">{errors.businessName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Senha
            </label>
            <input
              {...register('password')}
              type="password"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Confirmar Senha
            </label>
            <input
              {...register('confirmPassword')}
              type="password"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
            )}
          </div>

          <div className="flex items-center">
            <input
              {...register('acceptTerms')}
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-900">
              Aceito os <a href="/termos" className="text-blue-600 hover:underline">termos de uso</a> e 
              <a href="/politica-privacidade" className="text-blue-600 hover:underline"> política de privacidade</a>
            </label>
          </div>
          {errors.acceptTerms && (
            <p className="text-sm text-red-600">{errors.acceptTerms.message}</p>
          )}

          {error && (
            <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Criando conta...' : 'Criar Conta'}
          </button>
        </form>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Já tem uma conta?{' '}
            <a href="/login" className="font-medium text-blue-600 hover:underline">
              Faça login
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
```

### 2. Página de Login

```typescript
// app/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { loginUser } from '@/lib/auth'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória')
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    setError('')

    try {
      await loginUser(data.email, data.password)
      router.push('/app')
    } catch (error: any) {
      setError('Email ou senha incorretos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">
            Entrar
          </h2>
          <p className="mt-2 text-center text-gray-600">
            Acesse sua conta do sistema de crédito
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              {...register('email')}
              type="email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Senha
            </label>
            <input
              {...register('password')}
              type="password"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Não tem uma conta?{' '}
            <a href="/cadastro" className="font-medium text-blue-600 hover:underline">
              Cadastre-se
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
```

## 📄 Páginas Legais

### 1. Termos de Uso

```typescript
// app/termos/page.tsx
export default function TermosPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Termos de Uso
        </h1>
        
        <div className="bg-white rounded-lg shadow p-8 space-y-6">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              1. Aceitação dos Termos
            </h2>
            <p className="text-gray-700">
              Ao utilizar o Sistema de Crédito Padaria Moderna, você concorda com estes termos de uso.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              2. Uso do Sistema
            </h2>
            <p className="text-gray-700">
              O sistema é destinado exclusivamente para gerenciamento de crédito/fiado em estabelecimentos comerciais.
            </p>
          </section>

          {/* Adicione mais seções conforme necessário */}
        </div>
      </div>
    </div>
  )
}
```

## 🔗 Integração com Aplicação Principal

### 1. Redirecionamento após Login

```typescript
// lib/redirect.ts
export function redirectToMainApp(businessId: string) {
  const mainAppUrl = process.env.NEXT_PUBLIC_MAIN_APP_URL || 'https://sistema-credito.vercel.app'
  window.location.href = `${mainAppUrl}?businessId=${businessId}&auth=true`
}
```

### 2. Middleware de Autenticação

```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth-token')
  
  if (!token && request.nextUrl.pathname.startsWith('/app')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ['/app/:path*']
}
```

## 🚀 Deploy da Aplicação de Usuário

### 1. Configuração Vercel

```json
// vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "installCommand": "npm install",
  "devCommand": "npm run dev",
  "env": {
    "NEXT_PUBLIC_FIREBASE_API_KEY": "@firebase-api-key",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN": "@firebase-auth-domain",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID": "@firebase-project-id",
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET": "@firebase-storage-bucket",
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID": "@firebase-messaging-sender-id",
    "NEXT_PUBLIC_FIREBASE_APP_ID": "@firebase-app-id",
    "NEXT_PUBLIC_MAIN_APP_URL": "@main-app-url"
  }
}
```

### 2. Deploy

```bash
# Conectar ao Vercel
npx vercel

# Deploy
npx vercel --prod
```

## 📱 Responsividade e PWA

### 1. Configurar PWA

```bash
npm install next-pwa
```

### 2. Atualizar next.config.mjs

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

## 🎯 Checklist de Implementação

### ✅ Configuração Inicial
- [ ] Criar projeto Next.js
- [ ] Instalar dependências
- [ ] Configurar Firebase
- [ ] Configurar estrutura de pastas

### ✅ Autenticação
- [ ] Implementar hook de autenticação
- [ ] Criar funções de login/cadastro
- [ ] Configurar middleware de autenticação

### ✅ Formulários
- [ ] Implementar página de cadastro
- [ ] Implementar página de login
- [ ] Adicionar validações
- [ ] Configurar tratamento de erros

### ✅ Páginas Legais
- [ ] Criar página de termos de uso
- [ ] Criar página de política de privacidade
- [ ] Adicionar links nos formulários

### ✅ Integração
- [ ] Configurar redirecionamento
- [ ] Testar fluxo completo
- [ ] Configurar variáveis de ambiente

### ✅ Deploy
- [ ] Configurar Vercel
- [ ] Fazer deploy
- [ ] Configurar domínio personalizado
- [ ] Testar em produção

---

**🎉 Com esta implementação, você terá uma aplicação de usuário completa e separada que se integra perfeitamente com seu sistema principal de crédito/fiado!**