"use client"

import { Button } from "@/components/ui/button"
import { SyncStatusIndicator } from "@/components/sync-status-indicator"
import { useResponsiveStyles } from "@/hooks/use-responsive-styles"
import { LogOut, Sparkles } from "lucide-react"

interface AppHeaderProps {
  title: string
  subtitle: string
  onLogout: () => void
  showSyncStatus?: boolean
}

export function AppHeader({ title, subtitle, onLogout, showSyncStatus = true }: AppHeaderProps) {
  const { isTablet, isMobile, getButtonSize } = useResponsiveStyles()

  return (
    <div className="relative mb-6 sm:mb-8">
      {/* Background decoration */}
      <div className="absolute -top-2 -left-2 w-24 h-24 bg-gradient-to-br from-green-100/50 to-emerald-100/30 rounded-full blur-2xl" />
      
      <div className="relative flex justify-between items-center">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className={`font-bold bg-gradient-to-r from-green-800 via-emerald-700 to-green-600 bg-clip-text text-transparent ${
              isTablet ? 'text-4xl' : isMobile ? 'text-2xl' : 'text-2xl lg:text-3xl'
            }`}>
              {title}
            </h1>
            <div className="w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-pulse">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
          </div>
          <p className={`text-green-600/80 font-medium ${isTablet ? 'text-lg' : 'text-base'}`}>
            {subtitle}
          </p>
        </div>
        
        <div className={`flex items-center ${isMobile ? 'gap-2' : 'gap-3 sm:gap-4'}`}>
          {showSyncStatus && (
            <div className={`${isMobile ? 'hidden' : ''} scale-110`}>
              <SyncStatusIndicator />
            </div>
          )}
          <Button 
            variant="outline" 
            onClick={onLogout} 
            className={`flex items-center gap-2 bg-white/80 backdrop-blur-sm border-red-200 hover:bg-red-50 hover:border-red-300 hover:shadow-lg transition-all duration-300 group ${
              isTablet ? 'h-12 px-4' : isMobile ? 'h-10 px-3' : 'h-10'
            }`}
            size={getButtonSize() as any}
          >
            <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
            {!isMobile && <span className="font-medium">Sair</span>}
          </Button>
        </div>
      </div>
    </div>
  )
}
