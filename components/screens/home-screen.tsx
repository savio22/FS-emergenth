"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ActionCard } from "@/components/ui/action-card"
import { AppHeader } from "@/components/ui/app-header"
import { useApp } from "@/contexts/app-context"
import { useResponsiveStyles } from "@/hooks/use-responsive-styles"
import { ShoppingCart, CreditCard, Users, History, Edit, X, AlertCircle, CheckCircle } from "lucide-react"

interface HomeScreenProps {
  onLogout: () => void
}

export function HomeScreen({ onLogout }: HomeScreenProps) {
  const { state, navigateToScreen } = useApp()
  const { isTablet, getGridCols } = useResponsiveStyles()
  const [showCorrectModal, setShowCorrectModal] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)

  const handleCorrectValue = () => {
    setShowCorrectModal(true)
    // Implementar funcionalidade de correção
    setTimeout(() => {
      setShowCorrectModal(false)
    }, 2000)
  }

  const handleCancelPurchase = () => {
    setShowCancelModal(true)
    // Implementar funcionalidade de cancelamento
    setTimeout(() => {
      setShowCancelModal(false)
    }, 2000)
  }

  return (
    <div className="min-h-screen relative overflow-hidden p-3 sm:p-4 lg:p-6">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-white to-emerald-50/30" />
        <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-r from-green-200/20 to-emerald-200/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-48 h-48 bg-gradient-to-r from-lime-200/20 to-green-300/20 rounded-full blur-2xl animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <AppHeader 
          title="Caixa - Padaria Moderna" 
          subtitle="Sistema de Crédito Inteligente" 
          onLogout={onLogout} 
        />

        {/* Main Actions Grid */}
        <div className={`grid gap-4 ${getGridCols('grid-cols-1 lg:grid-cols-12', 'grid-cols-2', 'grid-cols-1')} lg:gap-6 mb-6`}>
          {/* Primary Action - Anotar Compra */}
          <div className={isTablet ? 'col-span-1' : 'lg:col-span-6'}>
            <ActionCard
              title="Anotar Compra"
              description="Registrar nova compra no crédito do cliente"
              icon={ShoppingCart}
              onClick={() => navigateToScreen("client-search")}
              variant="primary"
              size="large"
            />
          </div>

          {/* Secondary Actions */}
          <div className={`grid gap-4 ${isTablet ? 'grid-cols-1' : 'lg:col-span-6 grid-cols-1 sm:grid-cols-2'}`}>
            <ActionCard
              title="Pagar Mês"
              description="Registrar pagamento mensal"
              icon={CreditCard}
              onClick={() => navigateToScreen("payment")}
              variant="secondary"
              size="medium"
            />

            <ActionCard
              title="Clientes"
              description="Gerenciar lista de clientes"
              icon={Users}
              onClick={() => navigateToScreen("clients")}
              variant="accent"
              size="medium"
            />
          </div>
        </div>

        {/* Enhanced Secondary Actions Row */}
        <div className={`grid gap-4 ${getGridCols('grid-cols-2 sm:grid-cols-3', 'grid-cols-3', 'grid-cols-2')} mb-6`}>
          <Button
            variant="outline"
            className={`flex items-center gap-2 bg-white/80 backdrop-blur-sm border-blue-200 hover:bg-blue-50 hover:border-blue-300 hover:shadow-lg transition-all duration-300 group ${isTablet ? 'h-16 text-lg' : 'h-12'}`}
            onClick={() => navigateToScreen("history")}
            size={isTablet ? "lg" : "default"}
          >
            <History className={`${isTablet ? "w-5 h-5" : "w-4 h-4"} group-hover:scale-110 transition-transform`} />
            Histórico
          </Button>

          <Button 
            variant="outline" 
            className={`flex items-center gap-2 bg-white/80 backdrop-blur-sm border-amber-200 hover:bg-amber-50 hover:border-amber-300 hover:shadow-lg transition-all duration-300 group ${isTablet ? 'h-16 text-lg' : 'h-12'}`}
            onClick={handleCorrectValue}
            size={isTablet ? "lg" : "default"}
          >
            <Edit className={`${isTablet ? "w-5 h-5" : "w-4 h-4"} group-hover:scale-110 transition-transform`} />
            Corrigir Valor
          </Button>

          <Button 
            variant="outline" 
            className={`flex items-center gap-2 bg-white/80 backdrop-blur-sm border-red-200 hover:bg-red-50 hover:border-red-300 hover:shadow-lg transition-all duration-300 group ${isTablet ? 'h-16 text-lg' : 'h-12'}`}
            onClick={handleCancelPurchase}
            size={isTablet ? "lg" : "default"}
          >
            <X className={`${isTablet ? "w-5 h-5" : "w-4 h-4"} group-hover:scale-110 transition-transform`} />
            Cancelar Compra
          </Button>
        </div>

        {/* Enhanced System Status */}
        <Card className="backdrop-blur-sm bg-white/80 border-green-200/50 shadow-lg">
          <CardContent className={`text-center ${isTablet ? 'p-6' : 'p-4'}`}>
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              <div className={`font-bold text-green-700 ${isTablet ? 'text-xl' : 'text-lg'}`}>
                Sistema Operacional
              </div>
            </div>
            <div className={`text-green-600 ${isTablet ? 'text-base' : 'text-sm'}`}>
              {state.clients.filter((c) => c.status === "active").length} clientes ativos • Sistema sincronizado
            </div>
          </CardContent>
        </Card>

        {/* Modal Notifications */}
        {showCorrectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
            <Card className="bg-white shadow-2xl border-amber-200 animate-in zoom-in-95 duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-6 h-6 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-amber-700 mb-2">Correção de Valor</h3>
                <p className="text-amber-600">Funcionalidade em desenvolvimento...</p>
              </CardContent>
            </Card>
          </div>
        )}

        {showCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
            <Card className="bg-white shadow-2xl border-red-200 animate-in zoom-in-95 duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-red-700 mb-2">Cancelar Compra</h3>
                <p className="text-red-600">Funcionalidade em desenvolvimento...</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
