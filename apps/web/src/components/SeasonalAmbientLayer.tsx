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

export function SeasonalAmbientLayer({ theme, enabled }: SeasonalAmbientLayerProps) {
  if (!enabled || theme.ambientEffect === "none") return null

  /* -----------------------------------------------------------
     1. CHRISTMAS: Hanging Garland + Fairy Lights + Jingle Bells
        + Crystalline Snowfall + Pine Trees & Luxury Snowman
  ----------------------------------------------------------- */
  if (theme.ambientEffect === "snow") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {/* Top Evergreen Garland & Warm Glowing Fairy Lights */}
        <svg
          viewBox="0 0 1440 130"
          preserveAspectRatio="none"
          className="absolute top-[74px] sm:top-[84px] inset-x-0 w-full h-20 sm:h-28 opacity-90"
        >
          {/* Draped Pine Swag Paths */}
          <path
            d="M0,14 Q180,68 360,18 Q540,74 720,18 Q900,74 1080,18 Q1260,68 1440,14"
            fill="none"
            stroke="#14532D"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.88"
          />
          <path
            d="M0,14 Q180,68 360,18 Q540,74 720,18 Q900,74 1080,18 Q1260,68 1440,14"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2"
            strokeDasharray="6 10"
            opacity="0.85"
          />
          {/* Glowing Fairy Light Bulbs along the Garland */}
          {[
            { cx: 90, cy: 36, delay: "0s" },
            { cx: 180, cy: 44, delay: "0.4s" },
            { cx: 270, cy: 36, delay: "0.8s" },
            { cx: 450, cy: 40, delay: "0.3s" },
            { cx: 540, cy: 47, delay: "1.0s" },
            { cx: 630, cy: 40, delay: "0.6s" },
            { cx: 810, cy: 40, delay: "0.2s" },
            { cx: 900, cy: 47, delay: "1.1s" },
            { cx: 990, cy: 40, delay: "0.5s" },
            { cx: 1170, cy: 36, delay: "0.9s" },
            { cx: 1260, cy: 44, delay: "0.1s" },
            { cx: 1350, cy: 36, delay: "0.7s" },
          ].map((bulb, i) => (
            <circle
              key={i}
              cx={bulb.cx}
              cy={bulb.cy}
              r="4.2"
              fill={i % 3 === 0 ? "#FDE047" : i % 3 === 1 ? "#F59E0B" : "#EF4444"}
              className="osieka-fairy-light"
              style={{ animationDelay: bulb.delay }}
            />
          ))}
        </svg>

        {/* Swaying Hanging Baubles & Golden Jingle Bells (Left & Right) */}
        <div className="hidden md:block absolute top-[92px] left-[6%] osieka-sway">
          <svg width="52" height="110" viewBox="0 0 52 110" fill="none">
            <line x1="26" y1="0" x2="26" y2="54" stroke="#E5C158" strokeWidth="1.5" />
            <rect x="21" y="52" width="10" height="6" rx="2" fill="#E5C158" />
            <circle cx="26" cy="76" r="19" fill="url(#baubleRed)" stroke="#F3D27A" strokeWidth="1.5" />
            <path d="M13 76 Q26 66 39 76 Q26 86 13 76 Z" stroke="#F3D27A" strokeWidth="1.2" opacity="0.7" />
            <defs>
              <radialGradient id="baubleRed" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="65%" stopColor="#991B1B" />
                <stop offset="100%" stopColor="#450A0A" />
              </radialGradient>
            </defs>
          </svg>
        </div>

        <div className="hidden md:block absolute top-[92px] right-[6%] osieka-sway" style={{ animationDelay: "1.4s" }}>
          <svg width="58" height="112" viewBox="0 0 58 112" fill="none">
            <line x1="29" y1="0" x2="29" y2="48" stroke="#E5C158" strokeWidth="1.5" />
            {/* Twin Golden Jingle Bells */}
            <g transform="translate(8, 46)">
              <path
                d="M14 4 C8 4 5 11 5 18 L2 25 L26 25 L23 18 C23 11 20 4 14 4 Z"
                fill="url(#goldBell)"
                stroke="#FFF5CC"
                strokeWidth="1.2"
              />
              <circle cx="14" cy="27" r="3.2" fill="#D4AF37" />
            </g>
            <g transform="translate(22, 54) rotate(12 14 14)">
              <path
                d="M14 4 C8 4 5 11 5 18 L2 25 L26 25 L23 18 C23 11 20 4 14 4 Z"
                fill="url(#goldBell)"
                stroke="#FFF5CC"
                strokeWidth="1.2"
              />
              <circle cx="14" cy="27" r="3.2" fill="#D4AF37" />
            </g>
            {/* Crimson Ribbon Bow */}
            <path d="M29 46 C20 38 14 44 21 50 C14 54 21 60 29 52 C37 60 44 54 37 50 C44 44 38 38 29 46 Z" fill="#B91C1C" stroke="#F3D27A" strokeWidth="1" />
            <defs>
              <linearGradient id="goldBell" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="55%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#854D0E" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Lower-Left Luxury Frosted Evergreen Pine Trees Silhouette */}
        <svg
          viewBox="0 0 220 190"
          className="hidden sm:block absolute bottom-8 left-4 w-36 lg:w-48 opacity-35"
          fill="none"
        >
          {/* Tall Pine */}
          <polygon points="72,18 32,96 52,96 20,158 124,158 92,96 112,96" fill="#14532D" stroke="#E5C158" strokeWidth="1.4" />
          <rect x="65" y="158" width="14" height="20" fill="#3D2516" />
          {/* Star on top */}
          <polygon points="72,6 75,14 84,14 77,19 79,27 72,22 65,27 67,19 60,14 69,14" fill="#FDE047" />
          {/* Companion Smaller Pine */}
          <polygon points="154,58 124,116 140,116 116,162 192,162 168,116 184,116" fill="#166534" stroke="#E5C158" strokeWidth="1.2" />
          <rect x="149" y="162" width="10" height="16" fill="#3D2516" />
          {/* Tree Lights */}
          <circle cx="64" cy="72" r="3" fill="#FDE047" className="osieka-fairy-light" />
          <circle cx="84" cy="112" r="3" fill="#EF4444" className="osieka-fairy-light" style={{ animationDelay: "0.7s" }} />
          <circle cx="52" cy="134" r="3" fill="#F3D27A" className="osieka-fairy-light" style={{ animationDelay: "1.2s" }} />
          <circle cx="152" cy="108" r="2.6" fill="#FDE047" className="osieka-fairy-light" style={{ animationDelay: "0.4s" }} />
        </svg>

        {/* Lower-Right Refined Boutique Snowman & Pine Silhouette */}
        <svg
          viewBox="0 0 180 180"
          className="hidden sm:block absolute bottom-8 right-6 w-32 lg:w-40 opacity-40"
          fill="none"
        >
          {/* Minimalist Luxury Snowman (Gold-rimmed Ivory) */}
          <circle cx="110" cy="132" r="30" fill="#FFFDF9" fillOpacity="0.9" stroke="#E5C158" strokeWidth="1.5" />
          <circle cx="110" cy="86" r="22" fill="#FFFDF9" fillOpacity="0.92" stroke="#E5C158" strokeWidth="1.5" />
          <circle cx="110" cy="52" r="15" fill="#FFFDF9" fillOpacity="0.95" stroke="#E5C158" strokeWidth="1.5" />
          {/* Top Hat */}
          <rect x="94" y="34" width="32" height="5" rx="2" fill="#123524" stroke="#E5C158" strokeWidth="1" />
          <rect x="100" y="18" width="20" height="17" rx="2" fill="#123524" stroke="#E5C158" strokeWidth="1" />
          <rect x="100" y="30" width="20" height="3.5" fill="#B91C1C" />
          {/* Crimson & Gold Scarf */}
          <path d="M95 66 Q110 73 125 66 L127 72 Q110 79 93 72 Z" fill="#B91C1C" />
          <path d="M116 70 L124 92 L117 94 L111 72 Z" fill="#B91C1C" stroke="#F3D27A" strokeWidth="0.8" />
          {/* Subtle Gold Buttons */}
          <circle cx="110" cy="84" r="2.2" fill="#123524" />
          <circle cx="110" cy="94" r="2.2" fill="#123524" />
          <circle cx="110" cy="118" r="2.5" fill="#123524" />
          {/* Companion Mini Pine */}
          <polygon points="44,82 22,130 34,130 16,164 72,164 54,130 66,130" fill="#14532D" stroke="#E5C158" strokeWidth="1.2" />
        </svg>

        {/* Multi-layered Snowfall (Soft Dots + Crystalline SVG Snowflakes) */}
        {SNOW_FLAKES.map((f, idx) =>
          f.crystal ? (
            <svg
              key={idx}
              viewBox="0 0 24 24"
              className="osieka-snow-dot"
              style={{
                left: f.left,
                width: `${f.size * 2.2}px`,
                height: `${f.size * 2.2}px`,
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

  /* -----------------------------------------------------------
     2. NEW YEAR: Champagne Fireworks Starbursts + Rising Bubbles
        + Golden Gala String Lights
  ----------------------------------------------------------- */
  if (theme.ambientEffect === "sparkle") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {/* Golden Gala Fireworks Starbursts */}
        {[
          { left: "10%", top: "18%", size: 110, delay: "0s" },
          { left: "80%", top: "15%", size: 125, delay: "1.8s" },
          { left: "22%", top: "42%", size: 80, delay: "3.1s" },
          { left: "72%", top: "44%", size: 90, delay: "0.9s" },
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

        {/* Rising Golden Champagne Bubbles */}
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

  /* -----------------------------------------------------------
     3. VALENTINE: Drifting Velvet Rose Petals + Rose-Gold Corner
        Botanicals & Soft Romantic Candlelight Glow
  ----------------------------------------------------------- */
  if (theme.ambientEffect === "petals") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {/* Swaying Rose-Gold Heart Medallions in Upper Corners */}
        <div className="hidden md:block absolute top-[92px] left-[7%] osieka-sway">
          <svg width="46" height="96" viewBox="0 0 46 96" fill="none">
            <line x1="23" y1="0" x2="23" y2="48" stroke="#F4A6C1" strokeWidth="1.2" />
            <path
              d="M23 78 C23 78 7 66 7 55 C7 49 12 45 17 45 C20 45 22 47 23 49 C24 47 26 45 29 45 C34 45 39 49 39 55 C39 66 23 78 23 78 Z"
              fill="#BE185D"
              fillOpacity="0.82"
              stroke="#FBCFE8"
              strokeWidth="1.4"
            />
          </svg>
        </div>

        <div className="hidden md:block absolute top-[92px] right-[7%] osieka-sway" style={{ animationDelay: "1.6s" }}>
          <svg width="46" height="96" viewBox="0 0 46 96" fill="none">
            <line x1="23" y1="0" x2="23" y2="54" stroke="#F4A6C1" strokeWidth="1.2" />
            <path
              d="M23 84 C23 84 7 72 7 61 C7 55 12 51 17 51 C20 51 22 53 23 55 C24 53 26 51 29 51 C34 51 39 55 39 61 C39 72 23 84 23 84 Z"
              fill="#9D174D"
              fillOpacity="0.82"
              stroke="#FBCFE8"
              strokeWidth="1.4"
            />
          </svg>
        </div>

        {/* Drifting Layered Rose Petals */}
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

  /* -----------------------------------------------------------
     4. OVIA OSESE (OGORI): Woven Heritage Band + Ceremonial
        Coral-Bead Swags + Cultural Medallions & Gold Embers
  ----------------------------------------------------------- */
  if (theme.ambientEffect === "heritage") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {/* Woven Ogori Ceremonial Border */}
        <div
          className="absolute inset-x-0 top-0 h-2"
          style={{
            background:
              "repeating-linear-gradient(90deg, #9E2A2B 0px, #9E2A2B 22px, #E6B84C 22px, #E6B84C 36px, #1E5631 36px, #1E5631 58px, #FFFBF2 58px, #FFFBF2 64px)",
          }}
        />
        {/* Ceremonial Coral-Bead & Gold Swag */}
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute top-[74px] sm:top-[84px] inset-x-0 w-full h-20 sm:h-24 opacity-85"
        >
          <path
            d="M0,12 Q240,76 480,18 Q720,80 960,18 Q1200,76 1440,12"
            fill="none"
            stroke="#9E2A2B"
            strokeWidth="7"
            strokeDasharray="10 6"
            strokeLinecap="round"
          />
          <path
            d="M0,20 Q240,86 480,26 Q720,90 960,26 Q1200,86 1440,20"
            fill="none"
            stroke="#E6B84C"
            strokeWidth="3.5"
            strokeDasharray="4 10"
            strokeLinecap="round"
          />
        </svg>

        {/* Swaying Ceremonial Hand-Fan (Akupe) & Heritage Emblem */}
        <div className="hidden md:block absolute top-[96px] left-[6%] osieka-sway">
          <svg width="56" height="96" viewBox="0 0 56 96" fill="none">
            <line x1="28" y1="0" x2="28" y2="34" stroke="#E6B84C" strokeWidth="1.5" />
            <circle cx="28" cy="54" r="20" fill="#9E2A2B" fillOpacity="0.82" stroke="#E6B84C" strokeWidth="2" />
            <circle cx="28" cy="54" r="12" fill="none" stroke="#F5D06B" strokeWidth="1.3" strokeDasharray="3 3" />
            <circle cx="28" cy="54" r="5" fill="#1E5631" stroke="#F5D06B" strokeWidth="1.2" />
            <rect x="25.5" y="74" width="5" height="16" rx="2" fill="#E6B84C" />
          </svg>
        </div>

        <div className="hidden md:block absolute top-[96px] right-[6%] osieka-sway" style={{ animationDelay: "1.3s" }}>
          <svg width="56" height="96" viewBox="0 0 56 96" fill="none">
            <line x1="28" y1="0" x2="28" y2="34" stroke="#E6B84C" strokeWidth="1.5" />
            <circle cx="28" cy="54" r="20" fill="#1E5631" fillOpacity="0.82" stroke="#E6B84C" strokeWidth="2" />
            <circle cx="28" cy="54" r="12" fill="none" stroke="#F5D06B" strokeWidth="1.3" strokeDasharray="3 3" />
            <circle cx="28" cy="54" r="5" fill="#9E2A2B" stroke="#F5D06B" strokeWidth="1.2" />
            <rect x="25.5" y="74" width="5" height="16" rx="2" fill="#E6B84C" />
          </svg>
        </div>

        {/* Golden Heritage Shimmer Sparks */}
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

  /* -----------------------------------------------------------
     5. EASTER: Olive-Branch & Lily Garland + Ornate Gold-Line
        Fabergé Egg Medallions + Sunlit Blossom Glow
  ----------------------------------------------------------- */
  if (theme.ambientEffect === "spring") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
        {/* Swaying Minimalist Gold-Line Fabergé Egg Ornaments */}
        <div className="hidden md:block absolute top-[92px] left-[6%] osieka-sway">
          <svg width="52" height="106" viewBox="0 0 52 106" fill="none">
            <line x1="26" y1="0" x2="26" y2="48" stroke="#E9C46A" strokeWidth="1.4" />
            <ellipse cx="26" cy="72" rx="16" ry="22" fill="#2D6A4F" fillOpacity="0.82" stroke="#E9C46A" strokeWidth="1.8" />
            <path d="M11 72 Q26 62 41 72 Q26 82 11 72 Z" stroke="#F4D58D" strokeWidth="1.3" />
            <circle cx="26" cy="72" r="3" fill="#F4D58D" />
          </svg>
        </div>

        <div className="hidden md:block absolute top-[92px] right-[6%] osieka-sway" style={{ animationDelay: "1.5s" }}>
          <svg width="52" height="106" viewBox="0 0 52 106" fill="none">
            <line x1="26" y1="0" x2="26" y2="52" stroke="#E9C46A" strokeWidth="1.4" />
            <ellipse cx="26" cy="76" rx="16" ry="22" fill="#4A3556" fillOpacity="0.82" stroke="#E9C46A" strokeWidth="1.8" />
            <path d="M11 76 Q26 66 41 76 Q26 86 11 76 Z" stroke="#F4D58D" strokeWidth="1.3" />
            <circle cx="26" cy="76" r="3" fill="#F4D58D" />
          </svg>
        </div>

        {/* Floating Sunlit Spring Blossom Petals */}
        {PETALS.slice(0, 6).map((p, idx) => (
          <span
            key={idx}
            className="osieka-spring-glow"
            style={{
              left: p.left,
              top: `${16 + idx * 11}%`,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    )
  }

  return null
}
