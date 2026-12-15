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
import { SeasonalFloatingWidget } from '@/components/SeasonalFloatingWidget';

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

  return (
    <CRMThemeContext.Provider value={{ config, activeTheme, isManualOverride }}>
      <div className="hosos-crm-root" style={combinedStyle}>
        {/* Clean 3px Seasonal Top Accent Line */}
        {activeTheme.id !== 'default' && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: activeTheme.crmVars['--crm-top-strip'],
              zIndex: 1200,
              pointerEvents: 'none',
            }}
          />
        )}
        {children}
        <SeasonalFloatingWidget
          theme={activeTheme}
          enabled={config.enableAmbientEffects}
        />
      </div>
    </CRMThemeContext.Provider>
  );
}
