"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Eye, ShoppingCart, CreditCard, Phone, MapPin, Calendar } from "lucide-react"
import type { Client, Transaction } from "@/types"
import { dataService } from "@/lib/data-service"

interface ClientDetailModalProps {
  client: Client
  trigger?: React.ReactNode
}

export function ClientDetailModal({ client, trigger }: ClientDetailModalProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (isOpen) {
      const clientTransactions = dataService.getClientTransactions(client.id)
      setTransactions(clientTransactions)
    }
  }, [client.id, isOpen])

  const getTransactionIcon = (type: "purchase" | "payment") => {
    return type === "purchase" ? (
      <ShoppingCart className="w-4 h-4 text-destructive" />
    ) : (
      <CreditCard className="w-4 h-4 text-primary" />
    )
  }

  const getStatusBadge = (balance: number) => {
    if (balance > 500) {
      return <Badge variant="destructive">Alto Débito</Badge>
    } else if (balance > 0) {
      return <Badge variant="secondary">Com Débito</Badge>
    } else {
      return (
        <Badge variant="default" className="bg-primary">
          Quitado
        </Badge>
      )
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="bg-transparent">
            <Eye className="w-4 h-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl text-balance">{client.name}</DialogTitle>
          <DialogDescription>Detalhes do cliente e histórico de transações</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Client Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Informações do Cliente</span>
                {getStatusBadge(client.balance)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  {client.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{client.address}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>Cliente desde {new Date(client.createdAt).toLocaleDateString("pt-BR")}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className={`text-3xl font-bold ${client.balance > 0 ? "text-destructive" : "text-primary"}`}>
                      R$ {client.balance.toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">Saldo atual</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transaction History */}
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Transações</CardTitle>
              <CardDescription>Últimas movimentações do cliente</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                {transactions.length > 0 ? (
                  <div className="space-y-3">
                    {transactions.map((transaction, index) => (
                      <div key={transaction.id}>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-3">
                            {getTransactionIcon(transaction.type)}
                            <div>
                              <div className="font-medium">
                                {transaction.type === "purchase" ? "Compra" : "Pagamento"}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {new Date(transaction.createdAt).toLocaleString("pt-BR")}
                              </div>
                              {transaction.description && (
                                <div className="text-sm text-muted-foreground">{transaction.description}</div>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div
                              className={`font-bold ${
                                transaction.type === "purchase" ? "text-destructive" : "text-primary"
                              }`}
                            >
                              {transaction.type === "purchase" ? "+" : "-"}R$ {transaction.amount.toFixed(2)}
                            </div>
                            <div className="text-xs text-muted-foreground">Por {transaction.createdBy}</div>
                          </div>
                        </div>
                        {index < transactions.length - 1 && <Separator className="my-2" />}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhuma transação encontrada</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">{transactions.length}</div>
                <div className="text-sm text-muted-foreground">Transações</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-destructive">
                  {transactions.filter((t) => t.type === "purchase").length}
                </div>
                <div className="text-sm text-muted-foreground">Compras</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-secondary">
                  {transactions.filter((t) => t.type === "payment").length}
                </div>
                <div className="text-sm text-muted-foreground">Pagamentos</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
