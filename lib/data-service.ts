"use client"

import type { Client, Transaction, DailyStats } from "@/types"
import { syncService } from "@/lib/sync-service"

class DataService {
  private readonly CLIENTS_KEY = "crédito_clients"
  private readonly TRANSACTIONS_KEY = "crédito_transactions"

  // Client Management
  getClients(): Client[] {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(this.CLIENTS_KEY)
    return stored ? JSON.parse(stored) : this.getDefaultClients()
  }

  saveClients(clients: Client[]): void {
    if (typeof window === "undefined") return
    localStorage.setItem(this.CLIENTS_KEY, JSON.stringify(clients))
  }

  addClient(clientData: Omit<Client, "id" | "createdAt" | "lastPurchase" | "balance">): Client {
    const clients = this.getClients()
    const newClient: Client = {
      ...clientData,
      id: this.generateId(),
      balance: 0,
      createdAt: new Date().toISOString(),
      lastPurchase: new Date().toISOString(),
    }
    clients.push(newClient)
    this.saveClients(clients)

    syncService.addToSyncQueue("client_create", newClient)

    return newClient
  }

  updateClient(id: string, updates: Partial<Client>): Client | null {
    const clients = this.getClients()
    const index = clients.findIndex((c) => c.id === id)
    if (index === -1) return null

    clients[index] = { ...clients[index], ...updates }
    this.saveClients(clients)

    syncService.addToSyncQueue("client_update", clients[index])

    return clients[index]
  }

  getClientById(id: string): Client | null {
    return this.getClients().find((c) => c.id === id) || null
  }

  // Transaction Management
  getTransactions(): Transaction[] {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(this.TRANSACTIONS_KEY)
    return stored ? JSON.parse(stored) : []
  }

  saveTransactions(transactions: Transaction[]): void {
    if (typeof window === "undefined") return
    localStorage.setItem(this.TRANSACTIONS_KEY, JSON.stringify(transactions))
  }

  addTransaction(transactionData: Omit<Transaction, "id" | "createdAt">): Transaction {
    const transactions = this.getTransactions()
    const newTransaction: Transaction = {
      ...transactionData,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    }

    transactions.push(newTransaction)
    this.saveTransactions(transactions)

    // Update client balance
    this.updateClientBalance(transactionData.clientId, transactionData.type, transactionData.amount)

    syncService.addToSyncQueue("transaction_create", newTransaction)

    return newTransaction
  }

  getClientTransactions(clientId: string): Transaction[] {
    return this.getTransactions()
      .filter((t) => t.clientId === clientId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  private updateClientBalance(clientId: string, type: "purchase" | "payment", amount: number): void {
    const clients = this.getClients()
    const clientIndex = clients.findIndex((c) => c.id === clientId)
    if (clientIndex === -1) return

    const client = clients[clientIndex]
    if (type === "purchase") {
      client.balance += amount
    } else if (type === "payment") {
      client.balance = Math.max(0, client.balance - amount)
    }
    client.lastPurchase = new Date().toISOString()

    this.saveClients(clients)

    syncService.addToSyncQueue("client_update", client)
  }

  // Analytics
  getDailyStats(days = 30): DailyStats[] {
    const transactions = this.getTransactions()
    const stats: { [date: string]: DailyStats } = {}

    // Initialize last N days
    for (let i = 0; i < days; i++) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      stats[dateStr] = {
        date: dateStr,
        totalPurchases: 0,
        totalPayments: 0,
        netAmount: 0,
        transactionCount: 0,
      }
    }

    // Aggregate transactions
    transactions.forEach((transaction) => {
      const date = transaction.createdAt.split("T")[0]
      if (stats[date]) {
        stats[date].transactionCount++
        if (transaction.type === "purchase") {
          stats[date].totalPurchases += transaction.amount
          stats[date].netAmount += transaction.amount
        } else {
          stats[date].totalPayments += transaction.amount
          stats[date].netAmount -= transaction.amount
        }
      }
    })

    return Object.values(stats).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  getTotalBalance(): number {
    return this.getClients().reduce((sum, client) => sum + client.balance, 0)
  }

  getClientsWithHighDebt(threshold = 500): Client[] {
    return this.getClients().filter((client) => client.balance > threshold)
  }

  getOverdueClients(days = 30): Client[] {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)

    return this.getClients().filter((client) => {
      return client.balance > 0 && new Date(client.lastPurchase) < cutoffDate
    })
  }

  // Utility methods
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  private getDefaultClients(): Client[] {
    const defaultClients: Client[] = [
      {
        id: "1",
        name: "Maria Silva",
        phone: "(11) 99999-1111",
        balance: 125.5,
        createdAt: "2024-01-01T00:00:00.000Z",
        lastPurchase: "2024-01-15T00:00:00.000Z",
        status: "active",
      },
      {
        id: "2",
        name: "João Santos",
        phone: "(11) 99999-2222",
        balance: 89.3,
        createdAt: "2024-01-02T00:00:00.000Z",
        lastPurchase: "2024-01-14T00:00:00.000Z",
        status: "active",
      },
      {
        id: "3",
        name: "Ana Costa",
        balance: 234.8,
        createdAt: "2024-01-03T00:00:00.000Z",
        lastPurchase: "2024-01-13T00:00:00.000Z",
        status: "active",
      },
      {
        id: "4",
        name: "Pedro Lima",
        phone: "(11) 99999-4444",
        balance: 567.2,
        createdAt: "2024-01-04T00:00:00.000Z",
        lastPurchase: "2024-01-12T00:00:00.000Z",
        status: "active",
      },
      {
        id: "5",
        name: "Carla Oliveira",
        balance: 45.9,
        createdAt: "2024-01-05T00:00:00.000Z",
        lastPurchase: "2024-01-11T00:00:00.000Z",
        status: "active",
      },
    ]

    this.saveClients(defaultClients)
    return defaultClients
  }

  // Export data for reports
  exportTransactions(startDate?: string, endDate?: string): Transaction[] {
    let transactions = this.getTransactions()

    if (startDate) {
      transactions = transactions.filter((t) => t.createdAt >= startDate)
    }
    if (endDate) {
      transactions = transactions.filter((t) => t.createdAt <= endDate)
    }

    return transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  exportClients(): Client[] {
    return this.getClients().sort((a, b) => a.name.localeCompare(b.name))
  }
}

export const dataService = new DataService()
