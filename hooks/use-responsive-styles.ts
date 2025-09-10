"use client"

import { useDevice } from "@/hooks/use-device"
import { UI_CONFIG } from "@/lib/constants"

export function useResponsiveStyles() {
  const { type: deviceType } = useDevice()
  
  const isTablet = deviceType === "tablet"
  const isMobile = deviceType === "mobile"
  const isDesktop = deviceType === "desktop"

  const getIconSize = (size: "primary" | "secondary" | "small") => {
    if (isTablet) return UI_CONFIG.tablet.iconSize[size]
    if (isMobile) return UI_CONFIG.mobile.iconSize[size]
    return UI_CONFIG.desktop.iconSize[size]
  }

  const getTextSize = (size: "title" | "subtitle" | "body" | "small") => {
    if (isTablet) return UI_CONFIG.tablet.textSize[size]
    if (isMobile) return UI_CONFIG.mobile.textSize[size]
    return UI_CONFIG.desktop.textSize[size]
  }

  const getButtonSize = () => {
    if (isTablet) return UI_CONFIG.tablet.buttonSize
    if (isMobile) return UI_CONFIG.mobile.buttonSize
    return UI_CONFIG.desktop.buttonSize
  }

  const getPadding = () => {
    if (isTablet) return UI_CONFIG.tablet.padding
    if (isMobile) return UI_CONFIG.mobile.padding
    return UI_CONFIG.desktop.padding
  }

  const getCardPadding = () => {
    if (isTablet) return UI_CONFIG.tablet.cardPadding
    if (isMobile) return UI_CONFIG.mobile.cardPadding
    return UI_CONFIG.desktop.cardPadding
  }

  const getHeight = (element: "button" | "input" | "card") => {
    if (isTablet) return UI_CONFIG.tablet.height[element]
    if (isMobile) return UI_CONFIG.mobile.height[element]
    return UI_CONFIG.desktop.height[element]
  }

  const getGridCols = (defaultCols: string, tabletCols?: string, mobileCols?: string) => {
    if (isTablet && tabletCols) return tabletCols
    if (isMobile && mobileCols) return mobileCols
    return defaultCols
  }

  const getSpacing = (defaultSpacing: string, tabletSpacing?: string, mobileSpacing?: string) => {
    if (isTablet && tabletSpacing) return tabletSpacing
    if (isMobile && mobileSpacing) return mobileSpacing
    return defaultSpacing
  }

  return {
    deviceType,
    isTablet,
    isMobile,
    isDesktop,
    getIconSize,
    getTextSize,
    getButtonSize,
    getPadding,
    getCardPadding,
    getHeight,
    getGridCols,
    getSpacing,
  }
}
