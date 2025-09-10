"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Backpack as Backspace } from "lucide-react"
import { useResponsiveStyles } from "@/hooks/use-responsive-styles"

interface NumericKeypadProps {
  onConfirm: (amount: string) => void
  title?: string
}

export function NumericKeypad({ onConfirm, title = "Digite o valor" }: NumericKeypadProps) {
  const [amount, setAmount] = useState("")
  const { isTablet } = useResponsiveStyles()

  // Keyboard event listener
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const key = event.key
      
      // Handle number keys
      if (key >= '0' && key <= '9') {
        handleNumberClick(key)
      }
      // Handle backspace
      else if (key === 'Backspace') {
        event.preventDefault()
        handleBackspace()
      }
      // Handle Enter
      else if (key === 'Enter') {
        event.preventDefault()
        handleConfirm()
      }
      // Handle Escape
      else if (key === 'Escape') {
        event.preventDefault()
        handleClear()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [amount])

  const handleNumberClick = (num: string) => {
    if (amount.length < 6) {
      // Reduced max length for better UX
      setAmount((prev) => prev + num)
    }
  }

  const handleBackspace = () => {
    setAmount((prev) => prev.slice(0, -1))
  }

  const handleClear = () => {
    setAmount("")
  }

  const handleConfirm = () => {
    if (amount && Number.parseFloat(formatToCurrency(amount)) > 0) {
      onConfirm(formatToCurrency(amount))
    }
  }

  const formatToCurrency = (value: string) => {
    if (!value) return "0,00"
    const numValue = Number.parseInt(value, 10)
    const reais = Math.floor(numValue / 100)
    const centavos = numValue % 100
    return `${reais},${centavos.toString().padStart(2, "0")}`
  }

  const formatDisplayAmount = (value: string) => {
    if (!value) return "0,00"
    return formatToCurrency(value)
  }

  return (
    <div className="max-w-md lg:max-w-lg mx-auto">
      <Card className="shadow-lg">
        <CardHeader className="text-center pb-3">
          <CardTitle className={`text-balance font-bold text-primary ${isTablet ? 'text-2xl' : 'text-lg lg:text-xl'}`}>{title}</CardTitle>
        </CardHeader>
        <CardContent className={`space-y-4 ${isTablet ? 'p-6' : 'p-4 lg:p-5'}`}>
          {/* Display */}
          <div className={`bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg text-center border-2 border-primary/20 ${isTablet ? 'p-6' : 'p-4 lg:p-5'}`}>
            <div className={`font-bold text-primary mb-1 ${isTablet ? 'text-4xl' : 'text-3xl lg:text-4xl'}`}>R$ {formatDisplayAmount(amount)}</div>
            <div className={`text-muted-foreground ${isTablet ? 'text-sm' : 'text-xs lg:text-sm'}`}>
              Digite números ou use o teclado físico
            </div>
          </div>

          {/* Keypad */}
          <div className={`grid grid-cols-3 ${isTablet ? 'gap-3' : 'gap-2 lg:gap-3'}`}>
            {/* Numbers 1-9 */}
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <Button
                key={num}
                variant="outline"
                size="default"
                className={`font-bold bg-white hover:bg-primary hover:text-primary-foreground transition-all duration-200 border-2 hover:border-primary shadow-md hover:shadow-lg ${isTablet ? 'h-16 text-2xl' : 'h-12 lg:h-14 text-lg lg:text-xl'}`}
                onClick={() => handleNumberClick(num.toString())}
              >
                {num}
              </Button>
            ))}

            {/* Bottom row: backspace, 0, clear */}
            <Button
              variant="outline"
              size="default"
              className={`bg-white hover:bg-destructive hover:text-destructive-foreground transition-all duration-200 border-2 hover:border-destructive shadow-md hover:shadow-lg ${isTablet ? 'h-16' : 'h-12 lg:h-14'}`}
              onClick={handleBackspace}
            >
              <Backspace className={isTablet ? "w-6 h-6" : "w-5 h-5 lg:w-6 lg:h-6"} />
            </Button>
            <Button
              variant="outline"
              size="default"
              className={`font-bold bg-white hover:bg-primary hover:text-primary-foreground transition-all duration-200 border-2 hover:border-primary shadow-md hover:shadow-lg ${isTablet ? 'h-16 text-2xl' : 'h-12 lg:h-14 text-lg lg:text-xl'}`}
              onClick={() => handleNumberClick("0")}
            >
              0
            </Button>
            <Button
              variant="outline"
              size="default"
              className={`bg-white hover:bg-secondary hover:text-secondary-foreground transition-all duration-200 border-2 hover:border-secondary shadow-md hover:shadow-lg font-semibold ${isTablet ? 'h-16 text-lg' : 'h-12 lg:h-14 text-sm lg:text-base'}`}
              onClick={handleClear}
            >
              Limpar
            </Button>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <Button
              size="lg"
              onClick={handleConfirm}
              disabled={!amount || Number.parseFloat(formatToCurrency(amount)) <= 0}
              className={`w-full font-bold bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg hover:shadow-xl transition-all duration-200 ${isTablet ? 'h-14 text-lg' : 'h-12 lg:h-14 text-base lg:text-lg'}`}
            >
              Confirmar Compra
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
