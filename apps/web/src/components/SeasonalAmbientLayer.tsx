"use client"

import React from "react"
import { SeasonalThemeDefinition } from "@/lib/seasonalThemes"

interface SeasonalAmbientLayerProps {
  theme: SeasonalThemeDefinition
  enabled: boolean
}

const SNOW_PARTICLES = [
  { left: "6%", delay: "0s", duration: "11s", size: 5 },
  { left: "16%", delay: "2.2s", duration: "13s", size: 4 },
  { left: "28%", delay: "1.1s", duration: "10s", size: 6 },
  { left: "41%", delay: "3.5s", duration: "12s", size: 4 },
  { left: "54%", delay: "0.7s", duration: "14s", size: 5 },
  { left: "67%", delay: "2.8s", duration: "11s", size: 6 },
  { left: "79%", delay: "1.6s", duration: "13s", size: 4 },
  { left: "91%", delay: "4.1s", duration: "10.5s", size: 5 },
]

const SPARKLE_POINTS = [
  { left: "12%", top: "18%", delay: "0s" },
  { left: "24%", top: "34%", delay: "1.1s" },
  { left: "74%", top: "22%", delay: "0.6s" },
  { left: "86%", top: "40%", delay: "1.8s" },
  { left: "38%", top: "16%", delay: "2.3s" },
  { left: "62%", top: "30%", delay: "1.5s" },
]

export function SeasonalAmbientLayer({ theme, enabled }: SeasonalAmbientLayerProps) {
  if (!enabled || theme.ambientEffect === "none") return null

  if (theme.ambientEffect === "snow") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {SNOW_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="osieka-snow-dot"
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>
    )
  }

  if (theme.ambientEffect === "sparkle") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {SPARKLE_POINTS.map((pt, idx) => (
          <span
            key={idx}
            className="osieka-sparkle-star"
            style={{
              left: pt.left,
              top: pt.top,
              animationDelay: pt.delay,
            }}
          />
        ))}
      </div>
    )
  }

  if (theme.ambientEffect === "petals") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {SNOW_PARTICLES.slice(0, 6).map((p, idx) => (
          <span
            key={idx}
            className="osieka-petal-dot"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>
    )
  }

  if (theme.ambientEffect === "heritage") {
    return (
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5 z-[15]"
        aria-hidden="true"
        style={{
          background:
            "repeating-linear-gradient(90deg, #9E2A2B 0px, #9E2A2B 18px, #E6B84C 18px, #E6B84C 32px, #1E5631 32px, #1E5631 50px, #FFFBF2 50px, #FFFBF2 56px)",
        }}
      />
    )
  }

  if (theme.ambientEffect === "spring") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {SPARKLE_POINTS.slice(0, 5).map((pt, idx) => (
          <span
            key={idx}
            className="osieka-spring-glow"
            style={{
              left: pt.left,
              top: pt.top,
              animationDelay: pt.delay,
            }}
          />
        ))}
      </div>
    )
  }

  return null
}
