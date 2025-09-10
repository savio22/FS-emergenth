"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, ShoppingCart, CreditCard, Filter } from "lucide-react"
import type { Transaction } from "@/types"
import { dataService } from "@/lib/data-service"

export function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<"all" | "purchase" | "payment">("all")

  useEffect(() => {
    const allTransactions = dataService.getTransactions()
    setTransactions(allTransactions)
    setFilteredTransactions(allTransactions)
  }, [])

  useEffect(() => {
    let filtered = transactions

    // Filter by search term (client name)
    if (searchTerm) {
      filtered = filtered.filter((t) => t.clientName.toLowerCase().includes(searchTerm.toLowerCase()))
    }

    // Filter by type
    if (typeFilter !== "all") {
      filtered = filtered.filter((t) => t.type === typeFilter)
    }

    setFilteredTransactions(filtered)
  }, [transactions, searchTerm, typeFilter])

  const getTransactionIcon = (type: "purchase" | "payment") => {
    return type === "purchase" ? (
      <ShoppingCart className="w-4 h-4 text-destructive" />
    ) : (
      <CreditCard className="w-4 h-4 text-primary" />
    )
  }

  const getTransactionBadge = (type: "purchase" | "payment") => {
    return type === "purchase" ? (
      <Badge variant="destructive">Compra</Badge>
    ) : (
      <Badge variant="default" className="bg-primary">
        Pagamento
      </Badge>
    )
  }

  const totalPurchases = filteredTransactions.filter((t) => t.type === "purchase").reduce((sum, t) => sum + t.amount, 0)

  const totalPayments = filteredTransactions.filter((t) => t.type === "payment").reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar por cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={typeFilter === "all" ? "default" : "outline"}
                onClick={() => setTypeFilter("all")}
                size="sm"
                className="bg-transparent"
              >
                <Filter className="w-4 h-4 mr-2" />
                Todas
              </Button>
              <Button
                variant={typeFilter === "purchase" ? "default" : "outline"}
                onClick={() => setTypeFilter("purchase")}
                size="sm"
                className="bg-transparent"
              >
                Compras
              </Button>
              <Button
                variant={typeFilter === "payment" ? "default" : "outline"}
                onClick={() => setTypeFilter("payment")}
                size="sm"
                className="bg-transparent"
              >
                Pagamentos
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{filteredTransactions.length}</div>
            <div className="text-sm text-muted-foreground">Total Transações</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-destructive">R$ {totalPurchases.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Total Compras</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-secondary">R$ {totalPayments.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Total Pagamentos</div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Transações</CardTitle>
          <CardDescription>{filteredTransactions.length} transação(ões) encontrada(s)</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            {filteredTransactions.length > 0 ? (
              <div className="space-y-3">
                {filteredTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {getTransactionIcon(transaction.type)}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{transaction.clientName}</span>
                          {getTransactionBadge(transaction.type)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(transaction.createdAt).toLocaleString("pt-BR")}
                        </div>
                        {transaction.description && (
                          <div className="text-sm text-muted-foreground mt-1">{transaction.description}</div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-lg font-bold ${
                          transaction.type === "purchase" ? "text-destructive" : "text-primary"
                        }`}
                      >
                        {transaction.type === "purchase" ? "+" : "-"}R$ {transaction.amount.toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">Por {transaction.createdBy}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">Nenhuma transação encontrada</h3>
                <p>Tente ajustar os filtros para ver mais resultados.</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
