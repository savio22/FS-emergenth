"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useResponsiveStyles } from "@/hooks/use-responsive-styles"
import { LucideIcon } from "lucide-react"

interface MetricCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: "up" | "down" | "neutral"
  color?: "primary" | "secondary" | "destructive" | "muted"
}

export function MetricCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  trend = "neutral",
  color = "primary" 
}: MetricCardProps) {
  const { isTablet, getIconSize, getTextSize, getCardPadding } = useResponsiveStyles()

  const colorClasses = {
    primary: "text-primary",
    secondary: "text-secondary", 
    destructive: "text-destructive",
    muted: "text-muted-foreground"
  }

  return (
    <Card>
      <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isTablet ? 'pb-3' : 'pb-2'}`}>
        <CardTitle className={`font-medium ${isTablet ? 'text-base' : 'text-sm'}`}>
          {title}
        </CardTitle>
        <Icon className={`${colorClasses[color]} ${getIconSize('secondary')}`} />
      </CardHeader>
      <CardContent>
        <div className={`font-bold ${colorClasses[color]} ${isTablet ? 'text-3xl' : 'text-2xl'}`}>
          {value}
        </div>
        {description && (
          <p className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs'}`}>
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
