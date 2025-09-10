"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useResponsiveStyles } from "@/hooks/use-responsive-styles"
import { LucideIcon } from "lucide-react"

interface ActionCardProps {
  title: string
  description: string
  icon: LucideIcon
  onClick: () => void
  variant?: "primary" | "secondary" | "accent"
  size?: "large" | "medium" | "small"
}

export function ActionCard({ 
  title, 
  description, 
  icon: Icon, 
  onClick, 
  variant = "secondary",
  size = "medium"
}: ActionCardProps) {
  const { isTablet } = useResponsiveStyles()
  const [isHovered, setIsHovered] = useState(false)

  const variantClasses = {
    primary: `
      relative overflow-hidden
      bg-gradient-to-br from-green-50 via-white to-emerald-50 
      border-2 border-green-200/50 
      hover:border-green-300
      hover:shadow-2xl hover:shadow-green-500/20
      hover:scale-[1.02] 
      transition-all duration-500 ease-out
      group
    `,
    secondary: `
      relative overflow-hidden
      bg-gradient-to-br from-lime-50 via-white to-green-50
      border border-lime-200/60
      hover:border-lime-300
      hover:shadow-xl hover:shadow-lime-500/15
      hover:scale-[1.02]
      transition-all duration-400 ease-out
      group
    `,
    accent: `
      relative overflow-hidden
      bg-gradient-to-br from-emerald-50 via-white to-teal-50
      border border-emerald-200/60
      hover:border-emerald-300
      hover:shadow-xl hover:shadow-emerald-500/15
      hover:scale-[1.02]
      transition-all duration-400 ease-out
      group
    `
  }

  const iconVariantClasses = {
    primary: `
      bg-gradient-to-br from-green-500 to-emerald-600 
      text-white shadow-lg
      group-hover:shadow-xl group-hover:shadow-green-500/30
      group-hover:scale-110
      transition-all duration-300 ease-out
    `,
    secondary: `
      bg-gradient-to-br from-lime-500 to-green-500 
      text-white shadow-lg
      group-hover:shadow-xl group-hover:shadow-lime-500/30
      group-hover:scale-110
      transition-all duration-300 ease-out
    `,
    accent: `
      bg-gradient-to-br from-emerald-500 to-teal-600 
      text-white shadow-lg
      group-hover:shadow-xl group-hover:shadow-emerald-500/30
      group-hover:scale-110
      transition-all duration-300 ease-out
    `
  }

  const sizeClasses = {
    large: {
      container: isTablet ? "p-8" : "p-6 lg:p-7",
      icon: isTablet ? "w-28 h-28" : "w-20 h-20 lg:w-24 lg:h-24",
      iconSize: isTablet ? "w-14 h-14" : "w-10 h-10 lg:w-12 lg:h-12",
      title: isTablet ? "text-4xl" : "text-xl lg:text-2xl",
      description: isTablet ? "text-lg" : "text-base lg:text-lg"
    },
    medium: {
      container: isTablet ? "p-6" : "p-4 lg:p-5",
      icon: isTablet ? "w-24 h-24" : "w-14 h-14 lg:w-16 lg:h-16",
      iconSize: isTablet ? "w-12 h-12" : "w-7 h-7 lg:w-8 lg:h-8",
      title: isTablet ? "text-2xl" : "text-lg lg:text-xl",
      description: isTablet ? "text-base" : "text-sm lg:text-base"
    },
    small: {
      container: "p-4",
      icon: "w-12 h-12",
      iconSize: "w-6 h-6",
      title: "text-base",
      description: "text-sm"
    }
  }

  const currentSize = sizeClasses[size]

  return (
    <Card
      className={variantClasses[variant]}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated background overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Floating particles effect */}
      {isHovered && (
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-4 left-4 w-1 h-1 bg-green-400 rounded-full animate-ping" />
          <div className="absolute top-8 right-6 w-1 h-1 bg-emerald-400 rounded-full animate-ping delay-300" />
          <div className="absolute bottom-6 left-8 w-1 h-1 bg-lime-400 rounded-full animate-ping delay-700" />
        </div>
      )}

      <CardContent className={`relative z-10 text-center ${currentSize.container}`}>
        <div className={`${iconVariantClasses[variant]} rounded-2xl flex items-center justify-center mx-auto mb-4 ${currentSize.icon} ring-2 ring-white/20`}>
          <Icon className={`${currentSize.iconSize} drop-shadow-sm`} />
        </div>
        
        <h3 className={`font-bold mb-3 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent group-hover:from-gray-900 group-hover:to-gray-700 transition-all duration-300 ${currentSize.title}`}>
          {title}
        </h3>
        
        <p className={`text-gray-600 group-hover:text-gray-700 transition-colors duration-300 ${currentSize.description}`}>
          {description}
        </p>

        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
      </CardContent>
    </Card>
  )
}
