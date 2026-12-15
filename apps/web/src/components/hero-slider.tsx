"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, ShieldCheck, CalendarDays, Utensils, Sparkles } from "lucide-react"
import Image from "next/image"
import { SeasonalThemeDefinition, SEASONAL_THEMES } from "@/lib/seasonalThemes"
import { SeasonalAmbientLayer } from "@/components/SeasonalAmbientLayer"

interface HeroSliderProps {
  onBookNow: () => void
  onSeeMenu: () => void
  activeTheme?: SeasonalThemeDefinition
  enableAmbientEffects?: boolean
  hasTopBanner?: boolean
}

const heroSlides = [
  {
    id: 1,
    image: "/12.jpg",
    tag: "100% Off-Grid Solar Powered • Ogori, Kogi State",
    title: "Where Earth, Sun & Serenity Converge",
    subtitle: "An Organic Sanctuary of Warm Hospitality in the Heart of Ogori",
    description:
      "Immerse yourself in tranquil nature, 100% solar-powered luxury lodges, soulful African & Continental dining, and starlit evening lounges.",
  },
  {
    id: 2,
    image: "/10.jpg",
    tag: "Tranquil Escape & Scenic Hills • 100% Solar Eco-Resort",
    title: "Unwind in Pure Natural Harmony",
    subtitle: "Surrounded by Lush Gardens and Fresh Country Breeze",
    description:
      "Designed for couples, executives, and families seeking peace away from the noise—powered 24/7 by our clean, silent off-grid solar microgrid.",
  },
  {
    id: 3,
    image: "/4.jpg",
    tag: "24/7 100% Off-Grid Solar Power • Inverter AC",
    title: "Restful Lodges & VIP Suites",
    subtitle: "Thoughtful Comfort Crafted for Deep Relaxation",
    description:
      "Experience our sanitized, solar air-conditioned Standard Rooms and spacious VIP Suites with private en-suite baths and priority room service.",
  },
  {
    id: 4,
    image: "/22.jpeg",
    tag: "Fresh Daily • African & Continental Kitchen",
    title: "Soulful Culinary Craft",
    subtitle: "Charcoal-Grilled Delicacies & Signature Native Flavors",
    description:
      "Savor whole grilled croaker fish platters, fragrant coconut rice with spicy goat meat, and aromatic native pepper soup made fresh to order.",
  },
  {
    id: 5,
    image: "/13.jpg",
    tag: "Open-Air Lounge & Weekend Bonfire",
    title: "Golden Evenings Under the Stars",
    subtitle: "Chilled Drinks, Fine Spirits & Weekend Bonfire Nights",
    description:
      "Gather by the warmth of our weekend bonfire with chilled beers, fresh fruit smoothies, signature cocktails, and great company.",
  },
]

export function HeroSlider({
  onBookNow,
  onSeeMenu,
  activeTheme = SEASONAL_THEMES.default,
  enableAmbientEffects = true,
  hasTopBanner = false,
}: HeroSliderProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    if (!isAutoPlaying) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 6500)

    return () => clearInterval(interval)
  }, [isAutoPlaying])

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index)
    setIsAutoPlaying(false)
    setTimeout(() => setIsAutoPlaying(true), 10000)
  }, [])

  const goToPrevious = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
    setIsAutoPlaying(false)
    setTimeout(() => setIsAutoPlaying(true), 10000)
  }, [])

  const goToNext = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    setIsAutoPlaying(false)
    setTimeout(() => setIsAutoPlaying(true), 10000)
  }, [])

  const slide = heroSlides[currentSlide]
  const eyebrowText =
    currentSlide === 0 && activeTheme.heroTaglineOverride ? activeTheme.heroTaglineOverride : slide.tag

  return (
    <section
      id="home"
      className="relative min-h-[620px] sm:min-h-[680px] lg:min-h-[760px] lg:h-[92vh] max-h-[920px] overflow-hidden flex flex-col justify-center"
      style={{ backgroundColor: "var(--theme-ink-deep)" }}
    >
      {/* Slides Container */}
      <div className="absolute inset-0">
        {heroSlides.map((s, index) => (
          <div
            key={s.id}
            className={`absolute inset-0 transition-all duration-1000 ease-out ${
              index === currentSlide ? "opacity-100 scale-100" : "opacity-0 scale-105"
            }`}
          >
            <Image
              src={s.image || "/placeholder.svg"}
              alt={s.title}
              fill
              className="object-cover"
              priority={index === 0}
            />
            <div
              className="absolute inset-0"
              style={{
                background: "var(--theme-hero-overlay)",
              }}
            />
          </div>
        ))}
      </div>

      {/* Subtle Seasonal Ambient Effects */}
      <SeasonalAmbientLayer theme={activeTheme} enabled={enableAmbientEffects} />

      {/* Content Overlay — Spacious Vertical Rhythm Above Quick-Booking Bar */}
      <div
        className={`relative z-10 w-full ${
          hasTopBanner ? "pt-36 sm:pt-40" : "pt-28 sm:pt-32"
        } pb-28 sm:pb-36`}
      >
        <div className="osieka-container relative flex items-center justify-between gap-4">
          {/* Left Arrow */}
          <button
            onClick={goToPrevious}
            className="hidden lg:flex bg-white/10 hover:bg-[var(--theme-accent)] text-white backdrop-blur-md border border-white/25 hover:border-transparent rounded-full p-3.5 transition-all duration-300 group shadow-lg shrink-0"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
          </button>

          <div className="text-center text-white max-w-3xl mx-auto px-1 sm:px-4">
            {/* Eyebrow Tag */}
            <div
              className="inline-flex items-center gap-2 backdrop-blur-md px-4 py-1.5 sm:px-5 sm:py-2 rounded-full text-[10px] sm:text-xs font-bold tracking-[0.14em] uppercase mb-5 shadow-lg max-w-full border"
              style={{
                backgroundColor: "rgba(15, 12, 10, 0.58)",
                borderColor: "var(--theme-accent-soft)",
                color: "#FAF7F2",
              }}
            >
              {activeTheme.id !== "default" ? (
                <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--theme-accent-soft)" }} />
              ) : (
                <span
                  className="w-2 h-2 rounded-full animate-pulse shrink-0"
                  style={{ backgroundColor: "var(--theme-accent)" }}
                />
              )}
              <span className="truncate">{eyebrowText}</span>
            </div>

            <h1 className="font-osieka-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-4 leading-[1.1] drop-shadow-md">
              {slide.title}
            </h1>

            <p
              className="text-sm sm:text-lg lg:text-xl font-semibold mb-3 tracking-wide leading-snug"
              style={{ color: "var(--theme-accent-soft)" }}
            >
              {slide.subtitle}
            </p>

            <p className="text-xs sm:text-base text-white/85 max-w-2xl mx-auto mb-7 sm:mb-9 leading-relaxed">
              {slide.description}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center w-full max-w-md mx-auto sm:max-w-none">
              <Button
                size="lg"
                className="text-white font-bold text-xs sm:text-sm px-7 sm:px-8 h-12 sm:h-13 rounded-full shadow-xl shadow-black/30 transform hover:-translate-y-0.5 transition-all duration-200 gap-2 w-full sm:w-auto active:scale-95 border border-white/20"
                style={{ backgroundColor: "var(--theme-accent)" }}
                onClick={onBookNow}
              >
                <CalendarDays className="w-4 h-4 shrink-0" />
                {activeTheme.id !== "default" ? activeTheme.bannerCta : "Reserve Your Stay"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-white border-white/40 hover:bg-white hover:text-[#23140B] font-semibold text-xs sm:text-sm px-7 sm:px-8 h-12 sm:h-13 rounded-full bg-black/30 backdrop-blur-md transform hover:-translate-y-0.5 transition-all duration-200 gap-2 w-full sm:w-auto active:scale-95"
                onClick={onSeeMenu}
              >
                <Utensils className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent-soft)" }} />
                Explore Dining &amp; Lounge
              </Button>
            </div>

            {/* Policy Pill */}
            <div className="mt-6 inline-flex items-center gap-2 text-[11px] sm:text-xs text-white/90 bg-black/45 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 max-w-full text-left">
              <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent-soft)" }} />
              <span className="leading-tight">
                Reservations honoured upon payment confirmation • Direct Concierge Support
              </span>
            </div>
          </div>

          {/* Right Arrow */}
          <button
            onClick={goToNext}
            className="hidden lg:flex bg-white/10 hover:bg-[var(--theme-accent)] text-white backdrop-blur-md border border-white/25 hover:border-transparent rounded-full p-3.5 transition-all duration-300 group shadow-lg shrink-0"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Slide Indicators — Positioned cleanly above the Quick-Booking Card */}
      <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentSlide ? "w-8 sm:w-10" : "w-2 sm:w-2.5 bg-white/45 hover:bg-white/80"
            }`}
            style={index === currentSlide ? { backgroundColor: "var(--theme-accent)" } : undefined}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Bottom Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-white/15 z-20">
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{
            width: `${((currentSlide + 1) / heroSlides.length) * 100}%`,
            background: "linear-gradient(90deg, var(--theme-secondary) 0%, var(--theme-accent) 60%, var(--theme-accent-soft) 100%)",
          }}
        />
      </div>
    </section>
  )
}
