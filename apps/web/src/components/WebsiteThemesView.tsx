'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Palette,
  Sparkles,
  Calendar,
  CheckCircle2,
  Power,
  RefreshCw,
  ExternalLink,
  Sliders,
  Eye,
  ShieldCheck,
  Wand2,
} from 'lucide-react';
import { StaffUser } from '@hosos/types';
import { useFeedback } from '@/context/FeedbackContext';
import {
  DEFAULT_THEME_CONFIG,
  SEASONAL_THEMES,
  SEASONAL_THEME_LIST,
  SeasonalThemeId,
  SiteThemeConfigData,
  getEasterSunday,
  readCachedThemeConfig,
  resolveActiveTheme,
  writeCachedThemeConfig,
} from '@/lib/seasonalThemes';

interface WebsiteThemesViewProps {
  activeStaff: StaffUser;
}

export default function WebsiteThemesView({ activeStaff }: WebsiteThemesViewProps) {
  const { showToast, showSuccess } = useFeedback();
  const [config, setConfig] = useState<SiteThemeConfigData>(DEFAULT_THEME_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const currentYear = new Date().getFullYear();
  const easterDateStr = useMemo(() => {
    const easter = getEasterSunday(currentYear);
    return easter.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }, [currentYear]);

  const loadThemeConfig = async () => {
    setIsLoading(true);
    try {
      const cached = readCachedThemeConfig();
      setConfig(cached);

      const res = await fetch('/api/theme', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.config) {
        setConfig(data.config);
        writeCachedThemeConfig(data.config);
      }
    } catch (err) {
      console.warn('Could not fetch live theme config:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadThemeConfig();
  }, []);

  const { theme: activeTheme, autoThemeId, isManualOverride } = useMemo(
    () => resolveActiveTheme(config),
    [config]
  );

  const autoTheme = SEASONAL_THEMES[autoThemeId];

  const persistConfig = async (nextConfig: SiteThemeConfigData, toastTitle?: string) => {
    setIsSaving(true);
    setConfig(nextConfig);
    writeCachedThemeConfig(nextConfig);

    try {
      const res = await fetch('/api/theme', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...nextConfig,
          updatedBy: activeStaff?.name || 'Administrator',
        }),
      });
      const data = await res.json();
      if (data.success && data.config) {
        setConfig(data.config);
        writeCachedThemeConfig(data.config);
        showToast({
          type: 'success',
          title: toastTitle || 'Website Theme Updated',
          message: data.message || 'Live website theme settings synchronized.',
        });
      } else {
        showToast({
          type: 'error',
          title: 'Sync Warning',
          message: data.error || 'Saved locally, but could not sync with server.',
        });
      }
    } catch {
      showToast({
        type: 'info',
        title: 'Applied Locally',
        message: 'Theme updated in local cache. Will sync when server connection is available.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectManualTheme = (themeId: SeasonalThemeId) => {
    persistConfig(
      {
        ...config,
        mode: 'MANUAL',
        manualThemeId: themeId,
      },
      `Manual Theme Active: ${SEASONAL_THEMES[themeId].shortName}`
    );
  };

  const handleSwitchToAuto = () => {
    persistConfig(
      {
        ...config,
        mode: 'AUTO',
      },
      'Automatic Seasonal Schedule Enabled'
    );
  };

  const handleTurnOffSeasonalThemes = () => {
    persistConfig(
      {
        ...config,
        mode: 'MANUAL',
        manualThemeId: 'default',
      },
      'Seasonal Themes Turned Off (Classic Resort Theme)'
    );
  };

  const handleToggleBanner = () => {
    persistConfig(
      {
        ...config,
        enableSeasonalBanner: !config.enableSeasonalBanner,
      },
      !config.enableSeasonalBanner ? 'Seasonal Banner Enabled' : 'Seasonal Banner Hidden'
    );
  };

  const handleToggleAmbient = () => {
    persistConfig(
      {
        ...config,
        enableAmbientEffects: !config.enableAmbientEffects,
      },
      !config.enableAmbientEffects ? 'Ambient Effects Enabled' : 'Ambient Effects Disabled'
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px 0' }}>
      {/* Header Banner */}
      <div className="ent-card" style={{ padding: '22px 24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: activeTheme.cssVars['--theme-dark-gradient'],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(0,0,0,0.14)',
                flexShrink: 0,
              }}
            >
              <Palette size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Website Seasonal Themes &amp; Cultural Editions
                </h2>
                <span className={isManualOverride ? 'badge badge-warning' : 'badge badge-success'}>
                  {isManualOverride ? 'Manual Override Active' : 'Auto Schedule Active'}
                </span>
              </div>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                Control automatic holiday &amp; Ogori festival themes (Christmas, New Year, Valentine, Ovia Osese, Easter) or manually override at any time.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={loadThemeConfig}
              className="btn-secondary"
              disabled={isLoading || isSaving}
            >
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={14} />
              <span>Preview Live Website</span>
            </a>
          </div>
        </div>
      </div>

      {/* Live Status + Mode Control Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '16px',
        }}
      >
        {/* Currently Active Theme Live Preview Card */}
        <div
          className="ent-card"
          style={{
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              background: activeTheme.cssVars['--theme-dark-gradient'],
              padding: '20px 22px',
              color: '#FFFFFF',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: activeTheme.cssVars['--theme-accent-soft'],
                }}
              >
                Currently Live on osiekaresort.ng
              </span>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  color: '#FFFFFF',
                }}
              >
                {activeTheme.seasonLabel}
              </span>
            </div>
            <h3 style={{ margin: '8px 0 4px 0', fontSize: '1.35rem', fontWeight: 800, color: '#FFFFFF' }}>
              {activeTheme.name}
            </h3>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.82)', lineHeight: 1.45 }}>
              {activeTheme.description}
            </p>
          </div>

          <div style={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {activeTheme.previewSwatches.map((hex, i) => (
                  <span
                    key={i}
                    title={hex}
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '6px',
                      backgroundColor: hex,
                      border: '1px solid rgba(0,0,0,0.14)',
                      display: 'inline-block',
                    }}
                  />
                ))}
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '6px' }}>
                  Active Palette
                </span>
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Today&apos;s scheduled default: <strong>{autoTheme.shortName}</strong>
              </div>
            </div>

            {config.updatedAt && (
              <div
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>Last updated by {config.updatedBy || 'Admin'}</span>
                <span>{new Date(config.updatedAt).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>

        {/* Override Mode & Display Options */}
        <div className="ent-card" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={16} color="var(--brand-primary)" />
            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Theme Control Mode &amp; Override
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              type="button"
              onClick={handleSwitchToAuto}
              disabled={isSaving}
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                border: !isManualOverride ? '2px solid var(--brand-primary)' : '1px solid var(--border-color)',
                backgroundColor: !isManualOverride ? 'var(--brand-bg)' : 'var(--bg-primary)',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Auto Schedule
                </span>
                <Calendar size={15} color={!isManualOverride ? 'var(--brand-primary)' : 'var(--text-muted)'} />
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                Follows configured holiday &amp; Ogori festival calendar ({autoTheme.shortName} today).
              </div>
            </button>

            <button
              type="button"
              onClick={handleTurnOffSeasonalThemes}
              disabled={isSaving}
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                border:
                  isManualOverride && config.manualThemeId === 'default'
                    ? '2px solid var(--amber-primary)'
                    : '1px solid var(--border-color)',
                backgroundColor:
                  isManualOverride && config.manualThemeId === 'default'
                    ? 'var(--amber-bg)'
                    : 'var(--bg-primary)',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Turn Off Themes
                </span>
                <Power size={15} color="var(--amber-primary)" />
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                Force Classic Osieka Sanctuary look regardless of date.
              </div>
            </button>
          </div>

          {/* Toggles for Banner & Ambient Effects */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Seasonal Greeting Ribbon
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Show slim celebratory banner at top of website when a festival theme is active
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.enableSeasonalBanner}
                onChange={handleToggleBanner}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Ambient Hero Accents
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Subtle snowfall, gold shimmer, heritage weave, or rose-petal accents
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.enableAmbientEffects}
                onChange={handleToggleAmbient}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Theme Gallery & One-Click Manual Override Grid */}
      <div className="ent-card" style={{ padding: '22px 24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              All Configured Themes (Click Any Theme to Activate Immediately)
            </h3>
            <p style={{ margin: '3px 0 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Selecting a theme manually switches the site to <strong>Manual Override</strong>. Click <strong>Auto Schedule</strong> anytime to resume automatic dates. Easter {currentYear} Sunday: <strong>{easterDateStr}</strong>.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
            gap: '16px',
          }}
        >
          {SEASONAL_THEME_LIST.map((item) => {
            const isCurrentlyLive = activeTheme.id === item.id;
            const isScheduledToday = autoThemeId === item.id;

            return (
              <div
                key={item.id}
                style={{
                  borderRadius: '14px',
                  border: isCurrentlyLive
                    ? `2px solid ${item.cssVars['--theme-accent']}`
                    : '1px solid var(--border-color)',
                  backgroundColor: '#FFFFFF',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: isCurrentlyLive ? '0 8px 20px rgba(15, 23, 42, 0.08)' : 'var(--shadow-xs)',
                  transition: 'all 0.15s ease',
                }}
              >
                {/* Mini Visual Header */}
                <div
                  style={{
                    background: item.cssVars['--theme-dark-gradient'],
                    padding: '16px',
                    color: '#FFFFFF',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: item.cssVars['--theme-accent-soft'],
                      }}
                    >
                      {item.seasonLabel}
                    </span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {isScheduledToday && (
                        <span
                          style={{
                            fontSize: '0.62rem',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '999px',
                            backgroundColor: 'rgba(255,255,255,0.16)',
                            color: '#FFFFFF',
                          }}
                        >
                          In Season
                        </span>
                      )}
                      {isCurrentlyLive && (
                        <span
                          style={{
                            fontSize: '0.62rem',
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: '999px',
                            backgroundColor: item.cssVars['--theme-accent'],
                            color: '#FFFFFF',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                          }}
                        >
                          <CheckCircle2 size={10} /> LIVE
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: '6px' }}>{item.name}</div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                    {item.previewSwatches.map((hex, i) => (
                      <span
                        key={i}
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          backgroundColor: hex,
                          border: '2px solid rgba(255,255,255,0.6)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Details + Action */}
                <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45, flex: 1 }}>
                    {item.description}
                  </p>
                  <div
                    style={{
                      fontSize: '0.7rem',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: 'var(--bg-primary)',
                      padding: '6px 10px',
                      borderRadius: '6px',
                    }}
                  >
                    <Calendar size={12} />
                    <span>{item.scheduleDescription}</span>
                  </div>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleSelectManualTheme(item.id)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      backgroundColor: isCurrentlyLive && isManualOverride ? item.cssVars['--theme-accent'] : 'var(--bg-secondary)',
                      color: isCurrentlyLive && isManualOverride ? '#FFFFFF' : 'var(--text-primary)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <Wand2 size={13} />
                    <span>
                      {isCurrentlyLive && isManualOverride
                        ? 'Active (Manual Override)'
                        : item.id === 'default'
                          ? 'Set Classic Default (Turn Off Seasonal)'
                          : `Activate ${item.shortName} Theme`}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
