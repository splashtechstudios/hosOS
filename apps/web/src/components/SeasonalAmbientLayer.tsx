"use client"

import React from "react"
import { SeasonalThemeDefinition } from "@/lib/seasonalThemes"

interface SeasonalAmbientLayerProps {
  theme: SeasonalThemeDefinition
  enabled: boolean
}

const SNOW_FLAKES = [
  { left: "4%", delay: "0s", duration: "10s", size: 6, crystal: true },
  { left: "11%", delay: "3.2s", duration: "13s", size: 4, crystal: false },
  { left: "19%", delay: "1.4s", duration: "11.5s", size: 8, crystal: true },
  { left: "27%", delay: "4.6s", duration: "14s", size: 5, crystal: false },
  { left: "35%", delay: "0.8s", duration: "12s", size: 7, crystal: true },
  { left: "44%", delay: "2.9s", duration: "10.5s", size: 4, crystal: false },
  { left: "53%", delay: "1.8s", duration: "13.5s", size: 8, crystal: true },
  { left: "62%", delay: "4.1s", duration: "11s", size: 5, crystal: false },
  { left: "71%", delay: "0.4s", duration: "12.5s", size: 7, crystal: true },
  { left: "80%", delay: "2.5s", duration: "10s", size: 4, crystal: false },
  { left: "88%", delay: "3.7s", duration: "13s", size: 8, crystal: true },
  { left: "95%", delay: "1.1s", duration: "11.5s", size: 5, crystal: false },
]

const BUBBLES = [
  { left: "8%", delay: "0s", duration: "9s", size: 7 },
  { left: "18%", delay: "2.4s", duration: "11s", size: 10 },
  { left: "31%", delay: "1.2s", duration: "8.5s", size: 6 },
  { left: "46%", delay: "3.8s", duration: "12s", size: 9 },
  { left: "64%", delay: "0.9s", duration: "10s", size: 8 },
  { left: "77%", delay: "2.9s", duration: "9.5s", size: 11 },
  { left: "89%", delay: "1.7s", duration: "11.5s", size: 7 },
]

const PETALS = [
  { left: "7%", delay: "0s", duration: "12s", scale: 1.1 },
  { left: "18%", delay: "2.5s", duration: "14s", scale: 0.9 },
  { left: "32%", delay: "1.1s", duration: "11s", scale: 1.25 },
  { left: "49%", delay: "3.9s", duration: "13.5s", scale: 0.85 },
  { left: "66%", delay: "0.6s", duration: "12.5s", scale: 1.15 },
  { left: "79%", delay: "2.8s", duration: "11.5s", scale: 1.0 },
  { left: "91%", delay: "4.2s", duration: "13s", scale: 0.95 },
]

/**
 * Atmospheric hero backdrop effects & lower-corner seasonal vignettes.
 * Top garlands & hanging ornaments live in SeasonalHeaderTrim (anchored to the sticky header).
 */
export function SeasonalAmbientLayer({ theme, enabled }: SeasonalAmbientLayerProps) {
  if (!enabled || theme.ambientEffect === "none") return null

  /* 1. CHRISTMAS: Crystalline Snowfall + Lower-Corner Frosted Pine Trees & Boutique Snowman */
  if (theme.ambientEffect === "snow") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {/* Lower-Left Frosted Evergreen Pine Trees */}
        <svg
          viewBox="0 0 220 190"
          className="hidden sm:block absolute bottom-10 left-4 w-32 lg:w-48 opacity-40"
          fill="none"
        >
          <polygon points="72,18 32,96 52,96 20,158 124,158 92,96 112,96" fill="#14532D" stroke="#E5C158" strokeWidth="1.4" />
          <rect x="65" y="158" width="14" height="20" fill="#3D2516" />
          <polygon points="72,6 75,14 84,14 77,19 79,27 72,22 65,27 67,19 60,14 69,14" fill="#FDE047" />
          <polygon points="154,58 124,116 140,116 116,162 192,162 168,116 184,116" fill="#166534" stroke="#E5C158" strokeWidth="1.2" />
          <rect x="149" y="162" width="10" height="16" fill="#3D2516" />
          <circle cx="64" cy="72" r="3" fill="#FDE047" className="osieka-fairy-light" />
          <circle cx="84" cy="112" r="3" fill="#EF4444" className="osieka-fairy-light" style={{ animationDelay: "0.7s" }} />
          <circle cx="52" cy="134" r="3" fill="#F3D27A" className="osieka-fairy-light" style={{ animationDelay: "1.2s" }} />
          <circle cx="152" cy="108" r="2.6" fill="#FDE047" className="osieka-fairy-light" style={{ animationDelay: "0.4s" }} />
        </svg>

        {/* Lower-Right Boutique Snowman & Mini Pine */}
        <svg
          viewBox="0 0 180 180"
          className="hidden sm:block absolute bottom-10 right-6 w-28 lg:w-40 opacity-45"
          fill="none"
        >
          <circle cx="110" cy="132" r="30" fill="#FFFDF9" fillOpacity="0.9" stroke="#E5C158" strokeWidth="1.5" />
          <circle cx="110" cy="86" r="22" fill="#FFFDF9" fillOpacity="0.92" stroke="#E5C158" strokeWidth="1.5" />
          <circle cx="110" cy="52" r="15" fill="#FFFDF9" fillOpacity="0.95" stroke="#E5C158" strokeWidth="1.5" />
          <rect x="94" y="34" width="32" height="5" rx="2" fill="#123524" stroke="#E5C158" strokeWidth="1" />
          <rect x="100" y="18" width="20" height="17" rx="2" fill="#123524" stroke="#E5C158" strokeWidth="1" />
          <rect x="100" y="30" width="20" height="3.5" fill="#B91C1C" />
          <path d="M95 66 Q110 73 125 66 L127 72 Q110 79 93 72 Z" fill="#B91C1C" />
          <path d="M116 70 L124 92 L117 94 L111 72 Z" fill="#B91C1C" stroke="#F3D27A" strokeWidth="0.8" />
          <circle cx="110" cy="84" r="2.2" fill="#123524" />
          <circle cx="110" cy="94" r="2.2" fill="#123524" />
          <circle cx="110" cy="118" r="2.5" fill="#123524" />
          <polygon points="44,82 22,130 34,130 16,164 72,164 54,130 66,130" fill="#14532D" stroke="#E5C158" strokeWidth="1.2" />
        </svg>

        {/* Multi-layered Snowfall (Mobile + Desktop) */}
        {SNOW_FLAKES.map((f, idx) =>
          f.crystal ? (
            <svg
              key={idx}
              viewBox="0 0 24 24"
              className="osieka-snow-dot"
              style={{
                left: f.left,
                width: `${f.size * 2.1}px`,
                height: `${f.size * 2.1}px`,
                background: "transparent",
                boxShadow: "none",
                animationDelay: f.delay,
                animationDuration: f.duration,
              }}
            >
              <g stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round">
                <line x1="12" y1="2" x2="12" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="5" y1="5" x2="19" y2="19" />
                <line x1="19" y1="5" x2="5" y2="19" />
              </g>
            </svg>
          ) : (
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
          )
        )}
      </div>
    )
  }

  /* 2. NEW YEAR: Champagne Fireworks Starbursts + Rising Bubbles */
  if (theme.ambientEffect === "sparkle") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {[
          { left: "8%", top: "20%", size: 96, delay: "0s" },
          { left: "78%", top: "18%", size: 112, delay: "1.8s" },
          { left: "20%", top: "48%", size: 74, delay: "3.1s" },
          { left: "72%", top: "46%", size: 84, delay: "0.9s" },
        ].map((fw, idx) => (
          <svg
            key={idx}
            viewBox="0 0 120 120"
            className="absolute osieka-firework"
            style={{
              left: fw.left,
              top: fw.top,
              width: `${fw.size}px`,
              height: `${fw.size}px`,
              animationDelay: fw.delay,
            }}
          >
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 60 60)`}>
                <line
                  x1="60"
                  y1="44"
                  x2="60"
                  y2="14"
                  stroke="#F0CE75"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeDasharray="12 6"
                />
                <circle cx="60" cy="10" r="2.2" fill="#FEF08A" />
              </g>
            ))}
            <circle cx="60" cy="60" r="4" fill="#F0CE75" />
          </svg>
        ))}

        {BUBBLES.map((b, idx) => (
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
      </div>
    )
  }

  /* 3. VALENTINE: Drifting Velvet Rose Petals */
  if (theme.ambientEffect === "petals") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {PETALS.map((p, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="osieka-snow-dot"
            style={{
              left: p.left,
              width: `${16 * p.scale}px`,
              height: `${16 * p.scale}px`,
              background: "transparent",
              boxShadow: "none",
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          >
            <path
              d="M12 3 C18 6 20 13 14 19 C9 22 4 17 6 10 C7 6 9 4 12 3 Z"
              fill={idx % 2 === 0 ? "rgba(244, 114, 182, 0.72)" : "rgba(190, 24, 93, 0.68)"}
            />
          </svg>
        ))}
      </div>
    )
  }

  /* 4. OVIA OSESE (OGORI): Rising Golden Cultural Embers */
  if (theme.ambientEffect === "heritage") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {BUBBLES.slice(0, 6).map((b, idx) => (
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
      </div>
    )
  }

  /* 5. EASTER: Sunlit Spring Blossom Glow */
  if (theme.ambientEffect === "spring") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {PETALS.slice(0, 6).map((p, idx) => (
          <span
            key={idx}
            className="osieka-spring-glow"
            style={{
              left: p.left,
              top: `${18 + idx * 11}%`,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    )
  }

  return null
}
