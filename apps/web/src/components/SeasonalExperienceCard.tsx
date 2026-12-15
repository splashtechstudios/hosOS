"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { CalendarDays, CheckCircle2 } from "lucide-react"
import { SeasonalThemeDefinition, SeasonalThemeId } from "@/lib/seasonalThemes"
import { LottieAnimation } from "@/components/LottieAnimation"
import { SeasonalArcGreeting } from "@/components/SeasonalArcGreeting"

interface SeasonalExperienceCardProps {
  theme: SeasonalThemeDefinition
  onBookSeasonalStay: () => void
}

interface SeasonalHighlights {
  eyebrow: string
  greetingHeading: string
  description: string
  perks: string[]
  animations: Array<{ src: string; label: string; sizeClass: string }>
}

const SEASONAL_CONTENT: Record<Exclude<SeasonalThemeId, "default">, SeasonalHighlights> = {
  christmas: {
    eyebrow: "Merry Christmas • December at Osieka",
    greetingHeading: "Merry Christmas from Osieka Resort!",
    description:
      "Wishing you warmth, joy, and serene rest in the hills of Ogori. Celebrate Christmas with festive platters, evening bonfire gatherings, and 24/7 solar-cooled suites.",
    perks: [
      "Christmas Eve Bonfire & Festive Roast Platter",
      "Complimentary Spiced Welcome Drink",
      "Family & Executive VIP Solar Suites",
    ],
    animations: [
      { src: "/animations/evergreen-tree.json", label: "Christmas Tree", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
      { src: "/animations/snowman.json", label: "Snowman", sizeClass: "w-20 h-20 sm:w-24 sm:h-24" },
      { src: "/animations/gift.json", label: "Christmas Gift", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
    ],
  },
  new_year: {
    eyebrow: "Happy New Year • Gala Edition",
    greetingHeading: "Happy New Year from Osieka Resort!",
    description:
      "Cheers to fresh beginnings in peaceful Ogori. Welcome the new year around our Countdown Bonfire Lounge with fine wines, signature cocktails, and leisurely New Year’s Day dining.",
    perks: [
      "Countdown Bonfire & Lounge Gala",
      "Curated Wine & Cocktail Pairings",
      "New Year’s Morning Brunch Options",
    ],
    animations: [
      { src: "/animations/fireworks.json", label: "Fireworks", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
      { src: "/animations/champagne.json", label: "Champagne Toast", sizeClass: "w-20 h-20 sm:w-24 sm:h-24" },
      { src: "/animations/party-popper.json", label: "Celebration", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
    ],
  },
  valentine: {
    eyebrow: "Happy Valentine’s Day • Couples Retreat",
    greetingHeading: "Happy Valentine’s Day from Osieka Resort!",
    description:
      "Celebrate love in quiet luxury away from the rush. Enjoy candlelit dining under the Ogori night sky, romantic VIP suites, chilled wines, and tranquil mornings together.",
    perks: [
      "Candlelit Dinner & Grilled Fish Platter",
      "Romantic VIP Suite & Chilled Wine",
      "Starlit Bonfire Seating for Two",
    ],
    animations: [
      { src: "/animations/rose.json", label: "Rose", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
      { src: "/animations/heart-sparkle.json", label: "Sparkling Heart", sizeClass: "w-20 h-20 sm:w-24 sm:h-24" },
      { src: "/animations/heart-gift.json", label: "Valentine Gift", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
    ],
  },
  ovia: {
    eyebrow: "Happy Ovia Osese Festival • Ogori Heritage",
    greetingHeading: "Happy Ovia Osese Festival — Welcome Home!",
    description:
      "Celebrating Ogori’s proudest cultural heritage! Osieka Resort welcomes homecoming families and honoured guests with serene 24/7 solar-powered lodges and authentic native cuisine.",
    perks: [
      "Minutes from Ogori Festival Grounds",
      "Fresh Native Pepper Soup & Goat Meat",
      "Group & Family Homecoming Suites",
    ],
    animations: [
      { src: "/animations/drum.json", label: "Festival Drum", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
      { src: "/animations/confetti.json", label: "Celebration", sizeClass: "w-20 h-20 sm:w-24 sm:h-24" },
      { src: "/animations/sparkles.json", label: "Heritage Glow", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
    ],
  },
  easter: {
    eyebrow: "Happy Easter • Rest & Renewal",
    greetingHeading: "Happy Easter from Osieka Resort!",
    description:
      "Wishing you a joyful and restorative Easter weekend amidst Ogori’s cool breezes and lush greenery—ideal for families, retreats, and peaceful holiday stays.",
    perks: [
      "Easter Sunday Family Brunch",
      "Peaceful Grounds & Evening Bonfire",
      "24/7 Off-Grid Solar Power & Inverter AC",
    ],
    animations: [
      { src: "/animations/blossom.json", label: "Spring Blossom", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
      { src: "/animations/bouquet.json", label: "Easter Bouquet", sizeClass: "w-20 h-20 sm:w-24 sm:h-24" },
      { src: "/animations/hatching-chick.json", label: "Easter Chick", sizeClass: "w-16 h-16 sm:w-20 sm:h-20" },
    ],
  },
}

export function SeasonalExperienceCard({
  theme,
  onBookSeasonalStay,
}: SeasonalExperienceCardProps) {
  if (theme.id === "default") return null

  const content = SEASONAL_CONTENT[theme.id]
  if (!content) return null

  return (
    <section className="pt-8 sm:pt-10 pb-2">
      <div className="osieka-container">
        <div
          className="relative overflow-hidden rounded-2xl p-5 sm:p-7 lg:p-8 border shadow-sm"
          style={{
            backgroundColor: "var(--theme-surface)",
            borderColor: "var(--theme-border)",
          }}
        >
          <div className="relative z-10 grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 lg:col-span-8 space-y-3">
              <div
                className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full border"
                style={{
                  color: "var(--theme-accent)",
                  backgroundColor: "var(--theme-bg)",
                  borderColor: "var(--theme-border)",
                }}
              >
                <LottieAnimation src={content.animations[1].src} className="w-4 h-4" />
                <span>{content.eyebrow}</span>
              </div>

              <h2
                className="font-osieka-serif text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                {content.greetingHeading}
              </h2>

              <p
                className="text-xs sm:text-sm leading-relaxed max-w-2xl"
                style={{ color: "var(--theme-muted)" }}
              >
                {content.description}
              </p>

              <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-0.5">
                {content.perks.map((perk) => (
                  <div
                    key={perk}
                    className="inline-flex items-center gap-1.5 text-xs font-medium"
                    style={{ color: "var(--theme-ink)" }}
                  >
                    <CheckCircle2
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: "var(--theme-secondary)" }}
                    />
                    <span>{perk}</span>
                  </div>
                ))}
              </div>

              <div className="pt-1.5">
                <Button
                  type="button"
                  onClick={onBookSeasonalStay}
                  className="text-white font-semibold rounded-full px-6 h-10 text-xs sm:text-sm gap-2 shadow-sm hover:opacity-95 active:scale-95"
                  style={{ backgroundColor: "var(--theme-accent)" }}
                >
                  <CalendarDays className="w-4 h-4" />
                  {theme.bannerCta}
                </Button>
              </div>
            </div>

            {/* Clean Real Lottie Showcase with Animated Semi-Circle Greeting Above */}
            <div className="md:col-span-5 lg:col-span-4 flex flex-col items-center justify-center gap-2">
              <div
                className="w-full rounded-2xl border px-4 pt-3 pb-5 flex flex-col items-center justify-center"
                style={{
                  backgroundColor: "var(--theme-bg)",
                  borderColor: "var(--theme-border)",
                }}
              >
                <SeasonalArcGreeting
                  text={theme.clearGreeting}
                  accentColor={theme.cssVars["--theme-accent"]}
                  secondaryColor={theme.cssVars["--theme-secondary"]}
                  width={236}
                />
                <div className="flex items-end justify-center gap-1 sm:gap-2 -mt-2">
                  {content.animations.map((anim) => (
                    <LottieAnimation
                      key={anim.src}
                      src={anim.src}
                      autoplay
                      className={anim.sizeClass}
                      ariaLabel={anim.label}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
