"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search } from "lucide-react"
import { ClientDetailModal } from "@/components/client-detail-modal"
import { AddClientModal } from "@/components/add-client-modal"
import { useDevice } from "@/hooks/use-device"
import type { Client } from "@/types"
import { dataService } from "@/lib/data-service"

interface ClientsScreenProps {
  clients?: Client[]
}

export function ClientsScreen({ clients: initialClients }: ClientsScreenProps) {
  const [clients, setClients] = useState<Client[]>(initialClients || [])
  const [searchTerm, setSearchTerm] = useState("")
  const [filter, setFilter] = useState<"all" | "with-debt" | "paid">("all")
  const { type: deviceType } = useDevice()

  useEffect(() => {
    // Load clients from data service if not provided
    if (!initialClients) {
      setClients(dataService.getClients())
    }
  }, [initialClients])

  const handleClientAdded = (newClient: Client) => {
    setClients((prev) => [...prev, newClient])
  }

  const filteredClients = clients.filter((client) => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter =
      filter === "all" || (filter === "with-debt" && client.balance > 0) || (filter === "paid" && client.balance <= 0)
    return matchesSearch && matchesFilter
  })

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

  const isTablet = deviceType === "tablet"
  const isMobile = deviceType === "mobile"

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Summary Stats - Moved to top */}
      <div className={`grid gap-3 pt-2 border-b pb-4 ${
        isTablet ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'
      }`}>
        <Card>
          <CardContent className={`text-center ${isTablet ? 'p-4' : 'p-3'}`}>
            <div className={`font-bold text-primary ${isTablet ? 'text-2xl' : 'text-xl'}`}>
              {clients.length}
            </div>
            <div className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
              Total Clientes
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className={`text-center ${isTablet ? 'p-4' : 'p-3'}`}>
            <div className={`font-bold text-destructive ${isTablet ? 'text-2xl' : 'text-xl'}`}>
              {clients.filter((c) => c.balance > 0).length}
            </div>
            <div className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
              Com Débito
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className={`text-center ${isTablet ? 'p-4' : 'p-3'}`}>
            <div className={`font-bold text-secondary ${isTablet ? 'text-2xl' : 'text-xl'}`}>
              {clients.filter((c) => c.balance > 500).length}
            </div>
            <div className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
              Alto Débito
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className={`text-center ${isTablet ? 'p-4' : 'p-3'}`}>
            <div className={`font-bold text-primary ${isTablet ? 'text-2xl' : 'text-xl'}`}>
              R$ {clients.reduce((sum, c) => sum + Math.max(0, c.balance), 0).toFixed(2)}
            </div>
            <div className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
              Total Aberto
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className={`flex gap-3 ${isTablet ? 'flex-row' : 'flex-col md:flex-row'}`}>
        <div className="relative flex-1">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground ${
            isTablet ? 'w-5 h-5' : 'w-4 h-4'
          }`} />
          <Input
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-9 ${isTablet ? 'h-12 text-base' : 'h-10'}`}
            size={isTablet ? "lg" : "default"}
          />
        </div>
        <div className={`flex gap-2 ${isTablet ? 'flex-row' : 'flex-row'}`}>
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
            className="bg-transparent"
            size={isTablet ? "default" : "sm"}
          >
            Todos
          </Button>
          <Button
            variant={filter === "with-debt" ? "default" : "outline"}
            onClick={() => setFilter("with-debt")}
            className="bg-transparent"
            size={isTablet ? "default" : "sm"}
          >
            Com Débito
          </Button>
          <Button
            variant={filter === "paid" ? "default" : "outline"}
            onClick={() => setFilter("paid")}
            className="bg-transparent"
            size={isTablet ? "default" : "sm"}
          >
            Quitados
          </Button>
        </div>
      </div>

      {/* Add New Client Button */}
      <div className="flex justify-end">
        <AddClientModal onClientAdded={handleClientAdded} />
      </div>

      {/* Clients List */}
      <div className={`grid gap-3 overflow-y-auto ${isTablet ? 'max-h-[400px]' : 'max-h-80'}`}>
        {filteredClients.map((client) => (
          <Card key={client.id} className="hover:shadow-md transition-shadow">
            <CardContent className={isTablet ? 'p-5' : 'p-4'}>
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`font-semibold ${isTablet ? 'text-xl' : 'text-base'}`}>
                      {client.name}
                    </h3>
                    {getStatusBadge(client.balance)}
                  </div>
                  <p className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
                    Última compra: {new Date(client.lastPurchase).toLocaleDateString("pt-BR")}
                  </p>
                  {client.phone && (
                    <p className={`text-muted-foreground ${isTablet ? 'text-xs' : 'text-xs'}`}>
                      {client.phone}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`font-bold ${client.balance > 0 ? "text-destructive" : "text-primary"} ${
                      isTablet ? 'text-xl' : 'text-lg'
                    }`}>
                      R$ {client.balance.toFixed(2)}
                    </div>
                    <div className={`text-muted-foreground ${isTablet ? 'text-xs' : 'text-xs'}`}>
                      {client.balance > 0 ? "Em aberto" : "Quitado"}
                    </div>
                  </div>
                  <ClientDetailModal client={client} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredClients.length === 0 && (
        <div className="text-center py-6 text-muted-foreground">
          <Search className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm">Nenhum cliente encontrado com os filtros aplicados</p>
        </div>
      )}
    </div>
  )
}
