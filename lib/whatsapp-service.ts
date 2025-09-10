"use client"

import type { Client } from "@/types"

interface WhatsAppMessage {
  to: string
  message: string
  clientName: string
  balance: number
}

interface WhatsAppConfig {
  apiUrl: string
  accessToken: string
  phoneNumberId: string
}

class WhatsAppService {
  private config: WhatsAppConfig | null = null

  // Initialize WhatsApp Business API configuration
  initialize(config: WhatsAppConfig) {
    this.config = config
  }

  // Generate billing reminder message
  generateBillingMessage(client: Client): string {
    const lastPurchaseDate = new Date(client.lastPurchase).toLocaleDateString("pt-BR")

    return `🍞 *Padaria - Lembrete de Saldo*

Olá, ${client.name}!

Este é um lembrete amigável sobre seu saldo em aberto:

💰 *Saldo atual:* R$ ${client.balance.toFixed(2)}
📅 *Última compra:* ${lastPurchaseDate}

Para quitar ou consultar seu extrato, passe na padaria ou entre em contato conosco.

Agradecemos sua preferência! 🙏

_Esta é uma mensagem automática do nosso sistema de crédito._`
  }

  // Generate overdue payment message
  generateOverdueMessage(client: Client, daysOverdue: number): string {
    return `🚨 *Padaria - Pagamento em Atraso*

Olá, ${client.name}!

Notamos que seu pagamento está em atraso há ${daysOverdue} dias.

💰 *Saldo em aberto:* R$ ${client.balance.toFixed(2)}
⏰ *Dias em atraso:* ${daysOverdue}

Por favor, regularize sua situação o quanto antes para continuar utilizando nosso sistema de crédito.

Estamos à disposição para esclarecer dúvidas.

_Esta é uma mensagem automática do nosso sistema de crédito._`
  }

  // Send individual message
  async sendMessage(phoneNumber: string, message: string): Promise<boolean> {
    // In a real implementation, this would call the WhatsApp Business API
    console.log(`[WhatsApp] Sending to ${phoneNumber}:`, message)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Simulate success/failure (90% success rate)
    return Math.random() > 0.1
  }

  // Send bulk billing reminders
  async sendBulkBillingReminders(clients: Client[]): Promise<{
    sent: number
    failed: number
    details: { client: string; status: "sent" | "failed"; reason?: string }[]
  }> {
    const results = {
      sent: 0,
      failed: 0,
      details: [] as { client: string; status: "sent" | "failed"; reason?: string }[],
    }

    for (const client of clients) {
      if (!client.phone) {
        results.failed++
        results.details.push({
          client: client.name,
          status: "failed",
          reason: "Telefone não cadastrado",
        })
        continue
      }

      const message = this.generateBillingMessage(client)
      const success = await this.sendMessage(client.phone, message)

      if (success) {
        results.sent++
        results.details.push({
          client: client.name,
          status: "sent",
        })
      } else {
        results.failed++
        results.details.push({
          client: client.name,
          status: "failed",
          reason: "Erro no envio",
        })
      }
    }

    return results
  }

  // Send overdue payment reminders
  async sendOverdueReminders(
    clients: Client[],
    daysOverdue = 30,
  ): Promise<{
    sent: number
    failed: number
    details: { client: string; status: "sent" | "failed"; reason?: string }[]
  }> {
    const results = {
      sent: 0,
      failed: 0,
      details: [] as { client: string; status: "sent" | "failed"; reason?: string }[],
    }

    for (const client of clients) {
      if (!client.phone) {
        results.failed++
        results.details.push({
          client: client.name,
          status: "failed",
          reason: "Telefone não cadastrado",
        })
        continue
      }

      const message = this.generateOverdueMessage(client, daysOverdue)
      const success = await this.sendMessage(client.phone, message)

      if (success) {
        results.sent++
        results.details.push({
          client: client.name,
          status: "sent",
        })
      } else {
        results.failed++
        results.details.push({
          client: client.name,
          status: "failed",
          reason: "Erro no envio",
        })
      }
    }

    return results
  }

  // Format phone number for WhatsApp API
  private formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, "")

    // Add country code if not present (Brazil = 55)
    if (cleaned.length === 11 && cleaned.startsWith("11")) {
      return `55${cleaned}`
    } else if (cleaned.length === 10) {
      return `5511${cleaned}`
    }

    return cleaned
  }

  // Validate phone number
  isValidPhoneNumber(phone: string): boolean {
    const cleaned = phone.replace(/\D/g, "")
    return cleaned.length >= 10 && cleaned.length <= 15
  }

  // Get message preview
  getMessagePreview(client: Client, type: "billing" | "overdue" = "billing"): string {
    if (type === "overdue") {
      const daysOverdue = Math.floor(
        (new Date().getTime() - new Date(client.lastPurchase).getTime()) / (1000 * 60 * 60 * 24),
      )
      return this.generateOverdueMessage(client, daysOverdue)
    }
    return this.generateBillingMessage(client)
  }
}

export const whatsappService = new WhatsAppService()
