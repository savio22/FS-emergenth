"use client"

import { useState, useEffect } from "react"

export type DeviceType = "mobile" | "tablet" | "desktop"

export interface DeviceInfo {
  type: DeviceType
  width: number
  height: number
  isLandscape: boolean
  isPortrait: boolean
}

export function useDevice() {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    type: "desktop",
    width: 1024,
    height: 768,
    isLandscape: true,
    isPortrait: false,
  })

  useEffect(() => {
    const updateDeviceInfo = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const isLandscape = width > height
      const isPortrait = height > width

      let type: DeviceType = "desktop"

      // Mobile: até 768px
      if (width <= 768) {
        type = "mobile"
      }
      // Tablet: 769px até 1024px
      else if (width > 768 && width <= 1024) {
        type = "tablet"
      }
      // Desktop: acima de 1024px
      else {
        type = "desktop"
      }

      setDeviceInfo({
        type,
        width,
        height,
        isLandscape,
        isPortrait,
      })
    }

    // Initial check
    updateDeviceInfo()

    // Listen for resize events
    window.addEventListener("resize", updateDeviceInfo)
    window.addEventListener("orientationchange", updateDeviceInfo)

    return () => {
      window.removeEventListener("resize", updateDeviceInfo)
      window.removeEventListener("orientationchange", updateDeviceInfo)
    }
  }, [])

  return deviceInfo
}
