"use client"

import React from "react"
import { SeasonalThemeDefinition } from "@/lib/seasonalThemes"

interface SeasonalHeaderTrimProps {
  theme: SeasonalThemeDefinition
  enabled: boolean
  variant?: "public" | "crm"
}

/**
 * Clean 2.5px seasonal accent hairline anchored to the bottom of the sticky header.
 * The animated Lottie greeting widget lives cleanly at the bottom-right corner.
 */
export function SeasonalHeaderTrim({
  theme,
  enabled,
}: SeasonalHeaderTrimProps) {
  if (!enabled || theme.id === "default") return null

  return (
    <div
      className="pointer-events-none absolute top-full inset-x-0 h-[2.5px] opacity-90"
      aria-hidden="true"
      style={{ background: theme.crmVars["--crm-top-strip"] }}
    />
  )
}
