"use client"

import React, { useEffect, useState } from "react"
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

const MOBILE_SECTION_IDS = ["home", "about", "rooms", "restaurant", "drinks", "gallery", "contact"]

/**
 * Desktop (lg+): Both sticky floating left (Tree) & right (Snowman) animated icons with
 * curved semi-circle greetings stay pinned cleanly.
 * Mobile (<lg): Smoothly alternates one at a time (Tree -> Snowman -> Tree...) as the user
 * scrolls down and back up through sections.
 */
export function SeasonalAmbientLayer({ theme, enabled }: SeasonalAmbientLayerProps) {
  const [mobileShowSecond, setMobileShowSecond] = useState(false)

  useEffect(() => {
    if (!enabled || theme.id === "default") return

    const handleScroll = () => {
      // Determine active section index so scrolling down & up consistently alternates Tree <-> Snowman
      const midpoint = window.innerHeight * 0.42
      let activeIdx = 0
      let foundSection = false

      for (let i = 0; i < MOBILE_SECTION_IDS.length; i++) {
        const el = document.getElementById(MOBILE_SECTION_IDS[i])
        if (el) {
          foundSection = true
          const rect = el.getBoundingClientRect()
          if (rect.top <= midpoint) {
            activeIdx = i
          }
        }
      }

      if (!foundSection) {
        activeIdx = Math.floor(window.scrollY / 650)
      }

      // Even sections (0: Hero, 2: Rooms, 4: Lounge, 6: Contact) -> Tree
      // Odd sections (1: About, 3: Restaurant, 5: Gallery) -> Snowman
      setMobileShowSecond(activeIdx % 2 === 1)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [enabled, theme.id])

  if (!enabled || theme.id === "default") return null

  const corners = HERO_CORNER_LOTTIES[theme.id]

  return (
    <>
      {/* DESKTOP (lg+): Sticky Floating Left Icon (Christmas Tree) */}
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

      {/* DESKTOP (lg+): Sticky Floating Right Icon (Snowman) */}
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

      {/* MOBILE (<lg): Single Sticky Floating Icon Alternating Tree <-> Snowman on Scroll */}
      <div
        className="pointer-events-none flex lg:hidden fixed bottom-16 left-3 z-40 flex-col items-center select-none transition-all duration-500"
        aria-hidden="true"
      >
        <div className="-mb-3.5">
          <SeasonalArcGreeting
            text={theme.clearGreeting}
            accentColor={theme.cssVars["--theme-accent"]}
            secondaryColor={theme.cssVars["--theme-secondary"]}
            width={104}
          />
        </div>
        <div className="relative w-14 h-14">
          <div
            className={`absolute inset-0 transition-all duration-500 ${
              mobileShowSecond ? "opacity-0 scale-75" : "opacity-100 scale-100"
            }`}
          >
            <LottieAnimation src={corners.left} autoplay className="w-14 h-14 drop-shadow-md" />
          </div>
          <div
            className={`absolute inset-0 transition-all duration-500 ${
              mobileShowSecond ? "opacity-100 scale-100" : "opacity-0 scale-75"
            }`}
          >
            <LottieAnimation src={corners.right} autoplay className="w-14 h-14 drop-shadow-md" />
          </div>
        </div>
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
