"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { MessageSquare, Send, Eye, CheckCircle, XCircle, Clock, Phone } from "lucide-react"
import type { Client } from "@/types"
import { whatsappService } from "@/lib/whatsapp-service"

interface WhatsAppSenderProps {
  clients: Client[]
  isOpen: boolean
  onClose: () => void
}

export function WhatsAppSender({ clients, isOpen, onClose }: WhatsAppSenderProps) {
  const [selectedClients, setSelectedClients] = useState<Client[]>([])
  const [messageType, setMessageType] = useState<"billing" | "overdue">("billing")
  const [isSending, setIsSending] = useState(false)
  const [sendingProgress, setSendingProgress] = useState(0)
  const [sendResults, setSendResults] = useState<{
    sent: number
    failed: number
    details: { client: string; status: "sent" | "failed"; reason?: string }[]
  } | null>(null)
  const [previewClient, setPreviewClient] = useState<Client | null>(null)

  // Filter clients with debt and phone numbers
  const eligibleClients = clients.filter((c) => c.balance > 0)
  const clientsWithPhone = eligibleClients.filter((c) => c.phone)
  const clientsWithoutPhone = eligibleClients.filter((c) => !c.phone)

  const handleClientToggle = (client: Client) => {
    setSelectedClients((prev) => {
      const isSelected = prev.some((c) => c.id === client.id)
      if (isSelected) {
        return prev.filter((c) => c.id !== client.id)
      } else {
        return [...prev, client]
      }
    })
  }

  const handleSelectAll = () => {
    if (selectedClients.length === clientsWithPhone.length) {
      setSelectedClients([])
    } else {
      setSelectedClients(clientsWithPhone)
    }
  }

  const handleSendMessages = async () => {
    if (selectedClients.length === 0) return

    setIsSending(true)
    setSendingProgress(0)
    setSendResults(null)

    try {
      let results
      if (messageType === "billing") {
        results = await whatsappService.sendBulkBillingReminders(selectedClients)
      } else {
        results = await whatsappService.sendOverdueReminders(selectedClients, 30)
      }

      setSendResults(results)
    } catch (error) {
      console.error("Error sending messages:", error)
    } finally {
      setIsSending(false)
      setSendingProgress(100)
    }
  }

  const handleClose = () => {
    setSelectedClients([])
    setSendResults(null)
    setSendingProgress(0)
    setPreviewClient(null)
    onClose()
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Envio de Cobranças WhatsApp
            </DialogTitle>
            <DialogDescription>Envie lembretes automáticos para clientes com débitos em aberto</DialogDescription>
          </DialogHeader>

          {!sendResults ? (
            <div className="space-y-6">
              {/* Message Type Selection */}
              <div className="space-y-3">
                <h3 className="font-semibold">Tipo de Mensagem</h3>
                <div className="flex gap-2">
                  <Button
                    variant={messageType === "billing" ? "default" : "outline"}
                    onClick={() => setMessageType("billing")}
                    className="bg-transparent"
                  >
                    Cobrança Mensal
                  </Button>
                  <Button
                    variant={messageType === "overdue" ? "default" : "outline"}
                    onClick={() => setMessageType("overdue")}
                    className="bg-transparent"
                  >
                    Pagamento Atrasado
                  </Button>
                </div>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">{eligibleClients.length}</div>
                    <div className="text-sm text-muted-foreground">Com Débito</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-secondary">{clientsWithPhone.length}</div>
                    <div className="text-sm text-muted-foreground">Com Telefone</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-destructive">{clientsWithoutPhone.length}</div>
                    <div className="text-sm text-muted-foreground">Sem Telefone</div>
                  </CardContent>
                </Card>
              </div>

              {/* Client Selection */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">Selecionar Clientes</h3>
                  <Button variant="outline" onClick={handleSelectAll} size="sm" className="bg-transparent">
                    {selectedClients.length === clientsWithPhone.length ? "Desmarcar Todos" : "Selecionar Todos"}
                  </Button>
                </div>

                <ScrollArea className="h-64 border rounded-lg p-4">
                  <div className="space-y-2">
                    {clientsWithPhone.map((client) => (
                      <div
                        key={client.id}
                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedClients.some((c) => c.id === client.id)
                            ? "bg-primary/10 border-primary"
                            : "hover:bg-muted/50"
                        }`}
                        onClick={() => handleClientToggle(client)}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selectedClients.some((c) => c.id === client.id)}
                            onChange={() => handleClientToggle(client)}
                            className="rounded"
                          />
                          <div>
                            <div className="font-medium">{client.name}</div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {client.phone}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="destructive">R$ {client.balance.toFixed(2)}</Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              setPreviewClient(client)
                            }}
                            className="bg-transparent"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {/* Clients without phone warning */}
              {clientsWithoutPhone.length > 0 && (
                <Card className="border-destructive/20 bg-destructive/5">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 text-destructive">
                      <XCircle className="w-4 h-4" />
                      <span className="font-medium">
                        {clientsWithoutPhone.length} cliente(s) sem telefone cadastrado
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {clientsWithoutPhone.map((c) => c.name).join(", ")}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Send Progress */}
              {isSending && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Enviando mensagens...</span>
                    <span>{Math.round(sendingProgress)}%</span>
                  </div>
                  <Progress value={sendingProgress} />
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={handleClose} className="flex-1 bg-transparent">
                  Cancelar
                </Button>
                <Button
                  onClick={handleSendMessages}
                  disabled={selectedClients.length === 0 || isSending}
                  className="flex-1"
                >
                  {isSending ? (
                    <>
                      <Clock className="w-4 h-4 mr-2" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Enviar para {selectedClients.length} cliente(s)
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            /* Send Results */
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-16 h-16 mx-auto mb-4 text-primary" />
                <h3 className="text-xl font-semibold mb-2">Envio Concluído!</h3>
                <p className="text-muted-foreground">
                  {sendResults.sent} mensagem(ns) enviada(s) com sucesso
                  {sendResults.failed > 0 && `, ${sendResults.failed} falharam`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">{sendResults.sent}</div>
                    <div className="text-sm text-muted-foreground">Enviadas</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-destructive">{sendResults.failed}</div>
                    <div className="text-sm text-muted-foreground">Falharam</div>
                  </CardContent>
                </Card>
              </div>

              <ScrollArea className="h-48 border rounded-lg p-4">
                <div className="space-y-2">
                  {sendResults.details.map((detail, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded border">
                      <span>{detail.client}</span>
                      <div className="flex items-center gap-2">
                        {detail.status === "sent" ? (
                          <Badge variant="default" className="bg-primary">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Enviado
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="w-3 h-3 mr-1" />
                            Falhou
                          </Badge>
                        )}
                        {detail.reason && <span className="text-xs text-muted-foreground">({detail.reason})</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <Button onClick={handleClose} className="w-full">
                Fechar
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Message Preview Modal */}
      {previewClient && (
        <Dialog open={!!previewClient} onOpenChange={() => setPreviewClient(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Prévia da Mensagem</DialogTitle>
              <DialogDescription>Como a mensagem aparecerá para {previewClient.name}</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <Textarea
                  value={whatsappService.getMessagePreview(previewClient, messageType)}
                  readOnly
                  rows={8}
                  className="resize-none border-none bg-transparent"
                />
              </div>

              <Button onClick={() => setPreviewClient(null)} className="w-full">
                Fechar Prévia
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
