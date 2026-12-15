'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_THEME_CONFIG,
  SEASONAL_THEMES,
  SeasonalThemeDefinition,
  SiteThemeConfigData,
  readCachedThemeConfig,
  resolveActiveTheme,
  writeCachedThemeConfig,
} from '@/lib/seasonalThemes';

interface CRMThemeContextValue {
  config: SiteThemeConfigData;
  activeTheme: SeasonalThemeDefinition;
  isManualOverride: boolean;
}

const CRMThemeContext = createContext<CRMThemeContextValue>({
  config: DEFAULT_THEME_CONFIG,
  activeTheme: SEASONAL_THEMES.default,
  isManualOverride: false,
});

export function useCRMTheme() {
  return useContext(CRMThemeContext);
}

const CRM_AMBIENT_DOTS = [
  { left: '8%', delay: '0s', duration: '14s', size: 5 },
  { left: '24%', delay: '3.5s', duration: '16s', size: 4 },
  { left: '45%', delay: '1.8s', duration: '15s', size: 5 },
  { left: '68%', delay: '4.2s', duration: '17s', size: 4 },
  { left: '87%', delay: '2.1s', duration: '14.5s', size: 5 },
];

export default function CRMThemeProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SiteThemeConfigData>(DEFAULT_THEME_CONFIG);

  useEffect(() => {
    setConfig(readCachedThemeConfig());

    fetch('/api/theme', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.config) {
          setConfig(data.config);
          writeCachedThemeConfig(data.config);
        }
      })
      .catch(() => {});

    const onThemeChange = (e: Event) => {
      const custom = e as CustomEvent<SiteThemeConfigData>;
      if (custom.detail) {
        setConfig(custom.detail);
      } else {
        setConfig(readCachedThemeConfig());
      }
    };

    window.addEventListener('hosos_theme_updated', onThemeChange);
    window.addEventListener('storage', onThemeChange);
    return () => {
      window.removeEventListener('hosos_theme_updated', onThemeChange);
      window.removeEventListener('storage', onThemeChange);
    };
  }, []);

  const { theme: activeTheme, isManualOverride } = useMemo(() => resolveActiveTheme(config), [config]);

  // Apply both website & CRM tokens to document root so portals/modals inherit active theme
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    Object.entries(activeTheme.cssVars).forEach(([k, v]) => root.style.setProperty(k, v));
    Object.entries(activeTheme.crmVars).forEach(([k, v]) => root.style.setProperty(k, v));
  }, [activeTheme]);

  const combinedStyle = useMemo(
    () =>
      ({
        ...activeTheme.cssVars,
        ...activeTheme.crmVars,
      }) as React.CSSProperties,
    [activeTheme]
  );

  const showAmbient = activeTheme.id !== 'default' && config.enableAmbientEffects;

  return (
    <CRMThemeContext.Provider value={{ config, activeTheme, isManualOverride }}>
      <div className="hosos-crm-root" style={{ ...combinedStyle, position: 'relative' }}>
        {/* Persistent Top Seasonal Ribbon Strip across all CRM pages */}
        {activeTheme.id !== 'default' && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: activeTheme.crmVars['--crm-top-strip'],
              zIndex: 1200,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Delicate Non-Intrusive Background Seasonal Ambience for Inner CRM */}
        {showAmbient && (
          <div
            aria-hidden="true"
            style={{
              position: 'fixed',
              inset: 0,
              pointerEvents: 'none',
              overflow: 'hidden',
              zIndex: 1,
              opacity: 0.45,
            }}
          >
            {activeTheme.ambientEffect === 'snow' &&
              CRM_AMBIENT_DOTS.map((d, idx) => (
                <svg
                  key={idx}
                  viewBox="0 0 24 24"
                  className="osieka-snow-dot"
                  style={{
                    left: d.left,
                    width: `${d.size * 2.4}px`,
                    height: `${d.size * 2.4}px`,
                    background: 'transparent',
                    boxShadow: 'none',
                    animationDelay: d.delay,
                    animationDuration: d.duration,
                  }}
                >
                  <g stroke="#166534" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round">
                    <line x1="12" y1="2" x2="12" y2="22" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <line x1="5" y1="5" x2="19" y2="19" />
                    <line x1="19" y1="5" x2="5" y2="19" />
                  </g>
                </svg>
              ))}

            {activeTheme.ambientEffect === 'petals' &&
              CRM_AMBIENT_DOTS.map((d, idx) => (
                <svg
                  key={idx}
                  viewBox="0 0 24 24"
                  className="osieka-snow-dot"
                  style={{
                    left: d.left,
                    width: '14px',
                    height: '14px',
                    background: 'transparent',
                    boxShadow: 'none',
                    animationDelay: d.delay,
                    animationDuration: d.duration,
                  }}
                >
                  <path
                    d="M12 3 C18 6 20 13 14 19 C9 22 4 17 6 10 C7 6 9 4 12 3 Z"
                    fill="rgba(190, 24, 93, 0.32)"
                  />
                </svg>
              ))}

            {(activeTheme.ambientEffect === 'sparkle' ||
              activeTheme.ambientEffect === 'heritage' ||
              activeTheme.ambientEffect === 'spring') &&
              CRM_AMBIENT_DOTS.map((d, idx) => (
                <span
                  key={idx}
                  className="osieka-bubble-dot"
                  style={{
                    left: d.left,
                    width: `${d.size + 3}px`,
                    height: `${d.size + 3}px`,
                    animationDelay: d.delay,
                    animationDuration: d.duration,
                    borderColor: activeTheme.cssVars['--theme-accent'],
                  }}
                />
              ))}
          </div>
        )}

        <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
      </div>
    </CRMThemeContext.Provider>
  );
}
