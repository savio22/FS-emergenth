"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { useResponsiveStyles } from "@/hooks/use-responsive-styles"

interface Client {
  id: string
  name: string
  balance: number
  lastPurchase: string
}

interface ClientSearchProps {
  clients: Client[]
  onClientSelect: (client: Client) => void
  showBalance?: boolean
}

export function ClientSearch({ clients, onClientSelect, showBalance = true }: ClientSearchProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedLetter, setSelectedLetter] = useState("")
  const { isTablet } = useResponsiveStyles()

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")

  const filteredClients = clients.filter((client) => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLetter = selectedLetter === "" || client.name.toUpperCase().startsWith(selectedLetter)
    return matchesSearch && matchesLetter
  })

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <div className="relative">
        <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground ${isTablet ? 'w-6 h-6' : 'w-5 h-5'}`} />
        <Input
          placeholder="Digite o nome do cliente..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={`pl-10 ${isTablet ? 'text-xl h-16' : 'text-lg h-14'}`}
        />
      </div>

      {/* Alphabet Filter */}
      <div className={`grid ${isTablet ? 'grid-cols-8 md:grid-cols-13 gap-3' : 'grid-cols-6 md:grid-cols-13 gap-2'}`}>
        <Button
          variant={selectedLetter === "" ? "default" : "outline"}
          onClick={() => setSelectedLetter("")}
          className={`${isTablet ? 'h-16 text-lg' : 'h-12 text-sm'}`}
        >
          Todos
        </Button>
        {alphabet.map((letter) => (
          <Button
            key={letter}
            variant={selectedLetter === letter ? "default" : "outline"}
            onClick={() => setSelectedLetter(letter)}
            className={`${isTablet ? 'h-16 text-lg' : 'h-12 text-sm'}`}
          >
            {letter}
          </Button>
        ))}
      </div>

      {/* Client List */}
      <div className={`grid gap-4 ${isTablet ? 'max-h-[500px]' : 'max-h-96'} overflow-y-auto`}>
        {filteredClients.map((client) => (
          <Card
            key={client.id}
            className="hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer"
            onClick={() => onClientSelect(client)}
          >
            <CardContent className={isTablet ? "p-6" : "p-4"}>
              <div className="flex justify-between items-center">
                <div>
                  <h3 className={`font-semibold ${isTablet ? 'text-2xl' : 'text-lg'}`}>{client.name}</h3>
                  <p className={`text-muted-foreground ${isTablet ? 'text-lg' : 'text-sm'}`}>
                    Última compra: {new Date(client.lastPurchase).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                {showBalance && (
                  <div className="text-right">
                    <div className={`font-bold ${client.balance > 0 ? "text-destructive" : "text-primary"} ${isTablet ? 'text-2xl' : 'text-lg'}`}>
                      R$ {client.balance.toFixed(2)}
                    </div>
                    <div className={`text-muted-foreground ${isTablet ? 'text-lg' : 'text-sm'}`}>
                      {client.balance > 0 ? "Em aberto" : "Quitado"}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredClients.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <p>Nenhum cliente encontrado</p>
        </div>
      )}
    </div>
  )
}
