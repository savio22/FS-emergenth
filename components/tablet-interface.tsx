"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { NumericKeypad } from "@/components/numeric-keypad"
import { ClientSearch } from "@/components/client-search"
import { PaymentScreen } from "@/components/payment-screen"
import { ClientsScreen } from "@/components/clients-screen"
import { SyncStatusIndicator } from "@/components/sync-status-indicator"
import { AppHeader } from "@/components/ui/app-header"
import { HomeScreen } from "@/components/screens/home-screen"
import { useApp } from "@/contexts/app-context"
import { useAppActions } from "@/hooks/use-app-actions"
import { useResponsiveStyles } from "@/hooks/use-responsive-styles"

interface TabletInterfaceProps {
  onLogout: () => void
}

export function TabletInterface({ onLogout }: TabletInterfaceProps) {
  const { state } = useApp()
  const { handleClientSelect, handleAmountConfirm, handlePaymentConfirm, goBack } = useAppActions()
  const { getButtonSize } = useResponsiveStyles()

  // Home Screen
  if (state.currentScreen === "home") {
    return <HomeScreen onLogout={onLogout} />
  }

  // Client Search Screen (for adding purchases)
  if (state.currentScreen === "client-search") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <div className="max-w-6xl mx-auto">
          <AppHeader 
            title="Selecionar Cliente" 
            subtitle="Escolha o cliente para anotar a compra" 
            onLogout={onLogout}
          />
          <div className="flex items-center gap-4 mb-6 lg:mb-8">
            <Button variant="outline" onClick={goBack} size={getButtonSize() as any}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </div>

          <ClientSearch clients={state.clients} onClientSelect={handleClientSelect} showBalance={false} />
        </div>
      </div>
    )
  }

  // Numeric Input Screen
  if (state.currentScreen === "numeric-input" && state.selectedClient) {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <div className="max-w-3xl mx-auto">
          <AppHeader 
            title="Valor da Compra" 
            subtitle={`Cliente: ${state.selectedClient.name}`} 
            onLogout={onLogout}
          />
          <div className="flex items-center gap-4 mb-6 lg:mb-8">
            <Button variant="outline" onClick={goBack} size={getButtonSize() as any}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </div>

          <NumericKeypad onConfirm={handleAmountConfirm} title="Digite o valor da compra" />
        </div>
      </div>
    )
  }

  // Payment Screen
  if (state.currentScreen === "payment") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <div className="max-w-6xl mx-auto">
          <AppHeader 
            title="Pagamento Mensal" 
            subtitle="Selecione o cliente para receber o pagamento" 
            onLogout={onLogout}
          />
          <div className="flex items-center gap-4 mb-6 lg:mb-8">
            <Button variant="outline" onClick={goBack} size={getButtonSize() as any}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </div>

          <PaymentScreen clients={state.clients.filter((c) => c.balance > 0)} onPaymentConfirm={handlePaymentConfirm} />
        </div>
      </div>
    )
  }

  // Clients Screen
  if (state.currentScreen === "clients") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <div className="max-w-6xl mx-auto">
          <AppHeader 
            title="Gerenciar Clientes" 
            subtitle="Lista completa de clientes" 
            onLogout={onLogout}
          />
          <div className="flex items-center gap-4 mb-6 lg:mb-8">
            <Button variant="outline" onClick={goBack} size={getButtonSize() as any}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </div>

          <ClientsScreen clients={state.clients} onDataChange={() => {}} />
        </div>
      </div>
    )
  }

  // History Screen
  if (state.currentScreen === "history") {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <div className="max-w-6xl mx-auto">
          <AppHeader 
            title="Histórico de Compras" 
            subtitle="Últimas transações registradas" 
            onLogout={onLogout}
          />
          <div className="flex items-center gap-4 mb-6 lg:mb-8">
            <Button variant="outline" onClick={goBack} size={getButtonSize() as any}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </div>

          <div className="text-center text-muted-foreground">
            <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Histórico de transações será implementado</p>
          </div>
        </div>
      </div>
    )
  }

  return null
}
