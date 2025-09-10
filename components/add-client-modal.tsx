"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, User, Phone, MapPin, CreditCard, Calendar, AlertCircle } from "lucide-react"
import type { Client } from "@/types"
import { dataService } from "@/lib/data-service"

interface AddClientModalProps {
  onClientAdded: (client: Client) => void
  trigger?: React.ReactNode
}

export function AddClientModal({ onClientAdded, trigger }: AddClientModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    neighborhood: "",
    reference: "",
    cpf: "",
    birthDate: "",
    creditLimit: "",
    paymentDay: "",
    notes: "",
    category: "regular" as "regular" | "vip" | "wholesale",
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) return

    setIsLoading(true)
    try {
      const newClient = dataService.addClient({
        name: formData.name.trim(),
        phone: formData.phone.trim() || undefined,
        whatsapp: formData.whatsapp.trim() || formData.phone.trim() || undefined,
        email: formData.email.trim() || undefined,
        address: formData.address.trim() || undefined,
        neighborhood: formData.neighborhood.trim() || undefined,
        reference: formData.reference.trim() || undefined,
        cpf: formData.cpf.trim() || undefined,
        birthDate: formData.birthDate || undefined,
        creditLimit: formData.creditLimit ? Number.parseFloat(formData.creditLimit.replace(",", ".")) : undefined,
        paymentDay: formData.paymentDay ? Number.parseInt(formData.paymentDay) : undefined,
        notes: formData.notes.trim() || undefined,
        category: formData.category,
        status: "active",
      })

      onClientAdded(newClient)
      setFormData({
        name: "",
        phone: "",
        whatsapp: "",
        email: "",
        address: "",
        neighborhood: "",
        reference: "",
        cpf: "",
        birthDate: "",
        creditLimit: "",
        paymentDay: "",
        notes: "",
        category: "regular",
      })
      setIsOpen(false)
    } catch (error) {
      console.error("Error adding client:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
    }
    return value
  }

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
    }
    return value
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="flex items-center gap-2 h-12 px-6 text-lg">
            <Plus className="w-5 h-5" />
            Novo Cliente
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <User className="w-6 h-6 text-primary" />
            Cadastro Completo de Cliente
          </DialogTitle>
          <DialogDescription>
            Preencha as informações do cliente. Campos marcados com * são obrigatórios.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <User className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">Informações Pessoais</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-1">
                  Nome Completo <AlertCircle className="w-3 h-3 text-destructive" />
                </Label>
                <Input
                  id="name"
                  placeholder="Nome completo do cliente"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  required
                  className="h-12 text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cpf">CPF</Label>
                <Input
                  id="cpf"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={(e) => handleInputChange("cpf", formatCPF(e.target.value))}
                  className="h-12 text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="birthDate">Data de Nascimento</Label>
                <Input
                  id="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleInputChange("birthDate", e.target.value)}
                  className="h-12 text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Categoria do Cliente</Label>
                <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                  <SelectTrigger className="h-12 text-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="regular">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Regular</Badge>
                        <span>Cliente comum</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="vip">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">VIP</Badge>
                        <span>Cliente especial</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="wholesale">
                      <div className="flex items-center gap-2">
                        <Badge variant="default">Atacado</Badge>
                        <span>Compras em grande volume</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <Phone className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">Contato</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone Principal</Label>
                <Input
                  id="phone"
                  placeholder="(11) 99999-9999"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", formatPhone(e.target.value))}
                  className="h-12 text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp (se diferente)</Label>
                <Input
                  id="whatsapp"
                  placeholder="(11) 99999-9999"
                  value={formData.whatsapp}
                  onChange={(e) => handleInputChange("whatsapp", formatPhone(e.target.value))}
                  className="h-12 text-lg"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="cliente@email.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="h-12 text-lg"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <MapPin className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">Endereço</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Endereço Completo</Label>
                <Input
                  id="address"
                  placeholder="Rua, número, complemento"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  className="h-12 text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="neighborhood">Bairro</Label>
                <Input
                  id="neighborhood"
                  placeholder="Nome do bairro"
                  value={formData.neighborhood}
                  onChange={(e) => handleInputChange("neighborhood", e.target.value)}
                  className="h-12 text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference">Ponto de Referência</Label>
                <Input
                  id="reference"
                  placeholder="Próximo ao..."
                  value={formData.reference}
                  onChange={(e) => handleInputChange("reference", e.target.value)}
                  className="h-12 text-lg"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <CreditCard className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">Crédito e Pagamento</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="creditLimit">Limite de Crédito (R$)</Label>
                <Input
                  id="creditLimit"
                  placeholder="500,00"
                  value={formData.creditLimit}
                  onChange={(e) => handleInputChange("creditLimit", e.target.value.replace(/[^\d,]/g, ""))}
                  className="h-12 text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentDay">Dia Preferencial de Pagamento</Label>
                <Select value={formData.paymentDay} onValueChange={(value) => handleInputChange("paymentDay", value)}>
                  <SelectTrigger className="h-12 text-lg">
                    <SelectValue placeholder="Selecione o dia" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                      <SelectItem key={day} value={day.toString()}>
                        Dia {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <Calendar className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">Observações</h3>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas Adicionais</Label>
              <Textarea
                id="notes"
                placeholder="Informações importantes sobre o cliente, preferências, restrições, etc."
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                rows={4}
                className="text-lg"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1 h-14 text-lg bg-transparent"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!formData.name.trim() || isLoading}
              className="flex-1 h-14 text-lg font-semibold"
            >
              {isLoading ? "Salvando..." : "Cadastrar Cliente"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
