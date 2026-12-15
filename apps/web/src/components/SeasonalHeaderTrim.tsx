"use client"

import React from "react"
import { SeasonalThemeDefinition } from "@/lib/seasonalThemes"

interface SeasonalHeaderTrimProps {
  theme: SeasonalThemeDefinition
  enabled: boolean
  variant?: "public" | "crm"
}

/**
 * Sticky decoration anchored directly to the bottom edge of the navigation header.
 * Mobile-responsive: compact height on small screens, richer hanging ornaments on sm+/md+.
 */
export function SeasonalHeaderTrim({
  theme,
  enabled,
  variant = "public",
}: SeasonalHeaderTrimProps) {
  if (!enabled || theme.id === "default") return null

  const isCrm = variant === "crm"

  /* -------------------------------------------------------------------
     1. CHRISTMAS: Draped Pine Garland + Glowing Fairy Lights +
        Swaying Baubles & Twin Golden Jingle Bells
  ------------------------------------------------------------------- */
  if (theme.id === "christmas") {
    return (
      <div
        className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
        aria-hidden="true"
      >
        {/* Draped Evergreen Swag & Warm Fairy Lights — responsive height */}
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className={
            isCrm
              ? "w-full h-4 sm:h-5 drop-shadow-sm"
              : "w-full h-6 sm:h-9 lg:h-11 drop-shadow-md"
          }
        >
          <path
            d="M0,4 Q120,38 240,6 Q360,38 480,6 Q600,38 720,6 Q840,38 960,6 Q1080,38 1200,6 Q1320,38 1440,4"
            fill="none"
            stroke="#14532D"
            strokeWidth={isCrm ? "7" : "10"}
            strokeLinecap="round"
          />
          <path
            d="M0,4 Q120,38 240,6 Q360,38 480,6 Q600,38 720,6 Q840,38 960,6 Q1080,38 1200,6 Q1320,38 1440,4"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="1.8"
            strokeDasharray="6 9"
          />
          {[60, 120, 180, 300, 360, 420, 540, 600, 660, 780, 840, 900, 1020, 1080, 1140, 1260, 1320, 1380].map(
            (cx, i) => {
              const isMid = i % 3 === 1
              const cy = isMid ? 23 : 16
              return (
                <circle
                  key={cx}
                  cx={cx}
                  cy={cy}
                  r={isCrm ? "3" : "4"}
                  fill={i % 3 === 0 ? "#FDE047" : i % 3 === 1 ? "#EF4444" : "#F59E0B"}
                  className="osieka-fairy-light"
                  style={{ animationDelay: `${(i % 6) * 0.28}s` }}
                />
              )
            }
          )}
        </svg>

        {/* Hanging Corner Bauble & Twin Golden Jingle Bells (Public: compact on mobile, fuller on sm+) */}
        {!isCrm && (
          <>
            <div className="absolute top-1 left-2 sm:left-[5%] osieka-sway">
              <svg
                className="w-7 h-12 sm:w-10 sm:h-16 lg:w-12 lg:h-20"
                viewBox="0 0 52 90"
                fill="none"
              >
                <line x1="26" y1="0" x2="26" y2="34" stroke="#E5C158" strokeWidth="1.6" />
                <rect x="21" y="32" width="10" height="6" rx="2" fill="#E5C158" />
                <circle cx="26" cy="56" r="18" fill="url(#hdrBaubleRed)" stroke="#F3D27A" strokeWidth="1.5" />
                <path d="M13 56 Q26 46 39 56 Q26 66 13 56 Z" stroke="#F3D27A" strokeWidth="1.2" opacity="0.75" />
                <defs>
                  <radialGradient id="hdrBaubleRed" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#EF4444" />
                    <stop offset="65%" stopColor="#991B1B" />
                    <stop offset="100%" stopColor="#450A0A" />
                  </radialGradient>
                </defs>
              </svg>
            </div>

            <div
              className="absolute top-1 right-2 sm:right-[5%] osieka-sway"
              style={{ animationDelay: "1.3s" }}
            >
              <svg
                className="w-8 h-12 sm:w-11 sm:h-16 lg:w-13 lg:h-20"
                viewBox="0 0 58 92"
                fill="none"
              >
                <line x1="29" y1="0" x2="29" y2="30" stroke="#E5C158" strokeWidth="1.6" />
                <g transform="translate(8, 28)">
                  <path
                    d="M14 4 C8 4 5 11 5 18 L2 25 L26 25 L23 18 C23 11 20 4 14 4 Z"
                    fill="url(#hdrGoldBell)"
                    stroke="#FFF5CC"
                    strokeWidth="1.2"
                  />
                  <circle cx="14" cy="27" r="3" fill="#D4AF37" />
                </g>
                <g transform="translate(22, 35) rotate(12 14 14)">
                  <path
                    d="M14 4 C8 4 5 11 5 18 L2 25 L26 25 L23 18 C23 11 20 4 14 4 Z"
                    fill="url(#hdrGoldBell)"
                    stroke="#FFF5CC"
                    strokeWidth="1.2"
                  />
                  <circle cx="14" cy="27" r="3" fill="#D4AF37" />
                </g>
                <path
                  d="M29 28 C20 20 14 26 21 32 C14 36 21 42 29 34 C37 42 44 36 37 32 C44 26 38 20 29 28 Z"
                  fill="#B91C1C"
                  stroke="#F3D27A"
                  strokeWidth="1"
                />
                <defs>
                  <linearGradient id="hdrGoldBell" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="55%" stopColor="#D4AF37" />
                    <stop offset="100%" stopColor="#854D0E" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </>
        )}
      </div>
    )
  }

  /* -------------------------------------------------------------------
     2. NEW YEAR: Champagne Gold String Lights & Hanging Starbursts
  ------------------------------------------------------------------- */
  if (theme.id === "new_year") {
    return (
      <div
        className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className={isCrm ? "w-full h-3.5 sm:h-4" : "w-full h-5 sm:h-8 lg:h-9"}
        >
          <path
            d="M0,3 Q180,34 360,5 Q540,34 720,5 Q900,34 1080,5 Q1260,34 1440,3"
            fill="none"
            stroke="#D9A441"
            strokeWidth="2.4"
          />
          {[90, 180, 270, 450, 540, 630, 810, 900, 990, 1170, 1260, 1350].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={i % 3 === 1 ? 21 : 14}
              r={isCrm ? "2.8" : "3.8"}
              fill={i % 2 === 0 ? "#FEF08A" : "#F0CE75"}
              className="osieka-fairy-light"
              style={{ animationDelay: `${(i % 5) * 0.3}s` }}
            />
          ))}
        </svg>

        {!isCrm && (
          <>
            <div className="absolute top-1 left-3 sm:left-[6%] osieka-sway">
              <svg className="w-6 h-11 sm:w-9 sm:h-14" viewBox="0 0 44 74" fill="none">
                <line x1="22" y1="0" x2="22" y2="30" stroke="#F0CE75" strokeWidth="1.4" />
                <polygon
                  points="22,28 26,40 38,40 28,47 32,59 22,52 12,59 16,47 6,40 18,40"
                  fill="#F0CE75"
                  stroke="#FEF08A"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
            <div className="absolute top-1 right-3 sm:right-[6%] osieka-sway" style={{ animationDelay: "1.2s" }}>
              <svg className="w-6 h-11 sm:w-9 sm:h-14" viewBox="0 0 44 74" fill="none">
                <line x1="22" y1="0" x2="22" y2="34" stroke="#F0CE75" strokeWidth="1.4" />
                <polygon
                  points="22,32 26,44 38,44 28,51 32,63 22,56 12,63 16,51 6,44 18,44"
                  fill="#C8962E"
                  stroke="#FEF08A"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
          </>
        )}
      </div>
    )
  }

  /* -------------------------------------------------------------------
     3. VALENTINE: Rose-Gold Garland & Swaying Velvet Heart Pendants
  ------------------------------------------------------------------- */
  if (theme.id === "valentine") {
    return (
      <div
        className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className={isCrm ? "w-full h-3.5 sm:h-4" : "w-full h-5 sm:h-8 lg:h-9"}
        >
          <path
            d="M0,3 Q180,32 360,5 Q540,32 720,5 Q900,32 1080,5 Q1260,32 1440,3"
            fill="none"
            stroke="#BE185D"
            strokeWidth="2.8"
            strokeDasharray="8 6"
          />
          {[180, 540, 900, 1260].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy="19"
              r={isCrm ? "3" : "4.2"}
              fill="#F4A6C1"
              className="osieka-fairy-light"
              style={{ animationDelay: `${i * 0.45}s` }}
            />
          ))}
        </svg>

        {!isCrm && (
          <>
            <div className="absolute top-1 left-3 sm:left-[6%] osieka-sway">
              <svg className="w-6 h-11 sm:w-9 sm:h-15" viewBox="0 0 46 76" fill="none">
                <line x1="23" y1="0" x2="23" y2="30" stroke="#F4A6C1" strokeWidth="1.3" />
                <path
                  d="M23 62 C23 62 7 50 7 39 C7 33 12 29 17 29 C20 29 22 31 23 33 C24 31 26 29 29 29 C34 29 39 33 39 39 C39 50 23 62 23 62 Z"
                  fill="#BE185D"
                  stroke="#FBCFE8"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div className="absolute top-1 right-3 sm:right-[6%] osieka-sway" style={{ animationDelay: "1.4s" }}>
              <svg className="w-6 h-11 sm:w-9 sm:h-15" viewBox="0 0 46 76" fill="none">
                <line x1="23" y1="0" x2="23" y2="34" stroke="#F4A6C1" strokeWidth="1.3" />
                <path
                  d="M23 66 C23 66 7 54 7 43 C7 37 12 33 17 33 C20 33 22 35 23 37 C24 35 26 33 29 33 C34 33 39 37 39 43 C39 54 23 66 23 66 Z"
                  fill="#9D174D"
                  stroke="#FBCFE8"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </>
        )}
      </div>
    )
  }

  /* -------------------------------------------------------------------
     4. OVIA OSESE (OGORI): Woven Ceremonial Heritage Trim +
        Coral-Bead Swag & Swaying Akupe Medallions
  ------------------------------------------------------------------- */
  if (theme.id === "ovia") {
    return (
      <div
        className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
        aria-hidden="true"
      >
        {/* Woven Ogori Heritage Band directly hugging the header edge */}
        <div
          className={isCrm ? "w-full h-1" : "w-full h-1.5"}
          style={{
            background:
              "repeating-linear-gradient(90deg, #9E2A2B 0px, #9E2A2B 20px, #E6B84C 20px, #E6B84C 32px, #1E5631 32px, #1E5631 52px, #FFFBF2 52px, #FFFBF2 58px)",
          }}
        />
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className={isCrm ? "w-full h-3 sm:h-4" : "w-full h-5 sm:h-8 lg:h-9"}
        >
          <path
            d="M0,3 Q180,34 360,5 Q540,34 720,5 Q900,34 1080,5 Q1260,34 1440,3"
            fill="none"
            stroke="#9E2A2B"
            strokeWidth={isCrm ? "4.5" : "6.5"}
            strokeDasharray="10 6"
            strokeLinecap="round"
          />
          <path
            d="M0,8 Q180,39 360,10 Q540,39 720,10 Q900,39 1080,10 Q1260,39 1440,8"
            fill="none"
            stroke="#E6B84C"
            strokeWidth="2.5"
            strokeDasharray="4 10"
            strokeLinecap="round"
          />
        </svg>

        {!isCrm && (
          <>
            <div className="absolute top-2 left-2.5 sm:left-[5%] osieka-sway">
              <svg className="w-7 h-12 sm:w-10 sm:h-16" viewBox="0 0 56 84" fill="none">
                <line x1="28" y1="0" x2="28" y2="24" stroke="#E6B84C" strokeWidth="1.5" />
                <circle cx="28" cy="44" r="18" fill="#9E2A2B" stroke="#E6B84C" strokeWidth="2" />
                <circle cx="28" cy="44" r="10" fill="none" stroke="#F5D06B" strokeWidth="1.2" strokeDasharray="3 3" />
                <circle cx="28" cy="44" r="4.5" fill="#1E5631" stroke="#F5D06B" strokeWidth="1.2" />
                <rect x="25.5" y="62" width="5" height="14" rx="2" fill="#E6B84C" />
              </svg>
            </div>
            <div className="absolute top-2 right-2.5 sm:right-[5%] osieka-sway" style={{ animationDelay: "1.2s" }}>
              <svg className="w-7 h-12 sm:w-10 sm:h-16" viewBox="0 0 56 84" fill="none">
                <line x1="28" y1="0" x2="28" y2="24" stroke="#E6B84C" strokeWidth="1.5" />
                <circle cx="28" cy="44" r="18" fill="#1E5631" stroke="#E6B84C" strokeWidth="2" />
                <circle cx="28" cy="44" r="10" fill="none" stroke="#F5D06B" strokeWidth="1.2" strokeDasharray="3 3" />
                <circle cx="28" cy="44" r="4.5" fill="#9E2A2B" stroke="#F5D06B" strokeWidth="1.2" />
                <rect x="25.5" y="62" width="5" height="14" rx="2" fill="#E6B84C" />
              </svg>
            </div>
          </>
        )}
      </div>
    )
  }

  /* -------------------------------------------------------------------
     5. EASTER: Olive-Gold Vine & Swaying Fabergé Egg Ornaments
  ------------------------------------------------------------------- */
  return (
    <div
      className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className={isCrm ? "w-full h-3.5 sm:h-4" : "w-full h-5 sm:h-8 lg:h-9"}
      >
        <path
          d="M0,3 Q180,32 360,5 Q540,32 720,5 Q900,32 1080,5 Q1260,32 1440,3"
          fill="none"
          stroke="#2D6A4F"
          strokeWidth={isCrm ? "4.5" : "6.5"}
          strokeLinecap="round"
        />
        <path
          d="M0,3 Q180,32 360,5 Q540,32 720,5 Q900,32 1080,5 Q1260,32 1440,3"
          fill="none"
          stroke="#E9C46A"
          strokeWidth="1.8"
          strokeDasharray="6 8"
        />
      </svg>

      {!isCrm && (
        <>
          <div className="absolute top-1 left-3 sm:left-[6%] osieka-sway">
            <svg className="w-6 h-12 sm:w-9 sm:h-16" viewBox="0 0 52 86" fill="none">
              <line x1="26" y1="0" x2="26" y2="28" stroke="#E9C46A" strokeWidth="1.4" />
              <ellipse cx="26" cy="52" rx="15" ry="20" fill="#2D6A4F" stroke="#E9C46A" strokeWidth="1.8" />
              <path d="M12 52 Q26 43 40 52 Q26 61 12 52 Z" stroke="#F4D58D" strokeWidth="1.3" />
              <circle cx="26" cy="52" r="2.8" fill="#F4D58D" />
            </svg>
          </div>
          <div className="absolute top-1 right-3 sm:right-[6%] osieka-sway" style={{ animationDelay: "1.4s" }}>
            <svg className="w-6 h-12 sm:w-9 sm:h-16" viewBox="0 0 52 86" fill="none">
              <line x1="26" y1="0" x2="26" y2="32" stroke="#E9C46A" strokeWidth="1.4" />
              <ellipse cx="26" cy="56" rx="15" ry="20" fill="#4A3556" stroke="#E9C46A" strokeWidth="1.8" />
              <path d="M12 56 Q26 47 40 56 Q26 65 12 56 Z" stroke="#F4D58D" strokeWidth="1.3" />
              <circle cx="26" cy="56" r="2.8" fill="#F4D58D" />
            </svg>
          </div>
        </>
      )}
    </div>
  )
}
