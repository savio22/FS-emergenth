"use client"
import { dataService } from "@/lib/data-service"

interface SyncQueueItem {
  id: string
  type: "client_create" | "client_update" | "transaction_create"
  data: any
  timestamp: string
  retryCount: number
}

interface SyncStatus {
  isOnline: boolean
  lastSync: string | null
  pendingItems: number
  isSyncing: boolean
  lastError: string | null
}

class SyncService {
  private readonly SYNC_QUEUE_KEY = "crédito_sync_queue"
  private readonly LAST_SYNC_KEY = "crédito_last_sync"
  private readonly CLOUD_BACKUP_KEY = "crédito_cloud_backup"

  private syncStatus: SyncStatus = {
    isOnline: true,
    lastSync: null,
    pendingItems: 0,
    isSyncing: false,
    lastError: null,
  }

  private statusListeners: ((status: SyncStatus) => void)[] = []
  private syncInterval: NodeJS.Timeout | null = null

  constructor() {
    this.initializeSync()
  }

  private initializeSync() {
    if (typeof window === "undefined") return

    // Load last sync time
    const lastSync = localStorage.getItem(this.LAST_SYNC_KEY)
    if (lastSync) {
      this.syncStatus.lastSync = lastSync
    }

    // Set up online/offline detection
    this.updateOnlineStatus()
    window.addEventListener("online", this.handleOnline.bind(this))
    window.addEventListener("offline", this.handleOffline.bind(this))

    // Load pending sync items
    this.updatePendingCount()

    // Start periodic sync when online
    if (this.syncStatus.isOnline) {
      this.startPeriodicSync()
    }

    // Notify listeners of initial status
    this.notifyStatusChange()
  }

  private updateOnlineStatus() {
    this.syncStatus.isOnline = navigator.onLine
  }

  private handleOnline() {
    console.log("[Sync] Connection restored - starting sync")
    this.syncStatus.isOnline = true
    this.syncStatus.lastError = null
    this.startPeriodicSync()
    this.syncPendingItems()
    this.notifyStatusChange()
  }

  private handleOffline() {
    console.log("[Sync] Connection lost - entering offline mode")
    this.syncStatus.isOnline = false
    this.stopPeriodicSync()
    this.notifyStatusChange()
  }

  private startPeriodicSync() {
    if (this.syncInterval) return

    // Sync every 5 minutes when online
    this.syncInterval = setInterval(
      () => {
        if (this.syncStatus.isOnline && !this.syncStatus.isSyncing) {
          this.syncPendingItems()
        }
      },
      5 * 60 * 1000,
    )
  }

  private stopPeriodicSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
  }

  // Add item to sync queue
  addToSyncQueue(type: SyncQueueItem["type"], data: any) {
    const queueItem: SyncQueueItem = {
      id: this.generateId(),
      type,
      data,
      timestamp: new Date().toISOString(),
      retryCount: 0,
    }

    const queue = this.getSyncQueue()
    queue.push(queueItem)
    this.saveSyncQueue(queue)
    this.updatePendingCount()

    console.log(`[Sync] Added to queue: ${type}`, queueItem)

    // Try to sync immediately if online
    if (this.syncStatus.isOnline && !this.syncStatus.isSyncing) {
      setTimeout(() => this.syncPendingItems(), 1000)
    }

    this.notifyStatusChange()
  }

  // Get sync queue from localStorage
  private getSyncQueue(): SyncQueueItem[] {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(this.SYNC_QUEUE_KEY)
    return stored ? JSON.parse(stored) : []
  }

  // Save sync queue to localStorage
  private saveSyncQueue(queue: SyncQueueItem[]) {
    if (typeof window === "undefined") return
    localStorage.setItem(this.SYNC_QUEUE_KEY, JSON.stringify(queue))
  }

  // Update pending items count
  private updatePendingCount() {
    const queue = this.getSyncQueue()
    this.syncStatus.pendingItems = queue.length
  }

  // Sync all pending items
  async syncPendingItems(): Promise<void> {
    if (!this.syncStatus.isOnline || this.syncStatus.isSyncing) {
      return
    }

    const queue = this.getSyncQueue()
    if (queue.length === 0) {
      return
    }

    console.log(`[Sync] Starting sync of ${queue.length} items`)
    this.syncStatus.isSyncing = true
    this.syncStatus.lastError = null
    this.notifyStatusChange()

    const successfulItems: string[] = []
    const failedItems: SyncQueueItem[] = []

    for (const item of queue) {
      try {
        await this.syncItem(item)
        successfulItems.push(item.id)
        console.log(`[Sync] Successfully synced: ${item.type}`)
      } catch (error) {
        console.error(`[Sync] Failed to sync item: ${item.type}`, error)
        item.retryCount++

        // Remove items that have failed too many times
        if (item.retryCount < 3) {
          failedItems.push(item)
        } else {
          console.warn(`[Sync] Dropping item after 3 failed attempts: ${item.type}`)
        }
      }
    }

    // Update queue with only failed items
    this.saveSyncQueue(failedItems)
    this.updatePendingCount()

    // Update sync status
    this.syncStatus.isSyncing = false
    this.syncStatus.lastSync = new Date().toISOString()
    localStorage.setItem(this.LAST_SYNC_KEY, this.syncStatus.lastSync)

    if (failedItems.length > 0) {
      this.syncStatus.lastError = `${failedItems.length} item(s) failed to sync`
    }

    console.log(`[Sync] Completed: ${successfulItems.length} successful, ${failedItems.length} failed`)
    this.notifyStatusChange()

    // Perform cloud backup after successful sync
    if (successfulItems.length > 0) {
      this.performCloudBackup()
    }
  }

  // Sync individual item
  private async syncItem(item: SyncQueueItem): Promise<void> {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // In a real implementation, this would make actual API calls
    switch (item.type) {
      case "client_create":
        console.log("[Sync API] Creating client:", item.data.name)
        break
      case "client_update":
        console.log("[Sync API] Updating client:", item.data.name)
        break
      case "transaction_create":
        console.log("[Sync API] Creating transaction:", item.data.clientName, item.data.amount)
        break
    }

    // Simulate occasional failures (10% failure rate)
    if (Math.random() < 0.1) {
      throw new Error("Simulated sync failure")
    }
  }

  // Perform cloud backup
  private async performCloudBackup(): Promise<void> {
    try {
      console.log("[Sync] Starting cloud backup...")

      const clients = dataService.exportClients()
      const transactions = dataService.exportTransactions()

      const backupData = {
        clients,
        transactions,
        timestamp: new Date().toISOString(),
        version: "1.0",
      }

      // In a real implementation, this would upload to cloud storage
      localStorage.setItem(this.CLOUD_BACKUP_KEY, JSON.stringify(backupData))

      console.log("[Sync] Cloud backup completed successfully")
    } catch (error) {
      console.error("[Sync] Cloud backup failed:", error)
    }
  }

  // Force manual sync
  async forcSync(): Promise<void> {
    if (!this.syncStatus.isOnline) {
      throw new Error("Cannot sync while offline")
    }

    await this.syncPendingItems()
  }

  // Force manual backup
  async forceBackup(): Promise<void> {
    if (!this.syncStatus.isOnline) {
      throw new Error("Cannot backup while offline")
    }

    await this.performCloudBackup()
  }

  // Get current sync status
  getSyncStatus(): SyncStatus {
    return { ...this.syncStatus }
  }

  // Subscribe to sync status changes
  onStatusChange(callback: (status: SyncStatus) => void): () => void {
    this.statusListeners.push(callback)

    // Return unsubscribe function
    return () => {
      const index = this.statusListeners.indexOf(callback)
      if (index > -1) {
        this.statusListeners.splice(index, 1)
      }
    }
  }

  // Notify all listeners of status change
  private notifyStatusChange() {
    this.statusListeners.forEach((callback) => {
      try {
        callback({ ...this.syncStatus })
      } catch (error) {
        console.error("[Sync] Error in status listener:", error)
      }
    })
  }

  // Restore from cloud backup
  async restoreFromBackup(): Promise<boolean> {
    try {
      const backupData = localStorage.getItem(this.CLOUD_BACKUP_KEY)
      if (!backupData) {
        throw new Error("No backup found")
      }

      const backup = JSON.parse(backupData)

      // Restore clients
      if (backup.clients) {
        localStorage.setItem("crédito_clients", JSON.stringify(backup.clients))
      }

      // Restore transactions
      if (backup.transactions) {
        localStorage.setItem("crédito_transactions", JSON.stringify(backup.transactions))
      }

      console.log("[Sync] Successfully restored from backup")
      return true
    } catch (error) {
      console.error("[Sync] Failed to restore from backup:", error)
      return false
    }
  }

  // Get backup info
  getBackupInfo(): { exists: boolean; timestamp?: string; size?: number } {
    try {
      const backupData = localStorage.getItem(this.CLOUD_BACKUP_KEY)
      if (!backupData) {
        return { exists: false }
      }

      const backup = JSON.parse(backupData)
      return {
        exists: true,
        timestamp: backup.timestamp,
        size: new Blob([backupData]).size,
      }
    } catch (error) {
      return { exists: false }
    }
  }

  // Clear sync queue (for testing)
  clearSyncQueue() {
    localStorage.removeItem(this.SYNC_QUEUE_KEY)
    this.updatePendingCount()
    this.notifyStatusChange()
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  // Cleanup
  destroy() {
    this.stopPeriodicSync()
    window.removeEventListener("online", this.handleOnline.bind(this))
    window.removeEventListener("offline", this.handleOffline.bind(this))
    this.statusListeners = []
  }
}

export const syncService = new SyncService()
