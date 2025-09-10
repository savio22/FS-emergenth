"use client"

import { PinLogin } from "@/components/pin-login"
import { TabletInterface } from "@/components/tablet-interface"
import { AdminDashboard } from "@/components/admin-dashboard"
import { useApp } from "@/contexts/app-context"

export default function HomePage() {
  const { state, login, logout, deviceType } = useApp()

  if (!state.isAuthenticated) {
    return <PinLogin onLogin={login} />
  }

  // Show tablet interface for cashier role or when on tablet device
  if (state.userRole === "cashier" || deviceType === "tablet") {
    return <TabletInterface onLogout={logout} />
  }

  // Show admin dashboard for admin role on desktop/mobile
  return <AdminDashboard onLogout={logout} />
}
