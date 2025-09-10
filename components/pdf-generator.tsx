"use client"

import type { Client, Transaction } from "@/types"

interface PDFReportData {
  title: string
  subtitle?: string
  data: any[]
  type: "clients" | "transactions" | "analytics"
}

class PDFGenerator {
  // Generate PDF report (using browser's print functionality)
  async generateReport(reportData: PDFReportData): Promise<void> {
    const printWindow = window.open("", "_blank")
    if (!printWindow) {
      throw new Error("Não foi possível abrir a janela de impressão")
    }

    const htmlContent = this.generateHTMLReport(reportData)

    printWindow.document.write(htmlContent)
    printWindow.document.close()

    // Wait for content to load then trigger print
    printWindow.onload = () => {
      printWindow.print()
      printWindow.close()
    }
  }

  private generateHTMLReport(reportData: PDFReportData): string {
    const { title, subtitle, data, type } = reportData
    const currentDate = new Date().toLocaleDateString("pt-BR")

    let tableContent = ""

    switch (type) {
      case "clients":
        tableContent = this.generateClientsTable(data as Client[])
        break
      case "transactions":
        tableContent = this.generateTransactionsTable(data as Transaction[])
        break
      case "analytics":
        tableContent = this.generateAnalyticsTable(data)
        break
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${title}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 20px;
              color: #333;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #15803d;
              padding-bottom: 20px;
            }
            .header h1 {
              color: #15803d;
              margin: 0;
              font-size: 24px;
            }
            .header p {
              margin: 5px 0;
              color: #666;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: left;
            }
            th {
              background-color: #f0fdf4;
              color: #15803d;
              font-weight: bold;
            }
            tr:nth-child(even) {
              background-color: #f9f9f9;
            }
            .total-row {
              background-color: #f0fdf4 !important;
              font-weight: bold;
            }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 12px;
              color: #666;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🍞 Sistema - Padaria Moderna</h1>
            <h2>${title}</h2>
            ${subtitle ? `<p>${subtitle}</p>` : ""}
            <p>Relatório gerado em: ${currentDate}</p>
          </div>
          
          ${tableContent}
          
          <div class="footer">
            <p>Relatório gerado automaticamente pelo Sistema de Fiado</p>
            <p>© ${new Date().getFullYear()} - Todos os direitos reservados</p>
          </div>
        </body>
      </html>
    `
  }

  private generateClientsTable(clients: Client[]): string {
    const totalBalance = clients.reduce((sum, c) => sum + c.balance, 0)
    const clientsWithDebt = clients.filter((c) => c.balance > 0).length

    return `
      <div style="margin-bottom: 20px;">
        <h3>Resumo</h3>
        <p><strong>Total de Clientes:</strong> ${clients.length}</p>
        <p><strong>Clientes com Débito:</strong> ${clientsWithDebt}</p>
        <p><strong>Saldo Total em Aberto:</strong> R$ ${totalBalance.toFixed(2)}</p>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Telefone</th>
            <th>Saldo</th>
            <th>Última Compra</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${clients
            .map(
              (client) => `
            <tr>
              <td>${client.name}</td>
              <td>${client.phone || "-"}</td>
              <td style="color: ${client.balance > 0 ? "#dc2626" : "#15803d"}">
                R$ ${client.balance.toFixed(2)}
              </td>
              <td>${new Date(client.lastPurchase).toLocaleDateString("pt-BR")}</td>
              <td>${client.status === "active" ? "Ativo" : "Inativo"}</td>
            </tr>
          `,
            )
            .join("")}
          <tr class="total-row">
            <td colspan="2"><strong>TOTAL</strong></td>
            <td><strong>R$ ${totalBalance.toFixed(2)}</strong></td>
            <td colspan="2"></td>
          </tr>
        </tbody>
      </table>
    `
  }

  private generateTransactionsTable(transactions: Transaction[]): string {
    const totalPurchases = transactions.filter((t) => t.type === "purchase").reduce((sum, t) => sum + t.amount, 0)
    const totalPayments = transactions.filter((t) => t.type === "payment").reduce((sum, t) => sum + t.amount, 0)

    return `
      <div style="margin-bottom: 20px;">
        <h3>Resumo</h3>
        <p><strong>Total de Transações:</strong> ${transactions.length}</p>
        <p><strong>Total em Compras:</strong> R$ ${totalPurchases.toFixed(2)}</p>
        <p><strong>Total em Pagamentos:</strong> R$ ${totalPayments.toFixed(2)}</p>
        <p><strong>Saldo Líquido:</strong> R$ ${(totalPurchases - totalPayments).toFixed(2)}</p>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Cliente</th>
            <th>Tipo</th>
            <th>Valor</th>
            <th>Operador</th>
          </tr>
        </thead>
        <tbody>
          ${transactions
            .map(
              (transaction) => `
            <tr>
              <td>${new Date(transaction.createdAt).toLocaleString("pt-BR")}</td>
              <td>${transaction.clientName}</td>
              <td style="color: ${transaction.type === "purchase" ? "#dc2626" : "#15803d"}">
                ${transaction.type === "purchase" ? "Compra" : "Pagamento"}
              </td>
              <td style="color: ${transaction.type === "purchase" ? "#dc2626" : "#15803d"}">
                ${transaction.type === "purchase" ? "+" : "-"}R$ ${transaction.amount.toFixed(2)}
              </td>
              <td>${transaction.createdBy}</td>
            </tr>
          `,
            )
            .join("")}
          <tr class="total-row">
            <td colspan="3"><strong>TOTAIS</strong></td>
            <td><strong>Compras: R$ ${totalPurchases.toFixed(2)} | Pagamentos: R$ ${totalPayments.toFixed(2)}</strong></td>
            <td></td>
          </tr>
        </tbody>
      </table>
    `
  }

  private generateAnalyticsTable(data: any[]): string {
    return `
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Compras</th>
            <th>Pagamentos</th>
            <th>Saldo Líquido</th>
            <th>Nº Transações</th>
          </tr>
        </thead>
        <tbody>
          ${data
            .map(
              (stat) => `
            <tr>
              <td>${new Date(stat.date).toLocaleDateString("pt-BR")}</td>
              <td style="color: #dc2626">R$ ${stat.totalPurchases.toFixed(2)}</td>
              <td style="color: #15803d">R$ ${stat.totalPayments.toFixed(2)}</td>
              <td style="color: ${stat.netAmount >= 0 ? "#15803d" : "#dc2626"}">
                R$ ${stat.netAmount.toFixed(2)}
              </td>
              <td>${stat.transactionCount}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>
    `
  }
}

export const pdfGenerator = new PDFGenerator()
