"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Mail, User, Sparkles, CheckCircle2, MessageSquare } from "lucide-react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "@/hooks/use-toast"

export function NewsletterSection() {
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [subscribedInfo, setSubscribedInfo] = useState<{ name: string; email: string } | null>(null)

  const subscribeToNewsletter = useMutation({
    mutationFn: async (data: { name: string; email: string }) => {
      const response = await fetch("/api/newsletter-subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error("Failed to subscribe to newsletter")
      }

      return response.json()
    },
    onSuccess: (_data, variables) => {
      setSubscribedInfo({ name: variables.name, email: variables.email })
      toast({
        title: "Welcome to the Osieka Circle!",
        description: "You are now subscribed to seasonal resort offers, festival packages, and event dispatches.",
      })
      setEmail("")
      setName("")
    },
    onError: () => {
      toast({
        title: "Subscription Notice",
        description: "Please try again or reach us directly on WhatsApp.",
        variant: "destructive",
      })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim() || !email.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both your name and email address.",
        variant: "destructive",
      })
      return
    }

    subscribeToNewsletter.mutate({ name: name.trim(), email: email.trim() })
  }

  const openOptionalWhatsApp = () => {
    if (!subscribedInfo) return
    const message = `Newsletter Subscription — Osieka Resort:\nName: ${subscribedInfo.name}\nEmail: ${subscribedInfo.email}\nPlease add me to Osieka Resort's exclusive offers and seasonal event updates.`
    window.open(`https://wa.me/2348074538555?text=${encodeURIComponent(message)}`, "_blank")
  }

  return (
    <section
      className="py-16 sm:py-20 relative overflow-hidden border-y"
      style={{
        background: "var(--theme-newsletter-gradient)",
        borderColor: "var(--theme-border)",
      }}
    >
      <div className="osieka-container relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3 text-left">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-white bg-black/25 border border-white/20 px-4 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--theme-accent-soft)" }} />
              The Osieka Dispatch
            </div>
            <h2 className="font-osieka-serif text-2xl sm:text-4xl font-bold text-white leading-tight">
              Stay Connected With Osieka Resort
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Receive invitations to weekend bonfire nights, Ovia Osese &amp; holiday packages, and privileged suite
              rates in Ogori.
            </p>
          </div>

          <div className="lg:col-span-7">
            {subscribedInfo ? (
              <div className="bg-white/12 backdrop-blur-md p-6 rounded-2xl border border-white/25 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "var(--theme-accent)" }}
                  >
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-osieka-serif text-lg font-bold">
                      Welcome to the Osieka Circle, {subscribedInfo.name}!
                    </div>
                    <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                      {subscribedInfo.email} has been registered for seasonal offers and event updates.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={openOptionalWhatsApp}
                    className="rounded-full text-xs font-bold text-white gap-1.5"
                    style={{ backgroundColor: "var(--theme-accent)" }}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    WhatsApp Updates
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSubscribedInfo(null)}
                    className="rounded-full text-xs bg-transparent border-white/35 text-white hover:bg-white/15"
                  >
                    Add Another
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white/10 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-white/20 shadow-lg"
              >
                <div className="grid sm:grid-cols-12 gap-3 items-center">
                  <div className="relative sm:col-span-4">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 opacity-65" style={{ color: "var(--theme-ink)" }} />
                    <Input
                      type="text"
                      placeholder="Your Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10 h-12 bg-white text-[#23140B] border-white/30 placeholder:text-[#6B4C35]/60 rounded-xl"
                      required
                    />
                  </div>
                  <div className="relative sm:col-span-5">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 opacity-65" style={{ color: "var(--theme-ink)" }} />
                    <Input
                      type="email"
                      placeholder="Your Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-12 bg-white text-[#23140B] border-white/30 placeholder:text-[#6B4C35]/60 rounded-xl"
                      required
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full h-12 text-white font-bold rounded-xl shadow-md whitespace-nowrap active:scale-95"
                      style={{ backgroundColor: "var(--theme-accent)" }}
                      disabled={subscribeToNewsletter.isPending}
                    >
                      {subscribeToNewsletter.isPending ? "Joining..." : "Join List"}
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
