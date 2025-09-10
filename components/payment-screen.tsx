"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { CheckCircle, CreditCard, Banknote, Smartphone, Ticket, ArrowLeft, Search } from "lucide-react"

interface Client {
  id: string
  name: string
  balance: number
  lastPurchase: string
}

interface PaymentScreenProps {
  clients: Client[]
  onPaymentConfirm: (client: Client, paymentMethod: string, amount?: number) => void
}

type PaymentMethod = "dinheiro" | "pix" | "cartao_credito" | "cartao_debito" | "ticket"

export function PaymentScreen({ clients, onPaymentConfirm }: PaymentScreenProps) {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null)
  const [partialAmount, setPartialAmount] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedLetter, setSelectedLetter] = useState("")

  const paymentMethods = [
    { id: "dinheiro" as PaymentMethod, label: "Dinheiro", icon: Banknote, color: "bg-green-500" },
    { id: "pix" as PaymentMethod, label: "PIX", icon: Smartphone, color: "bg-blue-500" },
    { id: "cartao_credito" as PaymentMethod, label: "Cartão Crédito", icon: CreditCard, color: "bg-purple-500" },
    { id: "cartao_debito" as PaymentMethod, label: "Cartão Débito", icon: CreditCard, color: "bg-orange-500" },
    { id: "ticket" as PaymentMethod, label: "Ticket/Vale", icon: Ticket, color: "bg-yellow-500" },
  ]

  const handleClientSelect = (client: Client) => {
    setSelectedClient(client)
    setSelectedPaymentMethod(null)
    setPartialAmount("")
  }

  const handlePaymentConfirm = () => {
    if (!selectedClient || !selectedPaymentMethod) return

    const amount = partialAmount ? Number.parseFloat(partialAmount.replace(",", ".")) : selectedClient.balance
    onPaymentConfirm(selectedClient, selectedPaymentMethod, amount)

    // Reset state
    setSelectedClient(null)
    setSelectedPaymentMethod(null)
    setPartialAmount("")
  }

  const handlePartialAmountChange = (value: string) => {
    // Only allow numbers and comma
    const cleanValue = value.replace(/[^\d,]/g, "")
    setPartialAmount(cleanValue)
  }

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")

  const filteredClients = clients.filter((client) => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLetter = selectedLetter === "" || client.name.toUpperCase().startsWith(selectedLetter)
    return matchesSearch && matchesLetter
  })

  if (selectedClient && !selectedPaymentMethod) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => setSelectedClient(null)} size="lg">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-balance">Forma de Pagamento</h2>
            <p className="text-muted-foreground text-pretty">
              Cliente: {selectedClient.name} - R$ {selectedClient.balance.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paymentMethods.map((method) => {
            const Icon = method.icon
            return (
              <Card
                key={method.id}
                className="hover:shadow-lg transition-all cursor-pointer border-2 hover:border-primary/40"
                onClick={() => setSelectedPaymentMethod(method.id)}
              >
                <CardContent className="p-6 text-center">
                  <div
                    className={`w-16 h-16 ${method.color} rounded-full flex items-center justify-center mx-auto mb-4`}
                  >
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold">{method.label}</h3>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  if (selectedClient && selectedPaymentMethod) {
    const selectedMethod = paymentMethods.find((m) => m.id === selectedPaymentMethod)
    const Icon = selectedMethod?.icon || CheckCircle

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => setSelectedPaymentMethod(null)} size="lg">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-balance">Confirmar Pagamento</h2>
            <p className="text-muted-foreground text-pretty">
              {selectedClient.name} - {selectedMethod?.label}
            </p>
          </div>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div
              className={`w-20 h-20 ${selectedMethod?.color} rounded-full flex items-center justify-center mx-auto mb-4`}
            >
              <Icon className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl">{selectedMethod?.label}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-2">Total em aberto</div>
              <div className="text-4xl font-bold text-destructive mb-4">R$ {selectedClient.balance.toFixed(2)}</div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                <Button
                  variant={!partialAmount ? "default" : "outline"}
                  className="flex-1 h-14"
                  onClick={() => setPartialAmount("")}
                >
                  Pagamento Total
                </Button>
                <Button
                  variant={partialAmount ? "default" : "outline"}
                  className="flex-1 h-14"
                  onClick={() => setPartialAmount(" ")}
                >
                  Pagamento Parcial
                </Button>
              </div>

              {partialAmount !== "" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Valor do pagamento parcial</label>
                  <input
                    type="text"
                    className="w-full p-4 text-2xl text-center border rounded-lg"
                    placeholder="Digite o valor..."
                    value={partialAmount}
                    onChange={(e) => handlePartialAmountChange(e.target.value)}
                    autoFocus
                  />
                </div>
              )}
            </div>

            <Button
              size="lg"
              onClick={handlePaymentConfirm}
              disabled={
                partialAmount !== "" && (!partialAmount || Number.parseFloat(partialAmount.replace(",", ".")) <= 0)
              }
              className="w-full h-16 text-xl font-bold"
            >
              <CheckCircle className="w-6 h-6 mr-2" />
              Confirmar Pagamento
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-balance mb-2">Receber Pagamentos</h2>
        <p className="text-lg text-muted-foreground text-pretty">Clientes com débitos em aberto</p>
      </div>

      {/* Search and Filter Section */}
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            placeholder="Buscar cliente por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-12 text-lg"
          />
        </div>

        {/* Alphabet Filter */}
        <div className="grid grid-cols-6 md:grid-cols-13 gap-2">
          <Button
            variant={selectedLetter === "" ? "default" : "outline"}
            onClick={() => setSelectedLetter("")}
            className="h-10 text-sm"
          >
            Todos
          </Button>
          {alphabet.map((letter) => (
            <Button
              key={letter}
              variant={selectedLetter === letter ? "default" : "outline"}
              onClick={() => setSelectedLetter(letter)}
              className="h-10 text-sm"
            >
              {letter}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:gap-4 max-h-[60vh] overflow-y-auto">
        {filteredClients.map((client) => (
          <Card
            key={client.id}
            className="hover:shadow-lg transition-all cursor-pointer border-2 hover:border-primary/40"
          >
            <CardContent className="p-4 lg:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex-1">
                  <h3 className="font-bold text-lg lg:text-xl mb-1">{client.name}</h3>
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <span>Última compra: {new Date(client.lastPurchase).toLocaleDateString("pt-BR")}</span>
                    <Badge
                      variant={client.balance > 500 ? "destructive" : client.balance > 200 ? "secondary" : "outline"}
                    >
                      {client.balance > 500 ? "Alto débito" : client.balance > 200 ? "Débito médio" : "Débito baixo"}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-2xl lg:text-3xl font-bold text-destructive">
                      R$ {client.balance.toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground">Total em aberto</div>
                  </div>
                  <Button
                    size="lg"
                    onClick={() => handleClientSelect(client)}
                    className="flex items-center gap-2 h-12 px-6 text-base font-semibold"
                  >
                    <CreditCard className="w-5 h-5" />
                    Receber
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredClients.length === 0 && clients.length > 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-bold mb-2">Nenhum cliente encontrado</h3>
          <p className="text-base">Tente ajustar os filtros de busca.</p>
        </div>
      )}

      {clients.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <CheckCircle className="w-20 h-20 mx-auto mb-6 text-primary" />
          <h3 className="text-2xl font-bold mb-4">Todos os pagamentos em dia!</h3>
          <p className="text-lg">Não há clientes com débitos pendentes no momento.</p>
        </div>
      )}
    </div>
  )
}
