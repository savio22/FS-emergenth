"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { useDevice } from "@/hooks/use-device"
import type { DailyStats } from "@/types"

interface AnalyticsChartProps {
  data: DailyStats[]
}

export function AnalyticsChart({ data }: AnalyticsChartProps) {
  const { type: deviceType } = useDevice()
  const isTablet = deviceType === "tablet"
  
  // Format data for chart (reverse to show chronological order)
  const chartData = data
    .slice()
    .reverse()
    .map((stat) => ({
      date: new Date(stat.date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
      compras: stat.totalPurchases,
      pagamentos: stat.totalPayments,
      transacoes: stat.transactionCount,
    }))

  return (
    <div className={isTablet ? "h-96" : "h-80"}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart 
          data={chartData} 
          margin={{ 
            top: 20, 
            right: isTablet ? 40 : 30, 
            left: isTablet ? 30 : 20, 
            bottom: isTablet ? 10 : 5 
          }}
        >
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis 
            dataKey="date" 
            fontSize={isTablet ? 14 : 12} 
            tick={{ fill: "hsl(var(--muted-foreground))" }} 
          />
          <YAxis 
            fontSize={isTablet ? 14 : 12} 
            tick={{ fill: "hsl(var(--muted-foreground))" }} 
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: isTablet ? "14px" : "12px",
            }}
            formatter={(value: number, name: string) => [
              `R$ ${value.toFixed(2)}`,
              name === "compras" ? "Compras" : name === "pagamentos" ? "Pagamentos" : "Transações",
            ]}
          />
          <Legend
            formatter={(value) =>
              value === "compras" ? "Compras" : value === "pagamentos" ? "Pagamentos" : "Transações"
            }
          />
          <Bar dataKey="compras" fill="hsl(var(--destructive))" name="compras" radius={[2, 2, 0, 0]} />
          <Bar dataKey="pagamentos" fill="hsl(var(--primary))" name="pagamentos" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
