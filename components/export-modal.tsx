"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, FileText, Users, BarChart3, Printer } from "lucide-react"
import { dataService } from "@/lib/data-service"
import { pdfGenerator } from "@/components/pdf-generator"

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const [exportType, setExportType] = useState<"transactions" | "clients" | "analytics">("transactions")
  const [exportFormat, setExportFormat] = useState<"csv" | "pdf">("csv")
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  })
  const [includeDetails, setIncludeDetails] = useState(true)
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    setIsExporting(true)

    try {
      let data: any[] = []
      let filename = ""
      let headers: string[] = []
      let reportTitle = ""

      switch (exportType) {
        case "transactions":
          data = dataService.exportTransactions(dateRange.startDate, dateRange.endDate)
          filename = `transacoes_${new Date().toISOString().split("T")[0]}`
          headers = ["Data", "Cliente", "Tipo", "Valor", "Descrição", "Operador"]
          reportTitle = "Relatório de Transações"
          break

        case "clients":
          data = dataService.exportClients()
          filename = `clientes_${new Date().toISOString().split("T")[0]}`
          headers = ["Nome", "Telefone", "Endereço", "Saldo", "Última Compra", "Status"]
          reportTitle = "Relatório de Clientes"
          break

        case "analytics":
          data = dataService.getDailyStats(30)
          filename = `analytics_${new Date().toISOString().split("T")[0]}`
          headers = ["Data", "Total Compras", "Total Pagamentos", "Saldo Líquido", "Nº Transações"]
          reportTitle = "Análise dos Últimos 30 Dias"
          break
      }

      if (exportFormat === "pdf") {
        // Generate PDF report
        await pdfGenerator.generateReport({
          title: reportTitle,
          subtitle:
            dateRange.startDate && dateRange.endDate
              ? `Período: ${new Date(dateRange.startDate).toLocaleDateString("pt-BR")} a ${new Date(dateRange.endDate).toLocaleDateString("pt-BR")}`
              : undefined,
          data,
          type: exportType,
        })
      } else {
        // Generate CSV file
        const csvContent = convertToCSV(data, headers, exportType)
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
        const link = document.createElement("a")
        const url = URL.createObjectURL(blob)
        link.setAttribute("href", url)
        link.setAttribute("download", `${filename}.csv`)
        link.style.visibility = "hidden"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }

      onClose()
    } catch (error) {
      console.error("Export error:", error)
      alert("Erro ao exportar dados. Tente novamente.")
    } finally {
      setIsExporting(false)
    }
  }

  const convertToCSV = (data: any[], headers: string[], type: string): string => {
    const csvRows = [headers.join(",")]

    data.forEach((item) => {
      let row: string[] = []

      switch (type) {
        case "transactions":
          row = [
            new Date(item.createdAt).toLocaleString("pt-BR"),
            `"${item.clientName}"`,
            item.type === "purchase" ? "Compra" : "Pagamento",
            item.amount.toFixed(2).replace(".", ","),
            `"${item.description || ""}"`,
            `"${item.createdBy}"`,
          ]
          break

        case "clients":
          row = [
            `"${item.name}"`,
            `"${item.phone || ""}"`,
            `"${item.address || ""}"`,
            item.balance.toFixed(2).replace(".", ","),
            new Date(item.lastPurchase).toLocaleDateString("pt-BR"),
            item.status === "active" ? "Ativo" : "Inativo",
          ]
          break

        case "analytics":
          row = [
            new Date(item.date).toLocaleDateString("pt-BR"),
            item.totalPurchases.toFixed(2).replace(".", ","),
            item.totalPayments.toFixed(2).replace(".", ","),
            item.netAmount.toFixed(2).replace(".", ","),
            item.transactionCount.toString(),
          ]
          break
      }

      csvRows.push(row.join(","))
    })

    return csvRows.join("\n")
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Exportar Relatórios</DialogTitle>
          <DialogDescription>Escolha o tipo de relatório e formato de exportação.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Export Type */}
          <div className="space-y-3">
            <Label>Tipo de Relatório</Label>
            <div className="grid grid-cols-1 gap-2">
              <Button
                variant={exportType === "transactions" ? "default" : "outline"}
                onClick={() => setExportType("transactions")}
                className="justify-start bg-transparent"
              >
                <FileText className="w-4 h-4 mr-2" />
                Transações
              </Button>
              <Button
                variant={exportType === "clients" ? "default" : "outline"}
                onClick={() => setExportType("clients")}
                className="justify-start bg-transparent"
              >
                <Users className="w-4 h-4 mr-2" />
                Clientes
              </Button>
              <Button
                variant={exportType === "analytics" ? "default" : "outline"}
                onClick={() => setExportType("analytics")}
                className="justify-start bg-transparent"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Análises (30 dias)
              </Button>
            </div>
          </div>

          {/* Export Format */}
          <div className="space-y-3">
            <Label>Formato</Label>
            <div className="flex gap-2">
              <Button
                variant={exportFormat === "csv" ? "default" : "outline"}
                onClick={() => setExportFormat("csv")}
                className="flex-1 bg-transparent"
              >
                <Download className="w-4 h-4 mr-2" />
                CSV
              </Button>
              <Button
                variant={exportFormat === "pdf" ? "default" : "outline"}
                onClick={() => setExportFormat("pdf")}
                className="flex-1 bg-transparent"
              >
                <Printer className="w-4 h-4 mr-2" />
                PDF
              </Button>
            </div>
          </div>

          {/* Date Range (only for transactions) */}
          {exportType === "transactions" && (
            <div className="space-y-3">
              <Label>Período (opcional)</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="startDate" className="text-xs">
                    Data Inicial
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={dateRange.startDate}
                    onChange={(e) => setDateRange((prev) => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate" className="text-xs">
                    Data Final
                  </Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={dateRange.endDate}
                    onChange={(e) => setDateRange((prev) => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Options */}
          <div className="space-y-3">
            <Label>Opções</Label>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includeDetails"
                checked={includeDetails}
                onCheckedChange={(checked) => setIncludeDetails(checked as boolean)}
              />
              <Label htmlFor="includeDetails" className="text-sm">
                Incluir detalhes completos
              </Label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancelar
            </Button>
            <Button onClick={handleExport} disabled={isExporting} className="flex-1">
              {isExporting ? (
                "Exportando..."
              ) : (
                <>
                  {exportFormat === "pdf" ? (
                    <Printer className="w-4 h-4 mr-2" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  Exportar {exportFormat.toUpperCase()}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
