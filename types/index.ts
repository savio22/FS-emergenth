export interface Client {
  id: string
  name: string
  phone?: string
  address?: string
  balance: number
  createdAt: string
  lastPurchase: string
  status: "active" | "inactive"
}

export interface Transaction {
  id: string
  clientId: string
  clientName: string
  type: "purchase" | "payment"
  amount: number
  description?: string
  createdAt: string
  createdBy: string // cashier or admin
}

export interface DailyStats {
  date: string
  totalPurchases: number
  totalPayments: number
  netAmount: number
  transactionCount: number
}
