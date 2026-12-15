"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { CalendarDays, Volume2, Sparkles, CheckCircle2 } from "lucide-react"
import { SeasonalThemeDefinition, SeasonalThemeId } from "@/lib/seasonalThemes"
import { playSeasonalJingle, getJingleButtonLabel } from "@/lib/seasonalAudio"

interface SeasonalExperienceCardProps {
  theme: SeasonalThemeDefinition
  onBookSeasonalStay: () => void
}

interface SeasonalHighlights {
  eyebrow: string
  headline: string
  description: string
  perks: string[]
}

const SEASONAL_CONTENT: Record<Exclude<SeasonalThemeId, "default">, SeasonalHighlights> = {
  christmas: {
    eyebrow: "Yuletide Edition • December at Osieka",
    headline: "A Warm Solar-Lit Christmas in the Hills of Ogori",
    description:
      "Trade city noise for evergreen serenity. Celebrate the Yuletide season with glowing lantern gardens, festive charcoal-grilled platters, holiday carols around our evening bonfire, and 24/7 solar-cooled suites.",
    perks: [
      "Christmas Eve Bonfire, Carols & Festive Roast Platter",
      "Complimentary Warm Spiced Welcome Drink on Arrival",
      "Family & Executive VIP Suites Powered 100% Off-Grid",
    ],
  },
  new_year: {
    eyebrow: "New Year Gala • Toast Under the Stars",
    headline: "Ring In the New Year in Serene Luxury",
    description:
      "Step into a bright new year surrounded by Ogori’s peaceful hills. Enjoy our Countdown Bonfire Lounge, midnight champagne toast, and a leisurely New Year’s Day African & Continental brunch.",
    perks: [
      "New Year’s Eve Countdown Bonfire & Lounge Gala",
      "Curated Wine, Spirits & Signature Cocktail Pairings",
      "Late Check-Out & New Year’s Morning Brunch Options",
    ],
  },
  valentine: {
    eyebrow: "Valentine’s Edition • Couples Retreat",
    headline: "An Intimate Escape Crafted for Two",
    description:
      "Celebrate love away from the rush. Indulge in candlelit dining under the Ogori night sky, rose-petal VIP suite ambience, chilled wines, and tranquil mornings together.",
    perks: [
      "Candlelit Two-Course Dinner & Grilled Fish Platter",
      "Romantic VIP Suite Turndown & Chilled Wine Service",
      "Private Starlit Bonfire Seating & Priority Room Service",
    ],
  },
  ovia: {
    eyebrow: "Ovia Osese Cultural Festival • Ogori Heritage",
    headline: "Welcome Home for Ogori’s Proudest Celebration",
    description:
      "As sons, daughters, and honoured guests gather in Ogori for the iconic Ovia Osese festival, Osieka Resort welcomes you with serene 24/7 solar-powered lodges, authentic native cuisine, and warm homecoming hospitality.",
    perks: [
      "Minutes from Ogori Festival Grounds in Peaceful Ayeromi",
      "Fresh Native Pepper Soup, Goat Meat & Grilled Fish Platters",
      "Group & Family Homecoming Suite Reservations Available",
    ],
  },
  easter: {
    eyebrow: "Easter Holiday • Rest & Renewal Retreat",
    headline: "Unwind Together This Easter in Ogori",
    description:
      "Rejuvenate over the Easter long weekend amidst cool country breezes and lush greenery. Ideal for families, church retreats, and friends seeking peaceful rest and soulful dining.",
    perks: [
      "Easter Sunday Family Brunch & Freshly Prepared Delicacies",
      "Peaceful Hilltop Grounds & Weekend Evening Bonfire",
      "Uninterrupted 24/7 Off-Grid Solar Power & Inverter AC",
    ],
  },
}

function SeasonalArtwork({ themeId }: { themeId: Exclude<SeasonalThemeId, "default"> }) {
  if (themeId === "christmas") {
    return (
      <svg viewBox="0 0 260 210" className="w-full max-w-[250px] h-auto drop-shadow-xl" fill="none">
        {/* Soft Night Halo */}
        <circle cx="130" cy="105" r="88" fill="rgba(255,255,255,0.06)" stroke="#E5C158" strokeOpacity="0.35" strokeDasharray="4 6" />
        {/* Illuminated Christmas Tree (Left-Center) */}
        <polygon points="94,28 54,96 74,96 42,158 146,158 114,96 134,96" fill="#14532D" stroke="#E5C158" strokeWidth="1.8" />
        <rect x="86" y="158" width="16" height="22" rx="2" fill="#4A2C1D" />
        {/* Golden Star on Tree */}
        <polygon points="94,14 98,24 109,24 100,30 103,40 94,34 85,40 88,30 79,24 90,24" fill="#FDE047" />
        {/* Garland & Ornaments on Tree */}
        <path d="M68 88 Q94 102 120 88" stroke="#E5C158" strokeWidth="1.6" strokeDasharray="4 4" />
        <path d="M56 128 Q94 146 132 128" stroke="#E5C158" strokeWidth="1.6" strokeDasharray="4 4" />
        <circle cx="82" cy="76" r="4.5" fill="#EF4444" />
        <circle cx="106" cy="96" r="4.5" fill="#FDE047" className="osieka-fairy-light" />
        <circle cx="72" cy="126" r="5" fill="#FDE047" className="osieka-fairy-light" style={{ animationDelay: "0.5s" }} />
        <circle cx="114" cy="138" r="5" fill="#EF4444" />
        <circle cx="94" cy="114" r="4" fill="#FFFDF9" />
        {/* Boutique Luxury Snowman (Right) */}
        <circle cx="184" cy="148" r="26" fill="#FFFDF9" stroke="#E5C158" strokeWidth="1.6" />
        <circle cx="184" cy="108" r="19" fill="#FFFDF9" stroke="#E5C158" strokeWidth="1.6" />
        <circle cx="184" cy="78" r="13" fill="#FFFDF9" stroke="#E5C158" strokeWidth="1.6" />
        {/* Snowman Top Hat */}
        <rect x="169" y="61" width="30" height="4.5" rx="2" fill="#123524" stroke="#E5C158" strokeWidth="1" />
        <rect x="174" y="46" width="20" height="16" rx="2" fill="#123524" stroke="#E5C158" strokeWidth="1" />
        <rect x="174" y="57" width="20" height="3.5" fill="#B91C1C" />
        {/* Snowman Scarf & Gold Buttons */}
        <path d="M170 90 Q184 97 198 90 L200 96 Q184 103 168 96 Z" fill="#B91C1C" />
        <path d="M190 94 L198 114 L191 116 L185 96 Z" fill="#B91C1C" stroke="#F3D27A" strokeWidth="0.9" />
        <circle cx="184" cy="108" r="2.2" fill="#123524" />
        <circle cx="184" cy="117" r="2.2" fill="#123524" />
        <circle cx="184" cy="136" r="2.5" fill="#123524" />
        {/* Wrapped Gift Box */}
        <rect x="128" y="156" width="26" height="22" rx="3" fill="#B91C1C" stroke="#F3D27A" strokeWidth="1.4" />
        <line x1="141" y1="156" x2="141" y2="178" stroke="#F3D27A" strokeWidth="2.4" />
        <line x1="128" y1="167" x2="154" y2="167" stroke="#F3D27A" strokeWidth="2.4" />
        {/* Ground Snow Drift */}
        <path d="M24 182 Q130 170 236 182" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    )
  }

  if (themeId === "new_year") {
    return (
      <svg viewBox="0 0 260 210" className="w-full max-w-[240px] h-auto drop-shadow-xl" fill="none">
        <circle cx="130" cy="105" r="86" fill="rgba(240,206,117,0.06)" stroke="#F0CE75" strokeOpacity="0.35" strokeDasharray="4 6" />
        {/* Starburst Firework */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="130"
            y1="56"
            x2="130"
            y2="24"
            stroke="#F0CE75"
            strokeWidth="1.6"
            strokeLinecap="round"
            transform={`rotate(${deg} 130 62)`}
          />
        ))}
        {/* Clinking Champagne Flutes */}
        <g transform="rotate(-14 108 130)">
          <path d="M96 86 L120 86 L114 134 C113 142 103 142 102 134 Z" fill="rgba(240,206,117,0.28)" stroke="#F0CE75" strokeWidth="2" />
          <line x1="108" y1="140" x2="108" y2="176" stroke="#F0CE75" strokeWidth="2" />
          <line x1="94" y1="176" x2="122" y2="176" stroke="#F0CE75" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <g transform="rotate(14 152 130)">
          <path d="M140 86 L164 86 L158 134 C157 142 147 142 146 134 Z" fill="rgba(240,206,117,0.28)" stroke="#F0CE75" strokeWidth="2" />
          <line x1="152" y1="140" x2="152" y2="176" stroke="#F0CE75" strokeWidth="2" />
          <line x1="138" y1="176" x2="166" y2="176" stroke="#F0CE75" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <circle cx="130" cy="78" r="3.5" fill="#FEF08A" className="osieka-fairy-light" />
        <circle cx="120" cy="68" r="2.5" fill="#FEF08A" />
        <circle cx="142" cy="70" r="2.5" fill="#FEF08A" />
      </svg>
    )
  }

  if (themeId === "valentine") {
    return (
      <svg viewBox="0 0 260 210" className="w-full max-w-[240px] h-auto drop-shadow-xl" fill="none">
        <circle cx="130" cy="105" r="84" fill="rgba(244,166,193,0.08)" stroke="#F4A6C1" strokeOpacity="0.4" strokeDasharray="4 6" />
        {/* Intertwined Velvet & Rose-Gold Hearts */}
        <path
          d="M116 150 C116 150 64 118 64 84 C64 66 78 54 94 54 C104 54 112 60 116 68 C120 60 128 54 138 54 C154 54 168 66 168 84 C168 118 116 150 116 150 Z"
          fill="#BE185D"
          fillOpacity="0.78"
          stroke="#FBCFE8"
          strokeWidth="2"
        />
        <path
          d="M152 162 C152 162 112 138 112 112 C112 98 122 88 134 88 C142 88 148 93 152 99 C156 93 162 88 170 88 C182 88 192 98 192 112 C192 138 152 162 152 162 Z"
          fill="rgba(255,253,253,0.14)"
          stroke="#F4A6C1"
          strokeWidth="2"
        />
        {/* Subtle Sparkles */}
        <circle cx="80" cy="48" r="3" fill="#FBCFE8" className="osieka-fairy-light" />
        <circle cx="186" cy="64" r="3.5" fill="#F4A6C1" className="osieka-fairy-light" style={{ animationDelay: "0.7s" }} />
      </svg>
    )
  }

  if (themeId === "ovia") {
    return (
      <svg viewBox="0 0 260 210" className="w-full max-w-[240px] h-auto drop-shadow-xl" fill="none">
        {/* Royal Ceremonial Crest */}
        <circle cx="130" cy="105" r="84" fill="rgba(230,184,76,0.08)" stroke="#E6B84C" strokeWidth="1.8" strokeDasharray="6 4" />
        <circle cx="130" cy="105" r="64" fill="rgba(158,42,43,0.45)" stroke="#F5D06B" strokeWidth="2.2" />
        {/* Stylized Ceremonial Hand-Fan (Akupe) & Talking Drum Motif */}
        <path d="M100 72 L160 72 L146 105 L160 138 L100 138 L114 105 Z" fill="#1E5631" stroke="#F5D06B" strokeWidth="2" />
        <line x1="106" y1="74" x2="118" y2="136" stroke="#E6B84C" strokeWidth="1.3" />
        <line x1="130" y1="72" x2="130" y2="138" stroke="#E6B84C" strokeWidth="1.6" />
        <line x1="154" y1="74" x2="142" y2="136" stroke="#E6B84C" strokeWidth="1.3" />
        {/* Coral Bead Necklace Arc */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const angle = (Math.PI * (0.2 + i * 0.1))
          const cx = 130 + Math.cos(angle) * 76
          const cy = 105 + Math.sin(angle) * 76
          return <circle key={i} cx={cx} cy={cy} r="4.5" fill="#D9381E" stroke="#F5D06B" strokeWidth="1" />
        })}
      </svg>
    )
  }

  // Easter: Botanical Olive Wreath & Ornate Gold-Line Fabergé Egg
  return (
    <svg viewBox="0 0 260 210" className="w-full max-w-[240px] h-auto drop-shadow-xl" fill="none">
      <circle cx="130" cy="105" r="84" fill="rgba(233,196,106,0.08)" stroke="#E9C46A" strokeOpacity="0.45" strokeDasharray="4 6" />
      {/* Sunburst Rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="130"
          y1="36"
          x2="130"
          y2="20"
          stroke="#F4D58D"
          strokeWidth="1.6"
          strokeLinecap="round"
          transform={`rotate(${deg} 130 105)`}
        />
      ))}
      {/* Ornate Minimalist Gold-Line Easter Egg */}
      <ellipse cx="130" cy="106" rx="42" ry="56" fill="#2D6A4F" fillOpacity="0.82" stroke="#E9C46A" strokeWidth="2.4" />
      <path d="M90 106 Q130 82 170 106 Q130 130 90 106 Z" stroke="#F4D58D" strokeWidth="1.8" fill="rgba(244,213,141,0.16)" />
      <path d="M96 84 Q130 98 164 84" stroke="#E9C46A" strokeWidth="1.4" strokeDasharray="4 4" />
      <path d="M96 128 Q130 114 164 128" stroke="#E9C46A" strokeWidth="1.4" strokeDasharray="4 4" />
      <circle cx="130" cy="106" r="6" fill="#F4D58D" />
    </svg>
  )
}

export function SeasonalExperienceCard({
  theme,
  onBookSeasonalStay,
}: SeasonalExperienceCardProps) {
  const [isPlaying, setIsPlaying] = useState(false)

  if (theme.id === "default") return null

  const content = SEASONAL_CONTENT[theme.id]
  if (!content) return null

  const handlePlayJingle = () => {
    const played = playSeasonalJingle(theme.id)
    if (played) {
      setIsPlaying(true)
      setTimeout(() => setIsPlaying(false), 3200)
    }
  }

  return (
    <section className="pt-10 sm:pt-14 pb-2">
      <div className="osieka-container">
        <div
          className="relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12 text-white shadow-2xl border border-white/15"
          style={{ background: "var(--theme-dark-gradient)" }}
        >
          {/* Subtle decorative radial glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-25 blur-3xl"
            style={{ backgroundColor: "var(--theme-accent)" }}
          />

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div
                className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full bg-white/10 border border-white/20"
                style={{ color: "var(--theme-accent-soft)" }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {content.eyebrow}
              </div>

              <h2 className="font-osieka-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
                {content.headline}
              </h2>

              <p className="text-xs sm:text-sm lg:text-base text-white/85 leading-relaxed max-w-2xl">
                {content.description}
              </p>

              <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
                {content.perks.map((perk) => (
                  <div
                    key={perk}
                    className="flex items-start gap-2 bg-white/8 border border-white/15 rounded-2xl p-3 text-xs text-white/90"
                  >
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: "var(--theme-accent-soft)" }}
                    />
                    <span className="leading-snug">{perk}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="button"
                  onClick={onBookSeasonalStay}
                  className="text-white font-bold rounded-full px-7 h-11 text-xs sm:text-sm gap-2 shadow-lg hover:opacity-95 active:scale-95"
                  style={{ backgroundColor: "var(--theme-accent)" }}
                >
                  <CalendarDays className="w-4 h-4" />
                  {theme.bannerCta}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePlayJingle}
                  className="rounded-full px-5 h-11 text-xs sm:text-sm font-semibold bg-white/10 border-white/30 text-white hover:bg-white/20 gap-2 active:scale-95"
                >
                  <Volume2 className={`w-4 h-4 ${isPlaying ? "animate-pulse" : ""}`} style={{ color: "var(--theme-accent-soft)" }} />
                  {isPlaying ? "Playing Festive Chime..." : getJingleButtonLabel(theme.id)}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4 flex items-center justify-center">
              <SeasonalArtwork themeId={theme.id} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
