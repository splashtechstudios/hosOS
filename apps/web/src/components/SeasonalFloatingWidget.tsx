'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X, CalendarDays } from 'lucide-react';
import { SeasonalThemeDefinition, SeasonalThemeId } from '@/lib/seasonalThemes';
import { LottieAnimation } from '@/components/LottieAnimation';
import { christmasCinematicAudio } from '@/lib/christmasCinematicAudio';

interface SeasonalFloatingWidgetProps {
  theme: SeasonalThemeDefinition;
  enabled: boolean;
  onBookStay?: () => void;
}

const WIDGET_ASSETS: Record<
  Exclude<SeasonalThemeId, 'default'>,
  {
    primaryIcon: string;
    trio: string[];
    shortNote: string;
  }
> = {
  christmas: {
    primaryIcon: '/animations/snowman.json',
    trio: ['/animations/evergreen-tree.json', '/animations/snowman.json', '/animations/gift.json'],
    shortNote: 'Wishing you a warm, peaceful & joyful Christmas at Osieka Resort, Ogori.',
  },
  new_year: {
    primaryIcon: '/animations/fireworks.json',
    trio: ['/animations/fireworks.json', '/animations/champagne.json', '/animations/party-popper.json'],
    shortNote: 'Cheers to bright beginnings and serene getaways in the New Year!',
  },
  valentine: {
    primaryIcon: '/animations/heart-sparkle.json',
    trio: ['/animations/rose.json', '/animations/heart-sparkle.json', '/animations/heart-gift.json'],
    shortNote: 'Celebrating love, candlelit dining & tranquil VIP retreats in Ogori.',
  },
  ovia: {
    primaryIcon: '/animations/drum.json',
    trio: ['/animations/drum.json', '/animations/confetti.json', '/animations/sparkles.json'],
    shortNote: 'Celebrating Ogori’s proudest cultural heritage — welcome home for Ovia Osese!',
  },
  easter: {
    primaryIcon: '/animations/bouquet.json',
    trio: ['/animations/blossom.json', '/animations/bouquet.json', '/animations/hatching-chick.json'],
    shortNote: 'Wishing you renewal, joy & peaceful family rest this Easter season.',
  },
};

export function SeasonalFloatingWidget({
  theme,
  enabled,
  onBookStay,
}: SeasonalFloatingWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const userMutedRef = useRef(false);
  const pendingAutoplayAfterGestureRef = useRef(false);

  // Stop Christmas cinematic audio automatically if theme changes away from Christmas or unmounts
  useEffect(() => {
    if (theme.id !== 'christmas' || !enabled) {
      if (christmasCinematicAudio.isPlaying()) {
        christmasCinematicAudio.stop();
      }
      setIsAudioPlaying(false);
      pendingAutoplayAfterGestureRef.current = false;
      return;
    }

    let delayTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerAutoStart = () => {
      if (userMutedRef.current || christmasCinematicAudio.isPlaying()) return;
      if (christmasCinematicAudio.isContextRunning()) {
        const started = christmasCinematicAudio.start();
        if (started) {
          setIsAudioPlaying(true);
          pendingAutoplayAfterGestureRef.current = false;
        }
      } else {
        // Avoid creating an AudioContext before a user gesture (prevents Chrome autoplay warning)
        pendingAutoplayAfterGestureRef.current = true;
      }
    };

    const scheduleAfterLoad = () => {
      delayTimer = setTimeout(triggerAutoStart, 40000);
    };

    const handleUserGesture = () => {
      if (userMutedRef.current) return;
      christmasCinematicAudio.prime();
      if (pendingAutoplayAfterGestureRef.current && !christmasCinematicAudio.isPlaying()) {
        const started = christmasCinematicAudio.start();
        if (started) {
          setIsAudioPlaying(true);
          pendingAutoplayAfterGestureRef.current = false;
        }
      }
    };

    window.addEventListener('pointerdown', handleUserGesture, { passive: true });
    window.addEventListener('keydown', handleUserGesture, { passive: true });
    window.addEventListener('touchstart', handleUserGesture, { passive: true });

    if (document.readyState === 'complete') {
      scheduleAfterLoad();
    } else {
      window.addEventListener('load', scheduleAfterLoad, { once: true });
    }

    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      window.removeEventListener('load', scheduleAfterLoad);
      window.removeEventListener('pointerdown', handleUserGesture);
      window.removeEventListener('keydown', handleUserGesture);
      window.removeEventListener('touchstart', handleUserGesture);
      if (christmasCinematicAudio.isPlaying()) {
        christmasCinematicAudio.stop();
      }
    };
  }, [theme.id, enabled]);

  if (!enabled || theme.id === 'default') return null;

  const assets = WIDGET_ASSETS[theme.id];
  const isChristmas = theme.id === 'christmas';

  const handleToggleChristmasAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nowPlaying = christmasCinematicAudio.toggle();
    userMutedRef.current = !nowPlaying;
    pendingAutoplayAfterGestureRef.current = false;
    setIsAudioPlaying(nowPlaying);
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '16px',
        right: '16px',
        zIndex: 80,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '10px',
        maxWidth: 'calc(100vw - 32px)',
      }}
    >
      {/* Expanded Airy Holiday Card Popover */}
      {isOpen && (
        <div
          style={{
            width: '300px',
            maxWidth: 'calc(100vw - 32px)',
            backgroundColor: theme.cssVars['--theme-surface'],
            border: `1px solid ${theme.cssVars['--theme-border']}`,
            borderRadius: '18px',
            padding: '16px',
            boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
            color: theme.cssVars['--theme-ink'],
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: theme.cssVars['--theme-accent'],
              }}
            >
              {theme.seasonLabel}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close seasonal greeting"
              style={{
                padding: '4px',
                borderRadius: '999px',
                backgroundColor: 'transparent',
                color: theme.cssVars['--theme-muted'],
                display: 'inline-flex',
                cursor: 'pointer',
                border: 'none',
              }}
            >
              <X size={15} />
            </button>
          </div>

          {/* Animated Lottie Trio */}
          <div
            style={{
              backgroundColor: theme.cssVars['--theme-bg'],
              borderRadius: '14px',
              padding: '10px 8px',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              gap: '6px',
              marginBottom: '10px',
            }}
          >
            {assets.trio.map((src, idx) => (
              <LottieAnimation
                key={src}
                src={src}
                autoplay
                style={{
                  width: idx === 1 ? '64px' : '50px',
                  height: idx === 1 ? '64px' : '50px',
                }}
              />
            ))}
          </div>

          <div
            className="font-osieka-serif"
            style={{
              fontSize: '1.1rem',
              fontWeight: 800,
              color: theme.cssVars['--theme-ink-deep'],
              textAlign: 'center',
              lineHeight: 1.25,
            }}
          >
            {theme.clearGreeting}!
          </div>
          <p
            style={{
              fontSize: '0.76rem',
              color: theme.cssVars['--theme-muted'],
              textAlign: 'center',
              lineHeight: 1.45,
              margin: '6px 0 12px 0',
            }}
          >
            {assets.shortNote}
          </p>

          {onBookStay && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onBookStay();
                }}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '999px',
                  backgroundColor: theme.cssVars['--theme-accent'],
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <CalendarDays size={14} />
                <span>{theme.bannerCta}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Compact Floating Bottom-Right Dock */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '5px 10px 5px 6px',
          borderRadius: '999px',
          backgroundColor: theme.cssVars['--theme-surface'],
          border: `1px solid ${theme.cssVars['--theme-border']}`,
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'transparent',
            border: 'none',
            padding: '2px 4px',
            cursor: 'pointer',
            color: theme.cssVars['--theme-ink-deep'],
          }}
          title={`${theme.clearGreeting}! Click to open`}
        >
          <LottieAnimation
            src={assets.primaryIcon}
            autoplay
            style={{ width: '30px', height: '30px' }}
          />
          <span
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              color: theme.cssVars['--theme-accent'],
              whiteSpace: 'nowrap',
            }}
          >
            {theme.clearGreeting}!
          </span>
        </button>

        {/* Cinematic Christmas Sound Toggle — STRICTLY Christmas Only */}
        {isChristmas && (
          <button
            type="button"
            onClick={handleToggleChristmasAudio}
            aria-label={isAudioPlaying ? 'Mute Christmas Ambience' : 'Play Cinematic Christmas Ambience'}
            title={isAudioPlaying ? 'Mute Christmas Ambience' : 'Play Cinematic Christmas Ambience'}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '999px',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backgroundColor: isAudioPlaying ? theme.cssVars['--theme-accent'] : theme.cssVars['--theme-bg'],
              color: isAudioPlaying ? '#FFFFFF' : theme.cssVars['--theme-accent'],
              transition: 'all 0.2s ease',
            }}
          >
            {isAudioPlaying ? <Volume2 size={14} className="animate-pulse" /> : <VolumeX size={14} />}
          </button>
        )}
      </div>
    </div>
  );
}
