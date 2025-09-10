"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShoppingBag, Shield, Sparkles } from "lucide-react"

interface PinLoginProps {
  onLogin: (role: "cashier" | "admin") => void
}

export function PinLogin({ onLogin }: PinLoginProps) {
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [selectedRole, setSelectedRole] = useState<"cashier" | "admin">("cashier")
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Default PINs - in production, these should be stored securely
  const CASHIER_PIN = "1234"
  const ADMIN_PIN = "9999"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    // Simulate loading for better UX
    await new Promise(resolve => setTimeout(resolve, 800))

    if (selectedRole === "cashier" && pin === CASHIER_PIN) {
      onLogin("cashier")
    } else if (selectedRole === "admin" && pin === ADMIN_PIN) {
      onLogin("admin")
    } else {
      setError("PIN incorreto. Tente novamente.")
      setPin("")
      setIsLoading(false)
    }
  }

  const handlePinInput = (value: string) => {
    if (value.length <= 4) {
      setPin(value)
      setError("")
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-green-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(34,197,94,0.1)_0%,_transparent_50%)]" />
        <div className="absolute top-10 left-10 w-64 h-64 bg-gradient-to-r from-green-200/30 to-emerald-200/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-gradient-to-r from-lime-200/30 to-green-300/30 rounded-full blur-2xl animate-pulse delay-700" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-emerald-100/20 to-green-200/20 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Login Card */}
      <div className={`relative z-10 w-full max-w-md transition-all duration-1000 ${mounted ? 'animate-in slide-in-from-bottom-4 fade-in' : 'opacity-0'}`}>
        <Card className="backdrop-blur-sm bg-white/90 shadow-2xl border-0 ring-1 ring-green-100/50">
          <CardHeader className="text-center pb-8">
            {/* Logo with Animation */}
            <div className="mx-auto mb-6 relative">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg ring-4 ring-green-100/50 transition-all duration-300 hover:scale-110 hover:shadow-xl">
                <ShoppingBag className="w-10 h-10 text-white drop-shadow-sm" />
              </div>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-bounce delay-1000">
                <Sparkles className="w-3 h-3 text-white" />
              </div>
            </div>
            
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">
              Padaria Moderna
            </CardTitle>
            <CardDescription className="text-green-600/80 text-base font-medium mt-2">
              Sistema de Crédito Inteligente
            </CardDescription>
          </CardHeader>

          <CardContent className="pb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Role Selection */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant={selectedRole === "cashier" ? "default" : "outline"}
                    onClick={() => setSelectedRole("cashier")}
                    className={`flex items-center gap-2 h-12 transition-all duration-300 ${
                      selectedRole === "cashier" 
                        ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg scale-105" 
                        : "hover:bg-green-50 hover:border-green-300 hover:scale-105"
                    }`}
                    disabled={isLoading}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Caixa
                  </Button>
                  <Button
                    type="button"
                    variant={selectedRole === "admin" ? "default" : "outline"}
                    onClick={() => setSelectedRole("admin")}
                    className={`flex items-center gap-2 h-12 transition-all duration-300 ${
                      selectedRole === "admin" 
                        ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg scale-105" 
                        : "hover:bg-green-50 hover:border-green-300 hover:scale-105"
                    }`}
                    disabled={isLoading}
                  >
                    <Shield className="w-4 h-4" />
                    Admin
                  </Button>
                </div>

                {/* PIN Input */}
                <div className="space-y-3">
                  <Label htmlFor="pin" className="text-green-700 font-semibold">PIN de Acesso</Label>
                  <div className="relative">
                    <Input
                      id="pin"
                      type="password"
                      placeholder="••••"
                      value={pin}
                      onChange={(e) => handlePinInput(e.target.value)}
                      className="text-center text-xl tracking-widest h-14 bg-white/80 border-green-200 focus:border-green-400 focus:ring-green-400/20 transition-all duration-300"
                      maxLength={4}
                      autoFocus
                      disabled={isLoading}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-green-100/20 to-transparent rounded-md pointer-events-none opacity-0 animate-pulse" />
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 animate-in slide-in-from-top-2">
                  <p className="text-red-600 text-sm text-center font-medium">{error}</p>
                </div>
              )}

              {/* Login Button */}
              <Button 
                type="submit" 
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                disabled={isLoading || pin.length < 4}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Entrando...
                  </div>
                ) : (
                  "Entrar"
                )}
              </Button>
            </form>

            {/* PIN Info */}
            <div className="mt-8 p-4 bg-green-50/50 rounded-lg border border-green-100">
              <div className="text-xs text-green-600/70 text-center space-y-1">
                <p className="font-medium">PINs de Demonstração:</p>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="bg-white/60 p-2 rounded text-center">
                    <p className="font-semibold text-green-700">Caixa</p>
                    <p className="font-mono text-green-600">1234</p>
                  </div>
                  <div className="bg-white/60 p-2 rounded text-center">
                    <p className="font-semibold text-green-700">Admin</p>
                    <p className="font-mono text-green-600">9999</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
