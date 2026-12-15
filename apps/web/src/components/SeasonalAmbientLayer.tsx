"use client"

import React from "react"
import { SeasonalThemeDefinition, SeasonalThemeId } from "@/lib/seasonalThemes"
import { LottieAnimation } from "@/components/LottieAnimation"
import { SeasonalArcGreeting } from "@/components/SeasonalArcGreeting"

interface SeasonalAmbientLayerProps {
  theme: SeasonalThemeDefinition
  enabled: boolean
}

const LIGHT_SNOW = [
  { left: "10%", delay: "0s", duration: "13s", size: 5 },
  { left: "26%", delay: "3.1s", duration: "15s", size: 4 },
  { left: "44%", delay: "1.4s", duration: "14s", size: 5 },
  { left: "63%", delay: "4.2s", duration: "16s", size: 4 },
  { left: "81%", delay: "2.2s", duration: "13.5s", size: 5 },
  { left: "93%", delay: "0.7s", duration: "15.5s", size: 4 },
]

const LIGHT_BUBBLES = [
  { left: "14%", delay: "0s", duration: "11s", size: 7 },
  { left: "36%", delay: "2.8s", duration: "13s", size: 9 },
  { left: "64%", delay: "1.3s", duration: "12s", size: 8 },
  { left: "86%", delay: "3.6s", duration: "14s", size: 7 },
]

const HERO_CORNER_LOTTIES: Record<
  Exclude<SeasonalThemeId, "default">,
  { left: string; right: string }
> = {
  christmas: {
    left: "/animations/evergreen-tree.json",
    right: "/animations/snowman.json",
  },
  new_year: {
    left: "/animations/fireworks.json",
    right: "/animations/champagne.json",
  },
  valentine: {
    left: "/animations/rose.json",
    right: "/animations/heart-gift.json",
  },
  ovia: {
    left: "/animations/drum.json",
    right: "/animations/confetti.json",
  },
  easter: {
    left: "/animations/bouquet.json",
    right: "/animations/hatching-chick.json",
  },
}

/**
 * Pure Lottie & subtle CSS atmospheric backdrop for the hero section,
 * with sticky floating left & right animated icons topped by curved semi-circle greetings.
 */
export function SeasonalAmbientLayer({ theme, enabled }: SeasonalAmbientLayerProps) {
  if (!enabled || theme.id === "default") return null

  const corners = HERO_CORNER_LOTTIES[theme.id]

  return (
    <>
      {/* Sticky Floating Left Icon (Christmas Tree / Festival Left) with Curved Semi-Circle Greeting Above */}
      <div
        className="pointer-events-none hidden lg:flex fixed bottom-6 left-5 z-40 flex-col items-center select-none"
        aria-hidden="true"
      >
        <div className="-mb-4">
          <SeasonalArcGreeting
            text={theme.clearGreeting}
            accentColor={theme.cssVars["--theme-accent"]}
            secondaryColor={theme.cssVars["--theme-secondary"]}
            width={132}
          />
        </div>
        <LottieAnimation
          src={corners.left}
          autoplay
          className="w-20 h-20 drop-shadow-lg"
        />
      </div>

      {/* Sticky Floating Right Icon (Snowman / Festival Right) with Curved Semi-Circle Greeting Above */}
      <div
        className="pointer-events-none hidden lg:flex fixed bottom-20 right-5 z-40 flex-col items-center select-none"
        aria-hidden="true"
      >
        <div className="-mb-4">
          <SeasonalArcGreeting
            text={theme.clearGreeting}
            accentColor={theme.cssVars["--theme-accent"]}
            secondaryColor={theme.cssVars["--theme-secondary"]}
            width={132}
          />
        </div>
        <LottieAnimation
          src={corners.right}
          autoplay
          className="w-20 h-20 drop-shadow-lg"
        />
      </div>

      {/* Hero-scoped Subtle Atmospheric Drift */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {theme.ambientEffect === "snow" &&
          LIGHT_SNOW.map((f, idx) => (
            <span
              key={idx}
              className="osieka-snow-dot"
              style={{
                left: f.left,
                width: `${f.size}px`,
                height: `${f.size}px`,
                animationDelay: f.delay,
                animationDuration: f.duration,
              }}
            />
          ))}

        {(theme.ambientEffect === "sparkle" || theme.ambientEffect === "heritage") &&
          LIGHT_BUBBLES.map((b, idx) => (
            <span
              key={idx}
              className="osieka-bubble-dot"
              style={{
                left: b.left,
                width: `${b.size}px`,
                height: `${b.size}px`,
                animationDelay: b.delay,
                animationDuration: b.duration,
              }}
            />
          ))}

        {(theme.ambientEffect === "petals" || theme.ambientEffect === "spring") &&
          LIGHT_BUBBLES.map((b, idx) => (
            <span
              key={idx}
              className={theme.ambientEffect === "petals" ? "osieka-petal-dot" : "osieka-spring-glow"}
              style={{
                left: b.left,
                top: theme.ambientEffect === "spring" ? `${22 + idx * 16}%` : undefined,
                animationDelay: b.delay,
                animationDuration: b.duration,
              }}
            />
          ))}
      </div>
    </>
  )
}
