"use client"

import React from "react"
import { SeasonalThemeDefinition } from "@/lib/seasonalThemes"

interface SeasonalHeaderTrimProps {
  theme: SeasonalThemeDefinition
  enabled: boolean
  variant?: "public" | "crm"
}

/**
 * Sticky lightweight seasonal decoration dropping from the bottom edge of the header
 * across both the public website and inner CRM pages (mobile-responsive).
 */
export function SeasonalHeaderTrim({
  theme,
  enabled,
  variant = "public",
}: SeasonalHeaderTrimProps) {
  if (!enabled || theme.id === "default") return null

  const isCrm = variant === "crm"

  /* 1. CHRISTMAS: Lightweight draped pine swag + twinkling fairy lights + small hanging bells/baubles */
  if (theme.id === "christmas") {
    return (
      <div
        className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 42"
          preserveAspectRatio="none"
          className={isCrm ? "w-full h-4 sm:h-5 opacity-90" : "w-full h-5 sm:h-7 opacity-90"}
        >
          <path
            d="M0,2 Q144,30 288,4 Q432,30 576,4 Q720,30 864,4 Q1008,30 1152,4 Q1296,30 1440,2"
            fill="none"
            stroke="#166534"
            strokeWidth={isCrm ? "3" : "3.8"}
            strokeLinecap="round"
          />
          <path
            d="M0,2 Q144,30 288,4 Q432,30 576,4 Q720,30 864,4 Q1008,30 1152,4 Q1296,30 1440,2"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="1.2"
            strokeDasharray="5 10"
          />
          {[144, 432, 720, 1008, 1296].map((cx, i) => (
            <g key={cx}>
              <line x1={cx} y1="16" x2={cx} y2="27" stroke="#D4AF37" strokeWidth="1.1" />
              <circle
                cx={cx}
                cy="30"
                r={isCrm ? "3.2" : "4"}
                fill={i % 2 === 0 ? "#B91C1C" : "#F59E0B"}
                className="osieka-fairy-light"
                style={{ animationDelay: `${i * 0.4}s` }}
              />
            </g>
          ))}
        </svg>
      </div>
    )
  }

  /* 2. NEW YEAR: Champagne-gold string lights & tiny hanging stars */
  if (theme.id === "new_year") {
    return (
      <div
        className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 40"
          preserveAspectRatio="none"
          className={isCrm ? "w-full h-4 sm:h-5 opacity-90" : "w-full h-5 sm:h-7 opacity-90"}
        >
          <path
            d="M0,2 Q180,28 360,4 Q540,28 720,4 Q900,28 1080,4 Q1260,28 1440,2"
            fill="none"
            stroke="#D9A441"
            strokeWidth="2.2"
          />
          {[180, 540, 900, 1260].map((cx, i) => (
            <g key={cx}>
              <line x1={cx} y1="15" x2={cx} y2="25" stroke="#F0CE75" strokeWidth="1" />
              <circle
                cx={cx}
                cy="28"
                r={isCrm ? "3" : "3.8"}
                fill="#FEF08A"
                className="osieka-fairy-light"
                style={{ animationDelay: `${i * 0.45}s` }}
              />
            </g>
          ))}
        </svg>
      </div>
    )
  }

  /* 3. VALENTINE: Rose-gold drape with tiny hanging crimson drops */
  if (theme.id === "valentine") {
    return (
      <div
        className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 40"
          preserveAspectRatio="none"
          className={isCrm ? "w-full h-4 sm:h-5 opacity-90" : "w-full h-5 sm:h-7 opacity-90"}
        >
          <path
            d="M0,2 Q180,28 360,4 Q540,28 720,4 Q900,28 1080,4 Q1260,28 1440,2"
            fill="none"
            stroke="#BE185D"
            strokeWidth="2.2"
            strokeDasharray="6 6"
          />
          {[180, 540, 900, 1260].map((cx, i) => (
            <g key={cx}>
              <line x1={cx} y1="15" x2={cx} y2="25" stroke="#F4A6C1" strokeWidth="1" />
              <circle
                cx={cx}
                cy="28"
                r={isCrm ? "3" : "3.8"}
                fill={i % 2 === 0 ? "#BE185D" : "#F4A6C1"}
                className="osieka-fairy-light"
                style={{ animationDelay: `${i * 0.45}s` }}
              />
            </g>
          ))}
        </svg>
      </div>
    )
  }

  /* 4. OVIA OSESE: Woven Ogori heritage band + coral-bead & gold drop swag */
  if (theme.id === "ovia") {
    return (
      <div
        className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
        aria-hidden="true"
      >
        <div
          className="w-full h-[2.5px] opacity-95"
          style={{
            background:
              "repeating-linear-gradient(90deg, #9E2A2B 0px, #9E2A2B 18px, #E6B84C 18px, #E6B84C 28px, #1E5631 28px, #1E5631 46px)",
          }}
        />
        <svg
          viewBox="0 0 1440 38"
          preserveAspectRatio="none"
          className={isCrm ? "w-full h-3.5 sm:h-4 opacity-90" : "w-full h-4 sm:h-6 opacity-90"}
        >
          <path
            d="M0,2 Q180,26 360,3 Q540,26 720,3 Q900,26 1080,3 Q1260,26 1440,2"
            fill="none"
            stroke="#9E2A2B"
            strokeWidth="3.2"
            strokeDasharray="8 5"
          />
          {[180, 540, 900, 1260].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy="19"
              r={isCrm ? "3" : "3.8"}
              fill={i % 2 === 0 ? "#E6B84C" : "#1E5631"}
            />
          ))}
        </svg>
      </div>
    )
  }

  /* 5. EASTER: Delicate olive-gold drop vine with tiny hanging golden charms */
  return (
    <div
      className="pointer-events-none absolute top-full inset-x-0 overflow-visible select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        className={isCrm ? "w-full h-4 sm:h-5 opacity-90" : "w-full h-5 sm:h-7 opacity-90"}
      >
        <path
          d="M0,2 Q180,26 360,4 Q540,26 720,4 Q900,26 1080,4 Q1260,26 1440,2"
          fill="none"
          stroke="#2D6A4F"
          strokeWidth="2.6"
        />
        {[180, 540, 900, 1260].map((cx, i) => (
          <g key={cx}>
            <line x1={cx} y1="15" x2={cx} y2="24" stroke="#E9C46A" strokeWidth="1" />
            <ellipse
              cx={cx}
              cy="28"
              rx={isCrm ? "2.6" : "3.4"}
              ry={isCrm ? "3.6" : "4.6"}
              fill={i % 2 === 0 ? "#E9C46A" : "#6D4C7D"}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}
