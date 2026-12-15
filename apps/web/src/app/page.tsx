"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Coffee,
  Utensils,
  Star,
  Quote,
  Lightbulb,
  Home,
  ShieldCheck,
  CheckCircle2,
  CalendarDays,
  Wine,
  Tv,
  Wind,
  Bath,
  Menu,
  X,
  ArrowRight,
  Compass,
  Sun,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Expand,
  Volume2,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState, useEffect, useMemo, useCallback } from "react"
import { BookingModal } from "@/components/booking-modal"
import { NewsletterSection } from "@/components/newsletter-section"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { HeroSlider } from "@/components/hero-slider"
import { SeasonalExperienceCard } from "@/components/SeasonalExperienceCard"
import { playSeasonalJingle, getJingleButtonLabel } from "@/lib/seasonalAudio"
import { Toaster } from "@/components/ui/toaster"
import { toast } from "@/hooks/use-toast"
import {
  DEFAULT_THEME_CONFIG,
  SiteThemeConfigData,
  readCachedThemeConfig,
  resolveActiveTheme,
  writeCachedThemeConfig,
} from "@/lib/seasonalThemes"

const queryClient = new QueryClient()

const GALLERY_ITEMS = [
  { src: "/4.jpg", label: "Resort Exterior & Lodges", tag: "Architecture" },
  { src: "/5.jpg", label: "Signature Gourmet Cuisine", tag: "Kitchen" },
  { src: "/14.jpg", label: "Restful Room Interior", tag: "Accommodations" },
  { src: "/12.jpg", label: "Serene Outdoor Ambience", tag: "Sanctuary" },
  { src: "/15.jpg", label: "Lounge & Bar Experience", tag: "Nightlife" },
  { src: "/10.jpg", label: "Lush Nature & Gardens", tag: "Grounds" },
]

function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function getNextDayIso(fromIso: string, addDays = 1): string {
  const base = fromIso ? new Date(`${fromIso}T00:00:00`) : new Date()
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date()
    fallback.setDate(fallback.getDate() + addDays)
    return fallback.toISOString().split("T")[0]
  }
  base.setDate(base.getDate() + addDays)
  const y = base.getFullYear()
  const m = String(base.getMonth() + 1).padStart(2, "0")
  const d = String(base.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function OsiekaResortContent() {
  const todayIso = useMemo(() => getTodayIso(), [])
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [selectedRoomType, setSelectedRoomType] = useState<string>("standard")
  const [quickCheckIn, setQuickCheckIn] = useState<string>("")
  const [quickCheckOut, setQuickCheckOut] = useState<string>("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [isJinglePlaying, setIsJinglePlaying] = useState(false)

  // Gallery Lightbox State
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  // Seasonal Theme State
  const [themeConfig, setThemeConfig] = useState<SiteThemeConfigData>(DEFAULT_THEME_CONFIG)

  useEffect(() => {
    const cached = readCachedThemeConfig()
    setThemeConfig(cached)

    fetch("/api/theme", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.config) {
          setThemeConfig(data.config)
          writeCachedThemeConfig(data.config)
        }
      })
      .catch(() => {})

    const handleThemeUpdate = (e: Event) => {
      const custom = e as CustomEvent<SiteThemeConfigData>
      if (custom.detail) {
        setThemeConfig(custom.detail)
      } else {
        setThemeConfig(readCachedThemeConfig())
      }
    }
    window.addEventListener("hosos_theme_updated", handleThemeUpdate)
    window.addEventListener("storage", handleThemeUpdate)
    return () => {
      window.removeEventListener("hosos_theme_updated", handleThemeUpdate)
      window.removeEventListener("storage", handleThemeUpdate)
    }
  }, [])

  const { theme: activeTheme } = useMemo(() => resolveActiveTheme(themeConfig), [themeConfig])

  // Sync theme CSS variables onto document root so portals (BookingModal, Toaster) inherit active theme
  useEffect(() => {
    if (typeof document === "undefined") return
    const root = document.documentElement
    Object.entries(activeTheme.cssVars).forEach(([key, val]) => {
      root.style.setProperty(key, val)
    })
  }, [activeTheme])

  // Scroll listener for navbar elevation
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Keyboard support for Gallery Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null)
      if (e.key === "ArrowRight") setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY_ITEMS.length))
      if (e.key === "ArrowLeft")
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length))
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [lightboxIndex])

  const showSeasonalBanner =
    activeTheme.id !== "default" && themeConfig.enableSeasonalBanner && !bannerDismissed

  // Quick booking date validation
  const handleQuickCheckInChange = (val: string) => {
    setQuickCheckIn(val)
    if (val && quickCheckOut && new Date(quickCheckOut) <= new Date(val)) {
      setQuickCheckOut(getNextDayIso(val, 1))
    }
  }

  const handleQuickCheckOutChange = (val: string) => {
    if (quickCheckIn && val && new Date(val) <= new Date(quickCheckIn)) {
      setQuickCheckOut(getNextDayIso(quickCheckIn, 1))
      return
    }
    setQuickCheckOut(val)
  }

  const quickNights = useMemo(() => {
    if (!quickCheckIn || !quickCheckOut) return null
    const diff = Math.round(
      (new Date(`${quickCheckOut}T00:00:00`).getTime() - new Date(`${quickCheckIn}T00:00:00`).getTime()) /
        (1000 * 60 * 60 * 24)
    )
    return diff > 0 ? diff : null
  }, [quickCheckIn, quickCheckOut])

  // Contact Form State (Connected to CRM Message Board & Email List)
  const [contactFirstName, setContactFirstName] = useState("")
  const [contactLastName, setContactLastName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [contactPhone, setContactPhone] = useState("")
  const [contactSubject, setContactSubject] = useState("Room & Suite Inquiry")
  const [contactMessage, setContactMessage] = useState("")
  const [isSubmittingContact, setIsSubmittingContact] = useState(false)
  const [contactSuccessId, setContactSuccessId] = useState<string | null>(null)

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactFirstName.trim() || (!contactPhone.trim() && !contactEmail.trim()) || !contactMessage.trim()) {
      toast({
        title: "Missing Details",
        description: "Please provide your name, phone/WhatsApp or email, and your message.",
        variant: "destructive",
      })
      return
    }
    setIsSubmittingContact(true)
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "MESSAGE",
          firstName: contactFirstName.trim(),
          lastName: contactLastName.trim(),
          email: contactEmail.trim(),
          phone: contactPhone.trim(),
          subject: contactSubject,
          message: contactMessage.trim(),
          source: "CONTACT_FORM",
        }),
      })
      const data = await res.json()
      if (data.success) {
        setContactSuccessId(data.contactMessage?.messageId || "MSG-NEW")
        toast({
          title: "Message Delivered to Osieka Concierge",
          description: "Your inquiry has been logged on our live Message Board. Our team will reach out shortly.",
        })
        setContactFirstName("")
        setContactLastName("")
        setContactEmail("")
        setContactPhone("")
        setContactSubject("Room & Suite Inquiry")
        setContactMessage("")
      } else {
        toast({
          title: "Submission Error",
          description: data.error || "Unable to send message right now.",
          variant: "destructive",
        })
      }
    } catch {
      toast({
        title: "Connection Error",
        description: "Could not submit message. Please try again or reach us on WhatsApp.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingContact(false)
    }
  }

  const handleOpenBooking = useCallback((roomType: string = "standard") => {
    setSelectedRoomType(roomType)
    setIsBookingModalOpen(true)
  }, [])

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <div
      className="min-h-screen overflow-x-hidden transition-colors duration-500"
      style={{
        ...(activeTheme.cssVars as React.CSSProperties),
        backgroundColor: "var(--theme-bg)",
        color: "var(--theme-ink)",
      }}
    >
      {/* Fixed Header Stack: Optional Seasonal Ribbon + Glass Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-50">
        {showSeasonalBanner && (
          <div
            className="text-xs px-3 py-2 border-b border-white/15"
            style={{
              background: "var(--theme-banner-bg)",
              color: "var(--theme-banner-text)",
            }}
          >
            <div className="osieka-container flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--theme-banner-accent)" }} />
                <p className="truncate font-medium text-[11px] sm:text-xs">
                  <strong style={{ color: "var(--theme-banner-accent)" }}>{activeTheme.bannerTitle}</strong>
                  <span className="hidden md:inline text-white/85"> — {activeTheme.bannerSubtitle}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenBooking("vip")}
                  className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full transition hover:opacity-90"
                  style={{
                    backgroundColor: "var(--theme-banner-accent)",
                    color: "#1B120C",
                  }}
                >
                  {activeTheme.bannerCta}
                </button>
                <button
                  type="button"
                  onClick={() => setBannerDismissed(true)}
                  aria-label="Dismiss seasonal banner"
                  className="p-1 rounded-full hover:bg-white/15 text-white/75 hover:text-white transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <nav
          className={`w-full backdrop-blur-md border-b transition-all duration-300 ${
            isScrolled ? "shadow-md py-2" : "shadow-sm py-2.5 sm:py-3"
          }`}
          style={{
            backgroundColor: "color-mix(in srgb, var(--theme-bg) 94%, transparent)",
            borderColor: "var(--theme-border)",
          }}
        >
          <div className="osieka-container">
            <div className="flex items-center justify-between gap-4">
              {/* Authentic Osieka Resort Logo Lockup */}
              <Link href="#home" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
                <div
                  className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 border"
                  style={{
                    backgroundColor: "var(--theme-bg)",
                    borderColor: "var(--theme-accent)",
                  }}
                >
                  <Image
                    src="/osieka-logo.jpg"
                    alt="Osieka Resort Logo"
                    width={52}
                    height={52}
                    className="w-full h-full object-contain"
                    priority
                  />
                </div>
                <div className="flex flex-col whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-osieka-serif text-lg sm:text-xl font-bold tracking-wider leading-none"
                      style={{ color: "var(--theme-ink-deep)" }}
                    >
                      OSIEKA
                    </span>
                    {activeTheme.id !== "default" && (
                      <span
                        className="hidden sm:inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: "var(--theme-accent)" }}
                      >
                        {activeTheme.shortName}
                      </span>
                    )}
                  </div>
                  <span
                    className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] mt-1"
                    style={{ color: "var(--theme-secondary)" }}
                  >
                    RESORT • OGORI
                  </span>
                </div>
              </Link>

              {/* Navigation Links */}
              <div
                className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs xl:text-sm font-semibold whitespace-nowrap"
                style={{ color: "var(--theme-ink)" }}
              >
                {[
                  { label: "Sanctuary", href: "#about" },
                  { label: "Rooms & Suites", href: "#rooms" },
                  { label: "Restaurant", href: "#restaurant" },
                  { label: "Bar & Lounge", href: "#drinks" },
                  { label: "Gallery", href: "#gallery" },
                  { label: "Contact", href: "#contact" },
                ].map((navItem) => (
                  <Link
                    key={navItem.href}
                    href={navItem.href}
                    className="hover:opacity-75 transition-opacity relative py-1"
                  >
                    {navItem.label}
                  </Link>
                ))}
              </div>

              {/* Right CTA & Concierge Line */}
              <div className="hidden sm:flex items-center gap-2.5 shrink-0">
                <a
                  href="tel:08074538555"
                  className="hidden xl:inline-flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-full transition whitespace-nowrap border"
                  style={{
                    color: "var(--theme-ink)",
                    backgroundColor: "var(--theme-surface)",
                    borderColor: "var(--theme-border)",
                  }}
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--theme-accent)" }} />
                  <span>0807 453 8555</span>
                </a>
                <Button
                  className="text-white font-bold px-5 h-10 rounded-full shadow-md transition-all hover:-translate-y-0.5 hover:opacity-95 whitespace-nowrap text-xs sm:text-sm active:scale-95"
                  style={{ backgroundColor: "var(--theme-accent)" }}
                  onClick={() => handleOpenBooking("standard")}
                >
                  Reserve Your Stay
                </Button>
              </div>

              {/* Mobile Actions */}
              <div className="flex items-center gap-1.5 lg:hidden">
                <a
                  href="tel:08074538555"
                  className="sm:hidden p-2 rounded-xl border"
                  style={{
                    color: "var(--theme-ink)",
                    backgroundColor: "var(--theme-surface)",
                    borderColor: "var(--theme-border)",
                  }}
                  aria-label="Call Reservations"
                >
                  <Phone className="w-4 h-4" style={{ color: "var(--theme-accent)" }} />
                </a>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-xl transition-colors"
                  style={{ color: "var(--theme-ink)" }}
                  aria-label="Toggle Menu"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>

            {/* Mobile Drawer */}
            {mobileMenuOpen && (
              <div
                className="lg:hidden pt-3 pb-4 border-t mt-2.5 space-y-1.5 rounded-2xl p-3 shadow-xl"
                style={{
                  backgroundColor: "var(--theme-surface)",
                  borderColor: "var(--theme-border)",
                }}
              >
                {[
                  { label: "Home", id: "home" },
                  { label: "The Sanctuary", id: "about" },
                  { label: "Rooms & Suites", id: "rooms" },
                  { label: "Restaurant & Cuisine", id: "restaurant" },
                  { label: "Bar & Bonfire Lounge", id: "drinks" },
                  { label: "Visual Gallery", id: "gallery" },
                  { label: "Contact & Concierge", id: "contact" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="block w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-80 transition-all"
                    style={{ color: "var(--theme-ink)" }}
                  >
                    {item.label}
                  </button>
                ))}
                <div className="pt-2 flex flex-col gap-2">
                  <Button
                    className="w-full text-white font-bold rounded-xl h-11 text-sm shadow-md"
                    style={{ backgroundColor: "var(--theme-accent)" }}
                    onClick={() => {
                      setMobileMenuOpen(false)
                      handleOpenBooking("standard")
                    }}
                  >
                    Reserve Your Stay
                  </Button>
                  <a
                    href="tel:08074538555"
                    className="w-full inline-flex items-center justify-center gap-2 text-xs font-bold py-3 rounded-xl border"
                    style={{
                      color: "var(--theme-ink)",
                      backgroundColor: "var(--theme-bg)",
                      borderColor: "var(--theme-border)",
                    }}
                  >
                    <Phone className="w-3.5 h-3.5" style={{ color: "var(--theme-accent)" }} />
                    <span>Call Concierge: 0807 453 8555</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Full-Bleed Hero Slider */}
      <HeroSlider
        onBookNow={() => handleOpenBooking("standard")}
        onSeeMenu={() => scrollToSection("restaurant")}
        activeTheme={activeTheme}
        enableAmbientEffects={themeConfig.enableAmbientEffects}
        hasTopBanner={showSeasonalBanner}
      />

      {/* Floating Quick-Reservation Bar */}
      <div className="relative z-30 -mt-12 sm:-mt-16 osieka-container">
        <div
          className="rounded-3xl shadow-2xl border p-5 sm:p-7 lg:p-8"
          style={{
            backgroundColor: "var(--theme-surface)",
            borderColor: "var(--theme-border)",
          }}
        >
          <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 items-end">
            <div className="lg:col-span-4 space-y-1.5">
              <div
                className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full"
                style={{
                  color: "var(--theme-secondary)",
                  backgroundColor: "var(--theme-bg)",
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Direct Resort Booking
              </div>
              <h2
                className="font-osieka-serif text-xl sm:text-2xl lg:text-[26px] font-bold leading-tight"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                Plan Your Escape to Osieka
              </h2>
              <p className="text-xs leading-relaxed" style={{ color: "var(--theme-muted)" }}>
                Rooms are honoured upon payment confirmation with instant WhatsApp &amp; phone concierge follow-up.
              </p>
            </div>

            {/* Interactive Date & Suite Selector */}
            <div
              className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3.5 sm:p-4 rounded-2xl border"
              style={{
                backgroundColor: "var(--theme-bg)",
                borderColor: "var(--theme-border)",
              }}
            >
              <div>
                <label
                  className="block text-[10px] font-bold uppercase tracking-wider mb-1"
                  style={{ color: "var(--theme-muted)" }}
                >
                  Check-In Date
                </label>
                <input
                  type="date"
                  min={todayIso}
                  value={quickCheckIn}
                  onChange={(e) => handleQuickCheckInChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border text-xs font-semibold focus:outline-none"
                  style={{
                    backgroundColor: "var(--theme-surface)",
                    borderColor: "var(--theme-border)",
                    color: "var(--theme-ink-deep)",
                  }}
                />
              </div>

              <div>
                <label
                  className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider mb-1"
                  style={{ color: "var(--theme-muted)" }}
                >
                  <span>Check-Out</span>
                  {quickNights && (
                    <span style={{ color: "var(--theme-accent)" }}>
                      {quickNights} {quickNights === 1 ? "Night" : "Nights"}
                    </span>
                  )}
                </label>
                <input
                  type="date"
                  min={quickCheckIn ? getNextDayIso(quickCheckIn, 1) : getNextDayIso(todayIso, 1)}
                  value={quickCheckOut}
                  onChange={(e) => handleQuickCheckOutChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border text-xs font-semibold focus:outline-none"
                  style={{
                    backgroundColor: "var(--theme-surface)",
                    borderColor: "var(--theme-border)",
                    color: "var(--theme-ink-deep)",
                  }}
                />
              </div>

              <div>
                <label
                  className="block text-[10px] font-bold uppercase tracking-wider mb-1"
                  style={{ color: "var(--theme-muted)" }}
                >
                  Preferred Suite
                </label>
                <select
                  value={selectedRoomType}
                  onChange={(e) => setSelectedRoomType(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border text-xs font-semibold focus:outline-none"
                  style={{
                    backgroundColor: "var(--theme-surface)",
                    borderColor: "var(--theme-border)",
                    color: "var(--theme-ink-deep)",
                  }}
                >
                  <option value="standard">Standard Room (₦10,000)</option>
                  <option value="vip">Executive VIP Suite (₦15,000)</option>
                </select>
              </div>

              <div className="flex items-end">
                <Button
                  onClick={() => setIsBookingModalOpen(true)}
                  className="w-full h-11 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md gap-1.5 active:scale-95 hover:opacity-95"
                  style={{ backgroundColor: "var(--theme-accent)" }}
                >
                  <CalendarDays className="w-4 h-4" />
                  Book Now
                </Button>
              </div>
            </div>
          </div>

          {/* Hospitality Credentials Strip */}
          <div
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-5 border-t text-xs"
            style={{ borderColor: "var(--theme-border)" }}
          >
            {[
              { icon: Sun, title: "100% Off-Grid Solar", sub: "Silent 24/7 Clean Microgrid" },
              { icon: Wind, title: "Solar Inverter AC", sub: "In Every Lodge & VIP Suite" },
              { icon: Star, title: "5.0★ Guest Rated", sub: "Verified Google Reviews" },
              { icon: MapPin, title: "Ayeromi, Ogori", sub: "Serene Hills of Kogi State" },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "var(--theme-bg)", color: "var(--theme-accent)" }}
                >
                  <item.icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold truncate" style={{ color: "var(--theme-ink-deep)" }}>
                    {item.title}
                  </div>
                  <div className="text-[11px] truncate" style={{ color: "var(--theme-muted)" }}>
                    {item.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Seasonal & Cultural Experience Spotlight (Christmas, New Year, Valentine, Ovia Osese, Easter) */}
      <SeasonalExperienceCard
        theme={activeTheme}
        onBookSeasonalStay={() => handleOpenBooking("vip")}
      />

      {/* About / Sanctuary Section */}
      <section id="about" className="py-16 sm:py-20 lg:py-24">
        <div className="osieka-container">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] border px-4 py-1.5 rounded-full"
                style={{
                  color: "var(--theme-secondary)",
                  backgroundColor: "var(--theme-surface)",
                  borderColor: "var(--theme-border)",
                }}
              >
                <Compass className="w-3.5 h-3.5" style={{ color: "var(--theme-accent)" }} />
                The Osieka Sanctuary
              </div>
              <h2
                className="font-osieka-serif text-2xl sm:text-4xl lg:text-[42px] font-bold leading-[1.15]"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                A 100% Solar-Powered Off-Grid Paradise in Kogi State
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--theme-ink)" }}>
                Nestled in the peaceful heart of Ayeromi, Ogori, <strong>Osieka Resort</strong> is a completely
                off-grid eco-luxury retreat where lush hills, warm golden sunsets, and genuine Nigerian hospitality come
                together. Whether visiting for a romantic getaway, cultural festival homecoming, executive retreat, or
                restorative weekend, every detail is crafted for calm.
              </p>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--theme-muted)" }}>
                Powered <strong>100% off-grid by our dedicated solar PV and battery inverter microgrid</strong>, our
                air-conditioned lodges, open-air lounge, and kitchen deliver silent, uninterrupted comfort day and
                night.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  {
                    title: "Serene Natural Landscape",
                    desc: "Surrounded by quiet hills & lush greenery in Ogori",
                  },
                  {
                    title: "100% Off-Grid Solar Power",
                    desc: "Clean, silent 24/7 solar electricity powering all room ACs",
                  },
                  {
                    title: "Soulful Fresh Dining",
                    desc: "Made-to-order African & Continental specialties",
                  },
                  {
                    title: "Attentive Concierge Care",
                    desc: "Personal WhatsApp & phone support from booking to checkout",
                  },
                ].map((feature) => (
                  <div
                    key={feature.title}
                    className="flex items-start gap-3 p-3.5 rounded-2xl border shadow-sm"
                    style={{
                      backgroundColor: "var(--theme-surface)",
                      borderColor: "var(--theme-border)",
                    }}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{ backgroundColor: "var(--theme-bg)", color: "var(--theme-secondary)" }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-bold" style={{ color: "var(--theme-ink-deep)" }}>
                        {feature.title}
                      </div>
                      <div className="text-[11px] mt-0.5 leading-snug" style={{ color: "var(--theme-muted)" }}>
                        {feature.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div
                className="relative h-[320px] sm:h-[440px] lg:h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl border-4 sm:border-8"
                style={{ borderColor: "var(--theme-surface)" }}
              >
                <Image src="/8.jpg" alt="Osieka Resort Grounds" fill className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              </div>

              {/* Brand Crest Card */}
              <div
                className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-6 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3.5 border border-white/15 max-w-sm"
                style={{ background: "var(--theme-dark-gradient)" }}
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-white p-1 shrink-0">
                  <Image
                    src="/osieka-logo.jpg"
                    alt="Osieka Crest"
                    width={56}
                    height={56}
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <div className="text-xs leading-snug">
                  <div
                    className="font-extrabold uppercase tracking-wider text-[10px]"
                    style={{ color: "var(--theme-accent-soft)" }}
                  >
                    100% Off-Grid Solar Microgrid
                  </div>
                  <div className="font-osieka-serif text-sm sm:text-base font-bold text-white mt-0.5">
                    24/7 Clean Solar Power &amp; Security
                  </div>
                  <div className="text-white/75 text-[10px] mt-0.5">Ayeromi, Ogori • Kogi State</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rooms & Suites Section */}
      <section
        id="rooms"
        className="py-16 sm:py-20 lg:py-24 border-y"
        style={{
          backgroundColor: "var(--theme-surface)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="osieka-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-4">
            <div>
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] border px-4 py-1.5 rounded-full mb-3"
                style={{
                  color: "var(--theme-accent)",
                  backgroundColor: "var(--theme-bg)",
                  borderColor: "var(--theme-border)",
                }}
              >
                <Sun className="w-3.5 h-3.5" />
                Restful Accommodations
              </div>
              <h2
                className="font-osieka-serif text-2xl sm:text-4xl lg:text-[42px] font-bold"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                Sanctuaries of Rest &amp; Warmth
              </h2>
            </div>
            <p className="text-xs sm:text-sm lg:text-base max-w-md" style={{ color: "var(--theme-muted)" }}>
              Every lodge at Osieka Resort is powered 100% by off-grid solar energy, featuring inverter air
              conditioning, crisp linens, satellite TV, and private en-suite bathrooms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-10 sm:mb-12">
            {/* Standard Room Card */}
            <Card
              className="overflow-hidden rounded-3xl border shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col"
              style={{
                backgroundColor: "var(--theme-bg)",
                borderColor: "var(--theme-border)",
              }}
            >
              <div className="relative h-64 sm:h-72 lg:h-80 w-full overflow-hidden">
                <Image
                  src="/14.jpg"
                  alt="Standard Room"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <div className="absolute top-3.5 left-3.5">
                  <Badge
                    className="text-white font-bold px-3 py-1 text-[11px] uppercase tracking-wider border-0"
                    style={{ backgroundColor: "var(--theme-secondary)" }}
                  >
                    Solo &amp; Business Retreat
                  </Badge>
                </div>
                <div className="absolute bottom-3.5 right-3.5">
                  <div className="bg-black/80 backdrop-blur-md text-white border border-white/20 px-4 py-1.5 rounded-full">
                    <span className="font-osieka-serif text-lg sm:text-xl font-bold" style={{ color: "var(--theme-accent-soft)" }}>
                      ₦10,000
                    </span>
                    <span className="text-[11px] text-white/80"> / night</span>
                  </div>
                </div>
              </div>

              <CardContent className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                <div>
                  <h3
                    className="font-osieka-serif text-xl sm:text-2xl font-bold mb-2"
                    style={{ color: "var(--theme-ink-deep)" }}
                  >
                    Standard Room
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed mb-4" style={{ color: "var(--theme-ink)" }}>
                    Ideal for solo travelers and business guests. Features a plush double bed, 100% solar-powered
                    inverter air conditioning, flat-screen satellite TV, and a serene private bathroom.
                  </p>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {["100% Off-Grid Solar", "Solar Inverter AC", "Room Service", "En-Suite Bath"].map((pill) => (
                      <span
                        key={pill}
                        className="border px-2.5 py-1 rounded-full font-semibold"
                        style={{
                          backgroundColor: "var(--theme-surface)",
                          color: "var(--theme-ink)",
                          borderColor: "var(--theme-border)",
                        }}
                      >
                        ✓ {pill}
                      </span>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => handleOpenBooking("standard")}
                  className="w-full text-white font-bold h-12 rounded-full gap-2 shadow-md active:scale-98 text-xs sm:text-sm hover:opacity-95"
                  style={{ backgroundColor: "var(--theme-ink-deep)" }}
                >
                  Reserve Standard Room <ArrowRight className="w-4 h-4" style={{ color: "var(--theme-accent-soft)" }} />
                </Button>
              </CardContent>
            </Card>

            {/* VIP Suite Card */}
            <Card
              className="overflow-hidden rounded-3xl border-2 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col relative"
              style={{
                backgroundColor: "var(--theme-bg)",
                borderColor: "var(--theme-accent)",
              }}
            >
              <div className="relative h-64 sm:h-72 lg:h-80 w-full overflow-hidden">
                <Image
                  src="/13.jpg"
                  alt="VIP Suite"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <div className="absolute top-3.5 left-3.5">
                  <Badge
                    className="text-white font-extrabold px-3 py-1 text-[11px] uppercase tracking-wider shadow border-0"
                    style={{ backgroundColor: "var(--theme-accent)" }}
                  >
                    ★ Signature VIP Suite
                  </Badge>
                </div>
                <div className="absolute bottom-3.5 right-3.5">
                  <div className="bg-black/80 backdrop-blur-md text-white border border-white/25 px-4 py-1.5 rounded-full">
                    <span className="font-osieka-serif text-lg sm:text-xl font-bold" style={{ color: "var(--theme-accent-soft)" }}>
                      ₦15,000
                    </span>
                    <span className="text-[11px] text-white/80"> / night</span>
                  </div>
                </div>
              </div>

              <CardContent className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                <div>
                  <h3
                    className="font-osieka-serif text-xl sm:text-2xl font-bold mb-2"
                    style={{ color: "var(--theme-ink-deep)" }}
                  >
                    Executive VIP Suite
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed mb-4" style={{ color: "var(--theme-ink)" }}>
                    Our most spacious suite tailored for couples, VIP guests, and weekend retreats. Includes executive
                    king bedding, priority dining &amp; bar room service, 100% solar inverter AC, and tranquil views.
                  </p>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {[
                      "Spacious Executive Layout",
                      "24/7 Solar AC & TV",
                      "Priority VIP Concierge",
                      "Luxury En-Suite",
                    ].map((pill) => (
                      <span
                        key={pill}
                        className="border px-2.5 py-1 rounded-full font-semibold"
                        style={{
                          backgroundColor: "var(--theme-surface)",
                          color: "var(--theme-secondary-deep)",
                          borderColor: "var(--theme-border)",
                        }}
                      >
                        ✓ {pill}
                      </span>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => handleOpenBooking("vip")}
                  className="w-full text-white font-bold h-12 rounded-full gap-2 shadow-lg active:scale-98 text-xs sm:text-sm hover:opacity-95"
                  style={{ backgroundColor: "var(--theme-accent)" }}
                >
                  Reserve VIP Suite <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Amenities Banner */}
          <div
            className="text-white rounded-3xl p-6 sm:p-9 shadow-xl border border-white/15"
            style={{ background: "var(--theme-dark-gradient)" }}
          >
            <h3
              className="font-osieka-serif text-lg sm:text-2xl font-bold text-center mb-6 tracking-wide"
              style={{ color: "var(--theme-accent-soft)" }}
            >
              Every Lodge at Osieka Resort Includes
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 text-center">
              {[
                { icon: Lightbulb, title: "100% Solar Power", sub: "24/7 Off-Grid Microgrid" },
                { icon: Wind, title: "Air Conditioning", sub: "Solar Inverter AC" },
                { icon: Tv, title: "Flat-Screen TV", sub: "Satellite Channels" },
                { icon: Coffee, title: "In-Room Dining", sub: "Kitchen Delivery" },
                { icon: Bath, title: "Private Bathroom", sub: "Sanitized En-Suite" },
              ].map((item, idx) => (
                <div
                  key={item.title}
                  className={`flex flex-col items-center gap-2 ${idx === 4 ? "col-span-2 sm:col-span-1" : ""}`}
                >
                  <div
                    className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center"
                    style={{ color: "var(--theme-accent-soft)" }}
                  >
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-white">{item.title}</span>
                  <span className="text-[11px] text-white/70 leading-tight">{item.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Culinary / Restaurant Section */}
      <section id="restaurant" className="py-16 sm:py-20 lg:py-24">
        <div className="osieka-container">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div
              className="lg:col-span-6 relative h-[320px] sm:h-[440px] lg:h-[490px] rounded-3xl overflow-hidden shadow-2xl border-4 sm:border-8"
              style={{ borderColor: "var(--theme-surface)" }}
            >
              <Image src="/22.jpeg" alt="Osieka Resort Restaurant" fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 bg-black/75 backdrop-blur-md p-4 rounded-2xl border border-white/15 text-white">
                <div
                  className="text-[10px] sm:text-xs font-bold uppercase tracking-widest"
                  style={{ color: "var(--theme-accent-soft)" }}
                >
                  Open Daily • 7:00 AM – 10:00 PM
                </div>
                <div className="font-osieka-serif text-base sm:text-lg font-bold mt-0.5">
                  Prepared Fresh to Order from Local Harvests
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] border px-4 py-1.5 rounded-full"
                style={{
                  color: "var(--theme-accent)",
                  backgroundColor: "var(--theme-surface)",
                  borderColor: "var(--theme-border)",
                }}
              >
                <Utensils className="w-3.5 h-3.5" /> African &amp; Continental Kitchen
              </div>
              <h2
                className="font-osieka-serif text-2xl sm:text-4xl lg:text-[42px] font-bold leading-tight"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                Fresh, Local &amp; Soulful — Flavors of Osieka
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--theme-ink)" }}>
                Our culinary team celebrates authentic Nigerian heritage alongside classic continental favorites—each
                dish prepared fresh upon order with aromatic native spices.
              </p>

              <div className="space-y-3">
                <h4
                  className="text-xs font-extrabold uppercase tracking-[0.2em]"
                  style={{ color: "var(--theme-secondary)" }}
                >
                  Chef&apos;s Signature Specialties
                </h4>
                <div className="grid gap-3">
                  {[
                    {
                      name: "Osieka Charcoal-Grilled Fish Platter",
                      desc: "Whole marinated croaker or catfish with golden plantains & peppered sauce",
                      tag: "Guest Favorite",
                    },
                    {
                      name: "Fragrant Coconut Rice & Spicy Goat Meat",
                      desc: "Rich coconut-infused rice paired with tender flame-seared goat meat",
                      tag: "Chef's Special",
                    },
                    {
                      name: "Native Assorted & Catfish Pepper Soup",
                      desc: "Simmered with traditional scent leaf, uda, and fresh local herbs",
                      tag: "Prepared Fresh",
                    },
                  ].map((dish) => (
                    <div
                      key={dish.name}
                      className="p-4 rounded-2xl border shadow-sm flex items-center justify-between gap-3 transition hover:shadow-md"
                      style={{
                        backgroundColor: "var(--theme-surface)",
                        borderColor: "var(--theme-border)",
                      }}
                    >
                      <div>
                        <h5
                          className="font-osieka-serif text-base sm:text-lg font-bold"
                          style={{ color: "var(--theme-ink-deep)" }}
                        >
                          {dish.name}
                        </h5>
                        <p className="text-xs mt-0.5" style={{ color: "var(--theme-muted)" }}>
                          {dish.desc}
                        </p>
                      </div>
                      <Badge
                        className="shrink-0 font-bold text-[10px] sm:text-xs border"
                        style={{
                          backgroundColor: "var(--theme-bg)",
                          color: "var(--theme-secondary-deep)",
                          borderColor: "var(--theme-border)",
                        }}
                      >
                        {dish.tag}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-1">
                <Button
                  className="w-full sm:w-auto text-white font-bold px-8 h-12 rounded-full shadow-md active:scale-95 text-xs sm:text-sm hover:opacity-95"
                  style={{ backgroundColor: "var(--theme-accent)" }}
                  onClick={() => handleOpenBooking("standard")}
                >
                  Reserve a Stay &amp; Dining Table
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bar, Lounge & Weekend Bonfire Section */}
      <section
        id="drinks"
        className="py-16 sm:py-20 lg:py-24 border-t"
        style={{
          backgroundColor: "var(--theme-surface)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="osieka-container">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] border px-4 py-1.5 rounded-full"
                style={{
                  color: "var(--theme-secondary)",
                  backgroundColor: "var(--theme-bg)",
                  borderColor: "var(--theme-border)",
                }}
              >
                <Wine className="w-3.5 h-3.5" style={{ color: "var(--theme-accent)" }} /> Outdoor Bar &amp; Bonfire Lounge
              </div>
              <h2
                className="font-osieka-serif text-2xl sm:text-4xl lg:text-[42px] font-bold leading-tight"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                Sip &amp; Unwind Under the Evening Sky
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--theme-ink)" }}>
                As the sun dips behind the hills of Ogori, our open-air bar and lounge come alive. Enjoy ice-cold beers,
                fine wines, freshly pressed fruit smoothies, or signature cocktails around our weekend bonfire.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  "Ice-cold local & international beers",
                  "Freshly blended tropical smoothies",
                  "Signature cocktails, wines & spirits",
                  "Weekend nighttime bonfire gatherings",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 p-3.5 rounded-2xl border"
                    style={{
                      backgroundColor: "var(--theme-bg)",
                      borderColor: "var(--theme-border)",
                    }}
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: "var(--theme-accent)" }}
                    />
                    <span className="text-xs sm:text-sm font-bold" style={{ color: "var(--theme-ink-deep)" }}>
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="lg:col-span-6 relative h-[300px] sm:h-[420px] lg:h-[470px] rounded-3xl overflow-hidden shadow-2xl border-4 sm:border-8"
              style={{ borderColor: "var(--theme-bg)" }}
            >
              <Image src="/drinks.jpg" alt="Osieka Resort Bar & Lounge" fill className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Dispatch Section */}
      <NewsletterSection />

      {/* Visual Gallery Section with Interactive Lightbox */}
      <section id="gallery" className="py-16 sm:py-20 lg:py-24">
        <div className="osieka-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-4">
            <div>
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] border px-4 py-1.5 rounded-full mb-3"
                style={{
                  color: "var(--theme-secondary)",
                  backgroundColor: "var(--theme-surface)",
                  borderColor: "var(--theme-border)",
                }}
              >
                Visual Journey
              </div>
              <h2
                className="font-osieka-serif text-2xl sm:text-4xl lg:text-[42px] font-bold"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                Glimpses of Osieka Resort
              </h2>
            </div>
            <p className="text-xs sm:text-sm lg:text-base max-w-md" style={{ color: "var(--theme-muted)" }}>
              Click any photo to explore our 100% solar-powered lodges, serene grounds, and culinary moments in Ogori.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {GALLERY_ITEMS.map((img, idx) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative h-64 sm:h-72 overflow-hidden rounded-3xl shadow-lg border-4 text-left focus:outline-none focus:ring-2"
                style={{ borderColor: "var(--theme-surface)" }}
              >
                <Image
                  src={img.src}
                  alt={img.label}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-4 h-4" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex flex-col justify-end p-5">
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: "var(--theme-accent-soft)" }}
                  >
                    {img.tag}
                  </span>
                  <span className="font-osieka-serif text-lg sm:text-xl font-bold text-white mt-0.5">
                    {img.label}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Guest Testimonials Section */}
      <section
        className="py-16 sm:py-20 border-t"
        style={{
          backgroundColor: "var(--theme-surface)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="osieka-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] border px-4 py-1.5 rounded-full mb-3"
                style={{
                  color: "var(--theme-accent)",
                  backgroundColor: "var(--theme-bg)",
                  borderColor: "var(--theme-border)",
                }}
              >
                Guest Impressions
              </div>
              <h2
                className="font-osieka-serif text-2xl sm:text-4xl lg:text-[42px] font-bold"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                Words From Our Guests
              </h2>
            </div>
            <p className="text-xs sm:text-sm lg:text-base max-w-md" style={{ color: "var(--theme-muted)" }}>
              Verified experiences shared by guests who stayed and dined at Osieka Resort.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                quote:
                  "Always a place to revisit—the rooms are spacious, the environment is serene, the kitchen serves both Continental and African delicacies, and the entire resort is 100% solar powered running all the A/Cs seamlessly. You will always want to come back again.",
                author: "Adamadamosi Alao",
                badge: "Verified Google Review",
              },
              {
                quote:
                  "Peaceful atmosphere, cool breeze, and reliable 24/7 solar-powered comfort in Ogori. Great spot to relax and unwind with friends and family.",
                author: "Andrawus Ezekiel (Eazy1)",
                badge: "Local Guide • Google Review",
              },
            ].map((review) => (
              <Card
                key={review.author}
                className="p-6 sm:p-8 rounded-3xl border shadow-md flex flex-col justify-between"
                style={{
                  backgroundColor: "var(--theme-bg)",
                  borderColor: "var(--theme-border)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Quote className="w-7 h-7 sm:w-8 sm:h-8" style={{ color: "var(--theme-accent)" }} />
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4"
                          style={{ fill: "var(--theme-accent)", color: "var(--theme-accent)" }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mb-5 italic leading-relaxed text-sm sm:text-base" style={{ color: "var(--theme-ink)" }}>
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div
                  className="border-t pt-3.5 flex items-center justify-between gap-2"
                  style={{ borderColor: "var(--theme-border)" }}
                >
                  <p className="font-osieka-serif font-bold text-base" style={{ color: "var(--theme-ink-deep)" }}>
                    {review.author}
                  </p>
                  <span className="text-[11px] font-bold" style={{ color: "var(--theme-secondary)" }}>
                    {review.badge}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Concierge Section */}
      <section
        id="contact"
        className="py-16 sm:py-20 lg:py-24 border-t"
        style={{
          backgroundColor: "var(--theme-surface-alt)",
          borderColor: "var(--theme-border)",
        }}
      >
        <div className="osieka-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] border px-4 py-1.5 rounded-full mb-3"
                style={{
                  color: "var(--theme-secondary)",
                  backgroundColor: "var(--theme-surface)",
                  borderColor: "var(--theme-border)",
                }}
              >
                Concierge &amp; Directions
              </div>
              <h2
                className="font-osieka-serif text-2xl sm:text-4xl lg:text-[42px] font-bold"
                style={{ color: "var(--theme-ink-deep)" }}
              >
                Visit Osieka Resort
              </h2>
            </div>
            <p className="text-xs sm:text-sm lg:text-base max-w-md" style={{ color: "var(--theme-ink)" }}>
              Located in a peaceful enclave of Ayeromi, Ogori with smooth road access. Open 7 days a week.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <div
              className="space-y-6 p-6 sm:p-8 rounded-3xl shadow-lg border flex flex-col justify-between"
              style={{
                backgroundColor: "var(--theme-surface)",
                borderColor: "var(--theme-border)",
              }}
            >
              <div className="space-y-5">
                {[
                  {
                    icon: MapPin,
                    title: "Resort Address",
                    body: "Ayeromi, Ogori 263103, Kogi State, Nigeria",
                    link: { href: "https://maps.app.goo.gl/uQTAcPXbbTwtY9929", label: "Open in Google Maps →" },
                  },
                  {
                    icon: Phone,
                    title: "Direct Concierge & WhatsApp",
                    body: "0807 453 8555",
                  },
                  {
                    icon: Mail,
                    title: "Electronic Mail",
                    body: "osiekaresort@gmail.com",
                  },
                  {
                    icon: Clock,
                    title: "Resort Hours",
                    body: "Restaurant: 7:00 AM – 10:00 PM • Bar & Lounge: 12:00 PM – 12:00 AM • Check-In: 2:00 PM / Check-Out: 12:00 PM",
                  },
                ].map((info) => (
                  <div key={info.title} className="flex items-start gap-4">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: "var(--theme-bg)", color: "var(--theme-accent)" }}
                    >
                      <info.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-osieka-serif text-base sm:text-lg font-bold" style={{ color: "var(--theme-ink-deep)" }}>
                        {info.title}
                      </h3>
                      <p className="text-xs sm:text-sm mt-0.5 leading-relaxed" style={{ color: "var(--theme-muted)" }}>
                        {info.body}
                      </p>
                      {info.link && (
                        <Link
                          href={info.link.href}
                          target="_blank"
                          className="text-xs font-bold inline-block mt-1 hover:underline"
                          style={{ color: "var(--theme-accent)" }}
                        >
                          {info.link.label}
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <Button
                  className="w-full sm:w-auto text-white font-bold rounded-full px-6 h-11 text-xs sm:text-sm active:scale-95 hover:opacity-95"
                  style={{ backgroundColor: "var(--theme-accent)" }}
                  onClick={() => handleOpenBooking("standard")}
                >
                  Reserve a Room Now
                </Button>
                <Button
                  variant="outline"
                  className="w-full sm:w-auto rounded-full px-6 h-11 text-xs sm:text-sm active:scale-95"
                  style={{
                    borderColor: "var(--theme-border)",
                    color: "var(--theme-ink)",
                    backgroundColor: "transparent",
                  }}
                  onClick={() => window.open("https://maps.app.goo.gl/uQTAcPXbbTwtY9929", "_blank")}
                >
                  Get Directions
                </Button>
              </div>
            </div>

            <div
              className="rounded-3xl p-6 sm:p-8 shadow-lg border"
              style={{
                backgroundColor: "var(--theme-surface)",
                borderColor: "var(--theme-border)",
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="font-osieka-serif text-xl sm:text-2xl font-bold" style={{ color: "var(--theme-ink-deep)" }}>
                  Send a Message to Concierge
                </h3>
                <Badge
                  className="text-[10px] border"
                  style={{
                    backgroundColor: "var(--theme-bg)",
                    color: "var(--theme-secondary)",
                    borderColor: "var(--theme-border)",
                  }}
                >
                  Live Message Board
                </Badge>
              </div>
              <p className="text-xs mb-5 leading-relaxed" style={{ color: "var(--theme-muted)" }}>
                Submit a direct message or inquiry below. Your message is delivered straight to our Concierge Message
                Board for prompt follow-up.
              </p>

              {contactSuccessId ? (
                <div
                  className="p-6 rounded-2xl border space-y-4 text-center"
                  style={{
                    backgroundColor: "var(--theme-bg)",
                    borderColor: "var(--theme-border)",
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center mx-auto"
                    style={{ backgroundColor: "var(--theme-surface)", color: "var(--theme-secondary)" }}
                  >
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--theme-secondary)" }}>
                      Reference #{contactSuccessId}
                    </div>
                    <h4 className="font-osieka-serif text-lg sm:text-xl font-bold" style={{ color: "var(--theme-ink-deep)" }}>
                      Message Received on Our Concierge Board
                    </h4>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--theme-muted)" }}>
                      Thank you for reaching out to Osieka Resort. Our hospitality desk has logged your inquiry and will
                      respond promptly.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setContactSuccessId(null)}
                      className="rounded-full text-xs"
                      style={{ borderColor: "var(--theme-border)", color: "var(--theme-ink)" }}
                    >
                      Send Another Message
                    </Button>
                    <Button
                      type="button"
                      onClick={() => handleOpenBooking("standard")}
                      className="text-white rounded-full text-xs font-bold"
                      style={{ backgroundColor: "var(--theme-accent)" }}
                    >
                      Open Room Reservation Desk
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "var(--theme-ink)" }}>
                        First Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactFirstName}
                        onChange={(e) => setContactFirstName(e.target.value)}
                        placeholder="First name"
                        className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none"
                        style={{
                          backgroundColor: "var(--theme-bg)",
                          borderColor: "var(--theme-border)",
                          color: "var(--theme-ink-deep)",
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "var(--theme-ink)" }}>
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={contactLastName}
                        onChange={(e) => setContactLastName(e.target.value)}
                        placeholder="Last name"
                        className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none"
                        style={{
                          backgroundColor: "var(--theme-bg)",
                          borderColor: "var(--theme-border)",
                          color: "var(--theme-ink-deep)",
                        }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "var(--theme-ink)" }}>
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="0803 000 0000"
                        className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none"
                        style={{
                          backgroundColor: "var(--theme-bg)",
                          borderColor: "var(--theme-border)",
                          color: "var(--theme-ink-deep)",
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "var(--theme-ink)" }}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none"
                        style={{
                          backgroundColor: "var(--theme-bg)",
                          borderColor: "var(--theme-border)",
                          color: "var(--theme-ink-deep)",
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1" style={{ color: "var(--theme-ink)" }}>
                      Inquiry Topic
                    </label>
                    <select
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none"
                      style={{
                        backgroundColor: "var(--theme-bg)",
                        borderColor: "var(--theme-border)",
                        color: "var(--theme-ink-deep)",
                      }}
                    >
                      <option value="Room & Suite Inquiry">Room &amp; Suite Inquiry</option>
                      <option value="Event, Retreat & Banqueting">Event, Retreat &amp; Banqueting</option>
                      <option value="Ovia Festival / Holiday Group Booking">Ovia Festival / Holiday Group Booking</option>
                      <option value="Restaurant & Weekend Bonfire">Restaurant &amp; Weekend Bonfire</option>
                      <option value="General Concierge Question">General Concierge Question</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1" style={{ color: "var(--theme-ink)" }}>
                      Your Message *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Tell us about your preferred dates, suite requirements, or questions..."
                      className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none"
                      style={{
                        backgroundColor: "var(--theme-bg)",
                        borderColor: "var(--theme-border)",
                        color: "var(--theme-ink-deep)",
                      }}
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isSubmittingContact}
                    className="w-full text-white font-bold h-12 rounded-full shadow-md active:scale-98 text-xs sm:text-sm hover:opacity-95"
                    style={{ backgroundColor: "var(--theme-ink-deep)" }}
                  >
                    {isSubmittingContact ? "Sending to Message Board..." : "Submit Message to Concierge"}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Brand Footer */}
      <footer
        className="text-white py-12 sm:py-14 border-t border-white/15"
        style={{ background: "var(--theme-dark-gradient)" }}
      >
        <div className="osieka-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 pb-10 border-b border-white/12">
            <div className="sm:col-span-2 md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-white p-1 shrink-0 border-2"
                  style={{ borderColor: "var(--theme-accent)" }}
                >
                  <Image
                    src="/osieka-logo.jpg"
                    alt="Osieka Resort Logo"
                    width={56}
                    height={56}
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <div>
                  <div className="font-osieka-serif text-xl sm:text-2xl font-bold tracking-wider text-white">
                    OSIEKA RESORT
                  </div>
                  <div
                    className="text-[10px] font-bold uppercase tracking-[0.22em]"
                    style={{ color: "var(--theme-accent-soft)" }}
                  >
                    100% Solar Eco-Resort • Ogori
                  </div>
                </div>
              </div>
              <p className="text-white/75 text-xs sm:text-sm leading-relaxed max-w-md">
                An organic, 100% off-grid solar-powered sanctuary of restful lodges, soulful African &amp; Continental
                cuisine, and warm evening gatherings under the stars.
              </p>
              <div className="inline-flex items-center gap-2 text-[11px] bg-black/25 border border-white/15 px-3.5 py-2 rounded-xl text-white/90">
                <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent-soft)" }} />
                <span>Policy: Reservations are honoured and kept upon payment confirmation.</span>
              </div>
            </div>

            <div className="md:col-span-2">
              <h4
                className="font-bold mb-3 text-xs uppercase tracking-[0.2em]"
                style={{ color: "var(--theme-accent-soft)" }}
              >
                Explore
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-white/75">
                {[
                  { label: "Home", href: "#home" },
                  { label: "The Sanctuary", href: "#about" },
                  { label: "Rooms & Suites", href: "#rooms" },
                  { label: "Culinary", href: "#restaurant" },
                  { label: "Gallery", href: "#gallery" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h4
                className="font-bold mb-3 text-xs uppercase tracking-[0.2em]"
                style={{ color: "var(--theme-accent-soft)" }}
              >
                Experiences
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-white/75">
                <li>100% Solar-Powered Suites</li>
                <li>African &amp; Continental Dining</li>
                <li>Outdoor Bar &amp; Weekend Bonfire</li>
                <li>Ovia Osese &amp; Seasonal Retreats</li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h4
                className="font-bold mb-3 text-xs uppercase tracking-[0.2em]"
                style={{ color: "var(--theme-accent-soft)" }}
              >
                Concierge
              </h4>
              <div className="space-y-1.5 text-xs sm:text-sm text-white/75">
                <p className="font-semibold text-white">0807 453 8555</p>
                <p>osiekaresort@gmail.com</p>
                <p>Ayeromi, Ogori 263103, Kogi State</p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-white/60 text-xs">
            <p>
              &copy; {new Date().getFullYear()} Osieka Resort. All rights reserved. Designed and Licensed by{" "}
              <a
                href="https://splashtechstudios.com.ng"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline font-semibold"
                style={{ color: "var(--theme-accent-soft)" }}
              >
                splashtechstudios.com.ng
              </a>
            </p>
            <div className="flex items-center gap-3">
              {activeTheme.id !== "default" && (
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 text-white/85">
                  Theme: {activeTheme.shortName}
                </span>
              )}
              <Link
                href="/crm"
                aria-label="Staff Portal"
                title="Staff Portal & Admin CRM"
                className="text-white/65 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10 inline-flex items-center gap-1.5 text-xs"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Staff Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Gallery Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery"
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)
            }}
            aria-label="Previous photo"
            className="absolute left-4 sm:left-8 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-4xl w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-[65vh] sm:h-[75vh] rounded-2xl overflow-hidden shadow-2xl border border-white/15">
              <Image
                src={GALLERY_ITEMS[lightboxIndex].src}
                alt={GALLERY_ITEMS[lightboxIndex].label}
                fill
                className="object-contain bg-black/40"
              />
            </div>
            <div className="flex items-center justify-between w-full text-white px-2">
              <div>
                <div
                  className="text-[11px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: "var(--theme-accent-soft)" }}
                >
                  {GALLERY_ITEMS[lightboxIndex].tag}
                </div>
                <div className="font-osieka-serif text-lg sm:text-xl font-bold">
                  {GALLERY_ITEMS[lightboxIndex].label}
                </div>
              </div>
              <span className="text-xs text-white/70 font-mono">
                {lightboxIndex + 1} / {GALLERY_ITEMS.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)
            }}
            aria-label="Next photo"
            className="absolute right-4 sm:right-8 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}

      {/* Floating Festive Jingle / Chime Pill (Seasonal Editions Only) */}
      {activeTheme.id !== "default" && themeConfig.enableAmbientEffects && (
        <button
          type="button"
          onClick={() => {
            if (playSeasonalJingle(activeTheme.id)) {
              setIsJinglePlaying(true)
              setTimeout(() => setIsJinglePlaying(false), 3200)
            }
          }}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold text-white shadow-2xl border border-white/25 backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
          style={{ background: "var(--theme-dark-gradient)" }}
          title={getJingleButtonLabel(activeTheme.id)}
        >
          <Volume2
            className={`w-4 h-4 ${isJinglePlaying ? "animate-pulse" : ""}`}
            style={{ color: "var(--theme-accent-soft)" }}
          />
          <span className="hidden sm:inline">
            {isJinglePlaying ? "Playing..." : getJingleButtonLabel(activeTheme.id)}
          </span>
        </button>
      )}

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        initialRoomType={selectedRoomType}
        initialCheckIn={quickCheckIn}
        initialCheckOut={quickCheckOut}
      />
      <Toaster />
    </div>
  )
}

export default function OsiekaResort() {
  return (
    <QueryClientProvider client={queryClient}>
      <OsiekaResortContent />
    </QueryClientProvider>
  )
}
