"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
  Wifi,
  WifiOff,
  Cloud,
  Send as Sync,
  CheckCircle,
  AlertCircle,
  Clock,
  RefreshCw,
  Download,
  Upload,
} from "lucide-react"
import { syncService } from "@/lib/sync-service"

export function SyncStatusIndicator() {
  const [syncStatus, setSyncStatus] = useState(syncService.getSyncStatus())
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isManualSyncing, setIsManualSyncing] = useState(false)

  useEffect(() => {
    const unsubscribe = syncService.onStatusChange(setSyncStatus)
    return unsubscribe
  }, [])

  const handleManualSync = async () => {
    if (!syncStatus.isOnline) return

    setIsManualSyncing(true)
    try {
      await syncService.forcSync()
    } catch (error) {
      console.error("Manual sync failed:", error)
    } finally {
      setIsManualSyncing(false)
    }
  }

  const handleForceBackup = async () => {
    if (!syncStatus.isOnline) return

    try {
      await syncService.forceBackup()
    } catch (error) {
      console.error("Manual backup failed:", error)
    }
  }

  const getStatusIcon = () => {
    if (!syncStatus.isOnline) {
      return <WifiOff className="w-4 h-4 text-destructive" />
    }

    if (syncStatus.isSyncing || isManualSyncing) {
      return <RefreshCw className="w-4 h-4 text-primary animate-spin" />
    }

    if (syncStatus.pendingItems > 0) {
      return <Clock className="w-4 h-4 text-secondary" />
    }

    if (syncStatus.lastError) {
      return <AlertCircle className="w-4 h-4 text-destructive" />
    }

    return <CheckCircle className="w-4 h-4 text-primary" />
  }

  const getStatusText = () => {
    if (!syncStatus.isOnline) {
      return "Offline"
    }

    if (syncStatus.isSyncing || isManualSyncing) {
      return "Sincronizando..."
    }

    if (syncStatus.pendingItems > 0) {
      return `${syncStatus.pendingItems} pendente(s)`
    }

    if (syncStatus.lastError) {
      return "Erro na sincronização"
    }

    return "Sincronizado"
  }

  const getStatusVariant = (): "default" | "secondary" | "destructive" => {
    if (!syncStatus.isOnline || syncStatus.lastError) {
      return "destructive"
    }

    if (syncStatus.pendingItems > 0) {
      return "secondary"
    }

    return "default"
  }

  const backupInfo = syncService.getBackupInfo()

  return (
    <>
      <div className="flex items-center gap-1">
        <Badge
          variant={getStatusVariant()}
          className="cursor-pointer flex items-center gap-1 text-xs px-2 py-1"
          onClick={() => setIsDetailsOpen(true)}
        >
          {getStatusIcon()}
          <span className="hidden sm:inline">{getStatusText()}</span>
          <span className="sm:hidden">
            {syncStatus.isOnline ? "✓" : "✗"}
          </span>
        </Badge>

        {syncStatus.isOnline && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleManualSync}
            disabled={syncStatus.isSyncing || isManualSyncing}
            className="h-6 w-6 p-0"
          >
            <Sync className="w-3 h-3" />
          </Button>
        )}
      </div>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl">
              {syncStatus.isOnline ? <Wifi className="w-7 h-7" /> : <WifiOff className="w-7 h-7" />}
              Status de Sincronização
            </DialogTitle>
            <DialogDescription className="text-lg">Informações detalhadas sobre a sincronização de dados</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Status Cards - Horizontal Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Connection Status */}
            <Card className="border-2 border-primary/20">
              <CardContent className="p-4 h-full">
                <div className="flex items-center gap-2 mb-3">
                  {syncStatus.isOnline ? <Wifi className="w-4 h-4 text-primary" /> : <WifiOff className="w-4 h-4 text-destructive" />}
                  <h3 className="font-semibold text-sm truncate">Conexão</h3>
                </div>
                <Badge variant={syncStatus.isOnline ? "default" : "destructive"} className="text-xs px-2 py-1 w-full justify-center">
                  {syncStatus.isOnline ? "Online" : "Offline"}
                </Badge>
              </CardContent>
            </Card>

            {/* Sync Status */}
            <Card className="border-2 border-secondary/20">
              <CardContent className="p-4 h-full">
                <div className="flex items-center gap-2 mb-3">
                  {syncStatus.isSyncing || isManualSyncing ? (
                    <RefreshCw className="w-4 h-4 text-primary animate-spin" />
                  ) : syncStatus.pendingItems > 0 ? (
                    <Clock className="w-4 h-4 text-secondary" />
                  ) : syncStatus.lastError ? (
                    <AlertCircle className="w-4 h-4 text-destructive" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-primary" />
                  )}
                  <h3 className="font-semibold text-sm truncate">Sincronização</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs">Pendentes:</span>
                    <Badge variant={syncStatus.pendingItems > 0 ? "secondary" : "default"} className="text-xs px-2 py-1">
                      {syncStatus.pendingItems}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {syncStatus.lastSync ? new Date(syncStatus.lastSync).toLocaleDateString("pt-BR") : "Nunca"}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Backup Status */}
            <Card className="border-2 border-accent/20">
              <CardContent className="p-4 h-full">
                <div className="flex items-center gap-2 mb-3">
                  <Cloud className="w-4 h-4 text-accent" />
                  <h3 className="font-semibold text-sm truncate">Backup</h3>
                </div>
                <div className="space-y-2">
                  <Badge variant={backupInfo.exists ? "default" : "secondary"} className="text-xs px-2 py-1 w-full justify-center">
                    {backupInfo.exists ? "Disponível" : "Não encontrado"}
                  </Badge>
                  {backupInfo.exists && backupInfo.timestamp && (
                    <div className="text-xs text-muted-foreground truncate">
                      {new Date(backupInfo.timestamp).toLocaleDateString("pt-BR")}
                    </div>
                  )}
                  {backupInfo.size && (
                    <div className="text-xs text-muted-foreground">
                      {(backupInfo.size / 1024).toFixed(1)} KB
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            </div>

            {/* Error Display */}
            {syncStatus.lastError && (
              <Card className="border-destructive/20 bg-destructive/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-6 h-6 text-destructive" />
                    <div>
                      <h4 className="font-semibold text-destructive">Erro na Sincronização</h4>
                      <p className="text-sm text-destructive/80">{syncStatus.lastError}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Progress Display */}
            {(syncStatus.isSyncing || isManualSyncing) && (
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <RefreshCw className="w-6 h-6 text-primary animate-spin" />
                    <h4 className="font-semibold text-primary">Sincronizando...</h4>
                  </div>
                  <Progress value={undefined} className="h-3" />
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-center">Ações</h3>
              <div className="flex justify-center gap-4">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleManualSync}
                  disabled={!syncStatus.isOnline || syncStatus.isSyncing || isManualSyncing}
                  className="bg-transparent h-14 text-base min-w-[180px]"
                >
                  <Upload className="w-6 h-6 mr-3" />
                  Sincronizar Agora
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleForceBackup}
                  disabled={!syncStatus.isOnline}
                  className="bg-transparent h-14 text-base min-w-[180px]"
                >
                  <Cloud className="w-6 h-6 mr-3" />
                  Fazer Backup
                </Button>
              </div>
              {backupInfo.exists && (
                <div className="flex justify-center">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={async () => {
                      const success = await syncService.restoreFromBackup()
                      if (success) {
                        alert("Backup restaurado com sucesso! Recarregue a página.")
                      } else {
                        alert("Erro ao restaurar backup.")
                      }
                    }}
                    className="bg-transparent h-14 text-base min-w-[180px]"
                  >
                    <Download className="w-6 h-6 mr-3" />
                    Restaurar Backup
                  </Button>
                </div>
              )}
            </div>

            {/* Debug Actions (only in development) */}
            {process.env.NODE_ENV === "development" && (
              <Card className="border-dashed">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground">Debug</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      syncService.clearSyncQueue()
                      alert("Fila de sincronização limpa")
                    }}
                    className="w-full bg-transparent text-xs"
                  >
                    Limpar Fila de Sync
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
