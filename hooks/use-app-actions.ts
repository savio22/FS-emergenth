"use client"

import { useCallback } from "react"
import { useApp } from "@/contexts/app-context"
import { dataService } from "@/lib/data-service"
import type { Client, Transaction } from "@/types"

export function useAppActions() {
  const { state, setScreen, setSelectedClient, setPurchaseAmount, addTransaction, loadData } = useApp()

  const handleClientSelect = useCallback((client: Client) => {
    setSelectedClient(client)
    if (state.currentScreen === "client-search") {
      setScreen("numeric-input")
    }
  }, [state.currentScreen, setSelectedClient, setScreen])

  const handleAmountConfirm = useCallback((amount: string) => {
    if (!state.selectedClient) return

    setPurchaseAmount(amount)

    // Save the transaction
    addTransaction({
      clientId: state.selectedClient.id,
      clientName: state.selectedClient.name,
      type: "purchase",
      amount: Number.parseFloat(amount.replace(",", ".")),
      description: "Compra registrada no caixa",
      createdBy: "Caixa",
    })

    // Reset and go back to home
    setSelectedClient(null)
    setPurchaseAmount("")
    setScreen("home")
  }, [state.selectedClient, setPurchaseAmount, addTransaction, setSelectedClient, setScreen])

  const handlePaymentConfirm = useCallback((client: Client) => {
    // Save the payment transaction
    addTransaction({
      clientId: client.id,
      clientName: client.name,
      type: "payment",
      amount: client.balance,
      description: "Pagamento mensal completo",
      createdBy: "Caixa",
    })

    setScreen("home")
  }, [addTransaction, setScreen])

  const goBack = useCallback(() => {
    switch (state.currentScreen) {
      case "client-search":
      case "payment":
      case "clients":
      case "history":
        setScreen("home")
        break
      case "numeric-input":
        setScreen("client-search")
        break
      default:
        setScreen("home")
    }

    if (state.currentScreen === "home") {
      setSelectedClient(null)
      setPurchaseAmount("")
    }
  }, [state.currentScreen, setScreen, setSelectedClient, setPurchaseAmount])

  const navigateToScreen = useCallback((screen: typeof state.currentScreen) => {
    setScreen(screen)
  }, [setScreen])

  return {
    handleClientSelect,
    handleAmountConfirm,
    handlePaymentConfirm,
    goBack,
    navigateToScreen,
  }
}
