"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart3, Users, AlertTriangle, TrendingUp, LogOut, MessageSquare, Download, Calendar } from "lucide-react"
import { ClientsScreen } from "@/components/clients-screen"
import { TransactionHistory } from "@/components/transaction-history"
import { AnalyticsChart } from "@/components/analytics-chart"
import { ExportModal } from "@/components/export-modal"
import { WhatsAppSender } from "@/components/whatsapp-sender"
import { useDevice } from "@/hooks/use-device"
import type { Client, DailyStats } from "@/types"
import { dataService } from "@/lib/data-service"

interface AdminDashboardProps {
  onLogout: () => void
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [clients, setClients] = useState<Client[]>([])
  const [stats, setStats] = useState({
    totalOpen: 0,
    highDebtClients: 0,
    overdueClients: 0,
    monthlyRevenue: 0,
  })
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([])
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false)
  const { type: deviceType } = useDevice()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = () => {
    // Load clients
    const allClients = dataService.getClients()
    setClients(allClients)

    // Calculate key metrics
    const totalOpen = dataService.getTotalBalance()
    const highDebtClients = dataService.getClientsWithHighDebt(500).length
    const overdueClients = dataService.getOverdueClients(30).length

    // Calculate monthly revenue (sum of payments this month)
    const thisMonth = new Date()
    const startOfMonth = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1).toISOString()
    const monthlyTransactions = dataService.exportTransactions(startOfMonth)
    const monthlyRevenue = monthlyTransactions.filter((t) => t.type === "payment").reduce((sum, t) => sum + t.amount, 0)

    setStats({
      totalOpen,
      highDebtClients,
      overdueClients,
      monthlyRevenue,
    })

    // Load daily stats for charts
    const dailyData = dataService.getDailyStats(30)
    setDailyStats(dailyData)
  }

  const isTablet = deviceType === "tablet"
  const isMobile = deviceType === "mobile"

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 sm:mb-8">
          <div>
            <h1 className={`font-bold text-balance ${isTablet ? 'text-4xl' : isMobile ? 'text-2xl' : 'text-3xl'}`}>
              Painel Administrativo
            </h1>
            <p className="text-muted-foreground text-pretty">Gestão completa do sistema de crédito</p>
          </div>
          <Button 
            variant="outline" 
            onClick={onLogout} 
            className={`flex items-center gap-2 bg-transparent ${isTablet ? 'h-12 px-4' : 'h-10'}`}
            size={isTablet ? "lg" : "default"}
          >
            <LogOut className="w-4 h-4" />
            {!isMobile && "Sair"}
          </Button>
        </div>

        {/* Key Metrics - Optimized for tablet */}
        <div className={`grid gap-4 sm:gap-6 mb-6 sm:mb-8 ${
          isTablet ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
        }`}>
          <Card>
            <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isTablet ? 'pb-3' : 'pb-2'}`}>
              <CardTitle className={`font-medium ${isTablet ? 'text-base' : 'text-sm'}`}>Total em Aberto</CardTitle>
              <TrendingUp className={`text-muted-foreground ${isTablet ? 'h-5 w-5' : 'h-4 w-4'}`} />
            </CardHeader>
            <CardContent>
              <div className={`font-bold text-primary ${isTablet ? 'text-3xl' : 'text-2xl'}`}>
                R$ {stats.totalOpen.toFixed(2)}
              </div>
              <p className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
                {stats.totalOpen > 10000 ? "Acima da meta" : "Dentro do esperado"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isTablet ? 'pb-3' : 'pb-2'}`}>
              <CardTitle className={`font-medium ${isTablet ? 'text-base' : 'text-sm'}`}>Clientes Acima R$ 500</CardTitle>
              <AlertTriangle className={`text-destructive ${isTablet ? 'h-5 w-5' : 'h-4 w-4'}`} />
            </CardHeader>
            <CardContent>
              <div className={`font-bold text-destructive ${isTablet ? 'text-3xl' : 'text-2xl'}`}>
                {stats.highDebtClients}
              </div>
              <p className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
                Requer atenção especial
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isTablet ? 'pb-3' : 'pb-2'}`}>
              <CardTitle className={`font-medium ${isTablet ? 'text-base' : 'text-sm'}`}>Atrasados +30 dias</CardTitle>
              <Users className={`text-muted-foreground ${isTablet ? 'h-5 w-5' : 'h-4 w-4'}`} />
            </CardHeader>
            <CardContent>
              <div className={`font-bold text-destructive ${isTablet ? 'text-3xl' : 'text-2xl'}`}>
                {stats.overdueClients}
              </div>
              <p className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
                Necessário cobrança
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isTablet ? 'pb-3' : 'pb-2'}`}>
              <CardTitle className={`font-medium ${isTablet ? 'text-base' : 'text-sm'}`}>Receita Mensal</CardTitle>
              <BarChart3 className={`text-muted-foreground ${isTablet ? 'h-5 w-5' : 'h-4 w-4'}`} />
            </CardHeader>
            <CardContent>
              <div className={`font-bold text-secondary ${isTablet ? 'text-3xl' : 'text-2xl'}`}>
                R$ {stats.monthlyRevenue.toFixed(2)}
              </div>
              <p className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
                Meta: R$ 10.000,00 ({((stats.monthlyRevenue / 10000) * 100).toFixed(1)}%)
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Action Cards - Optimized for tablet */}
        <div className={`grid gap-4 sm:gap-6 mb-6 sm:mb-8 ${
          isTablet ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        }`}>
          <Card
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setIsWhatsAppModalOpen(true)}
          >
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${isTablet ? 'text-lg' : ''}`}>
                <MessageSquare className={`text-primary ${isTablet ? 'w-6 h-6' : 'w-5 h-5'}`} />
                Cobrança WhatsApp
              </CardTitle>
              <CardDescription className={isTablet ? 'text-base' : ''}>
                Enviar lembretes automáticos para clientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full" 
                size={isTablet ? "lg" : "default"}
              >
                Enviar para {clients.filter((c) => c.balance > 0).length} Clientes
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setIsExportModalOpen(true)}>
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${isTablet ? 'text-lg' : ''}`}>
                <Download className={`text-secondary ${isTablet ? 'w-6 h-6' : 'w-5 h-5'}`} />
                Relatórios
              </CardTitle>
              <CardDescription className={isTablet ? 'text-base' : ''}>
                Exportar dados para contabilidade
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                variant="secondary" 
                className="w-full"
                size={isTablet ? "lg" : "default"}
              >
                Gerar Relatórios
              </Button>
            </CardContent>
          </Card>

          <Card className={`hover:shadow-lg transition-shadow ${isTablet ? 'col-span-2' : ''}`}>
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${isTablet ? 'text-lg' : ''}`}>
                <Calendar className={`text-accent ${isTablet ? 'w-6 h-6' : 'w-5 h-5'}`} />
                Backup Automático
              </CardTitle>
              <CardDescription className={isTablet ? 'text-base' : ''}>
                Último backup realizado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className={`text-muted-foreground mb-2 ${isTablet ? 'text-base' : 'text-sm'}`}>
                Hoje às 03:00
              </div>
              <Button 
                variant="outline" 
                className="w-full bg-transparent"
                size={isTablet ? "lg" : "sm"}
              >
                Forçar Backup
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Views */}
        <Tabs defaultValue="analytics" className="space-y-4 sm:space-y-6">
          <TabsList className={`grid w-full ${isTablet ? 'grid-cols-2 h-12' : 'grid-cols-4'}`}>
            <TabsTrigger value="analytics" className={isTablet ? 'text-base' : ''}>
              Análises
            </TabsTrigger>
            <TabsTrigger value="clients" className={isTablet ? 'text-base' : ''}>
              Clientes
            </TabsTrigger>
            {!isTablet && (
              <>
                <TabsTrigger value="transactions">Transações</TabsTrigger>
                <TabsTrigger value="reports">Relatórios</TabsTrigger>
              </>
            )}
            {isTablet && (
              <>
                <TabsTrigger value="transactions" className="text-base">
                  Transações
                </TabsTrigger>
                <TabsTrigger value="reports" className="text-base">
                  Relatórios
                </TabsTrigger>
              </>
            )}
          </TabsList>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Movimentação dos Últimos 30 Dias</CardTitle>
                <CardDescription>Compras e pagamentos por dia</CardDescription>
              </CardHeader>
              <CardContent>
                <AnalyticsChart data={dailyStats} />
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Clientes por Faixa de Débito</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>R$ 0 - R$ 100</span>
                      <span className="font-bold text-primary">
                        {clients.filter((c) => c.balance >= 0 && c.balance <= 100).length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>R$ 101 - R$ 300</span>
                      <span className="font-bold text-secondary">
                        {clients.filter((c) => c.balance > 100 && c.balance <= 300).length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>R$ 301 - R$ 500</span>
                      <span className="font-bold text-accent">
                        {clients.filter((c) => c.balance > 300 && c.balance <= 500).length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Acima de R$ 500</span>
                      <span className="font-bold text-destructive">
                        {clients.filter((c) => c.balance > 500).length}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top 5 Maiores Débitos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {clients
                      .filter((c) => c.balance > 0)
                      .sort((a, b) => b.balance - a.balance)
                      .slice(0, 5)
                      .map((client, index) => (
                        <div key={client.id} className="flex justify-between items-center">
                          <div>
                            <span className="font-medium">
                              {index + 1}. {client.name}
                            </span>
                            {client.phone && <div className="text-xs text-muted-foreground">{client.phone}</div>}
                          </div>
                          <span className="font-bold text-destructive">R$ {client.balance.toFixed(2)}</span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="clients">
            <ClientsScreen clients={clients} />
          </TabsContent>

          <TabsContent value="transactions">
            <TransactionHistory />
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle className={isTablet ? 'text-2xl' : ''}>Relatórios Disponíveis</CardTitle>
                <CardDescription className={isTablet ? 'text-lg' : ''}>
                  Gere relatórios detalhados para análise e contabilidade
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className={`grid gap-4 ${
                  isTablet ? 'grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
                }`}>
                  <Button
                    variant="outline"
                    className={`flex flex-col gap-2 bg-transparent ${
                      isTablet ? 'h-24 text-base' : 'h-20'
                    }`}
                    onClick={() => setIsExportModalOpen(true)}
                    size={isTablet ? "lg" : "default"}
                  >
                    <Download className={isTablet ? 'w-8 h-8' : 'w-6 h-6'} />
                    <span>Exportar Transações</span>
                  </Button>
                  <Button
                    variant="outline"
                    className={`flex flex-col gap-2 bg-transparent ${
                      isTablet ? 'h-24 text-base' : 'h-20'
                    }`}
                    onClick={() => setIsExportModalOpen(true)}
                    size={isTablet ? "lg" : "default"}
                  >
                    <Users className={isTablet ? 'w-8 h-8' : 'w-6 h-6'} />
                    <span>Relatório de Clientes</span>
                  </Button>
                  <Button
                    variant="outline"
                    className={`flex flex-col gap-2 bg-transparent ${
                      isTablet ? 'h-24 text-base' : 'h-20'
                    }`}
                    onClick={() => setIsExportModalOpen(true)}
                    size={isTablet ? "lg" : "default"}
                  >
                    <BarChart3 className={isTablet ? 'w-8 h-8' : 'w-6 h-6'} />
                    <span>Análise Mensal</span>
                  </Button>
                  <Button
                    variant="outline"
                    className={`flex flex-col gap-2 bg-transparent ${
                      isTablet ? 'h-24 text-base' : 'h-20'
                    }`}
                    onClick={() => setIsExportModalOpen(true)}
                    size={isTablet ? "lg" : "default"}
                  >
                    <AlertTriangle className={isTablet ? 'w-8 h-8' : 'w-6 h-6'} />
                    <span>Clientes em Atraso</span>
                  </Button>
                  <Button
                    variant="outline"
                    className={`flex flex-col gap-2 bg-transparent ${
                      isTablet ? 'h-24 text-base' : 'h-20'
                    }`}
                    onClick={() => setIsExportModalOpen(true)}
                    size={isTablet ? "lg" : "default"}
                  >
                    <Calendar className={isTablet ? 'w-8 h-8' : 'w-6 h-6'} />
                    <span>Relatório Diário</span>
                  </Button>
                  <Button
                    variant="outline"
                    className={`flex flex-col gap-2 bg-transparent ${
                      isTablet ? 'h-24 text-base' : 'h-20'
                    }`}
                    onClick={() => setIsExportModalOpen(true)}
                    size={isTablet ? "lg" : "default"}
                  >
                    <TrendingUp className={isTablet ? 'w-8 h-8' : 'w-6 h-6'} />
                    <span>Performance</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Export Modal */}
        <ExportModal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} />

        {/* WhatsApp Sender Modal */}
        <WhatsAppSender clients={clients} isOpen={isWhatsAppModalOpen} onClose={() => setIsWhatsAppModalOpen(false)} />
      </div>
    </div>
  )
}
