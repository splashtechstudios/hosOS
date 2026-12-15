export type SeasonalThemeId =
  | 'default'
  | 'christmas'
  | 'new_year'
  | 'valentine'
  | 'ovia'
  | 'easter';

export type ThemeControlMode = 'AUTO' | 'MANUAL';

export interface SiteThemeConfigData {
  mode: ThemeControlMode;
  manualThemeId: SeasonalThemeId;
  enableSeasonalBanner: boolean;
  enableAmbientEffects: boolean;
  updatedBy?: string;
  updatedAt?: string;
}

export interface SeasonalThemeDefinition {
  id: SeasonalThemeId;
  name: string;
  shortName: string;
  seasonLabel: string;
  scheduleDescription: string;
  description: string;
  clearGreeting: string;
  badgeText: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerCta: string;
  heroTaglineOverride?: string;
  ambientEffect: 'none' | 'snow' | 'sparkle' | 'petals' | 'heritage' | 'spring';
  previewSwatches: [string, string, string, string];
  cssVars: {
    '--theme-bg': string;
    '--theme-surface': string;
    '--theme-surface-alt': string;
    '--theme-ink': string;
    '--theme-ink-deep': string;
    '--theme-muted': string;
    '--theme-accent': string;
    '--theme-accent-hover': string;
    '--theme-accent-soft': string;
    '--theme-secondary': string;
    '--theme-secondary-deep': string;
    '--theme-dark-gradient': string;
    '--theme-newsletter-gradient': string;
    '--theme-hero-overlay': string;
    '--theme-banner-bg': string;
    '--theme-banner-text': string;
    '--theme-banner-accent': string;
    '--theme-border': string;
  };
  crmVars: {
    '--bg-primary': string;
    '--bg-secondary': string;
    '--brand-primary': string;
    '--brand-hover': string;
    '--brand-active': string;
    '--brand-bg': string;
    '--brand-border': string;
    '--crm-top-strip': string;
  };
}

export const DEFAULT_THEME_CONFIG: SiteThemeConfigData = {
  mode: 'AUTO',
  manualThemeId: 'default',
  enableSeasonalBanner: true,
  enableAmbientEffects: true,
  updatedBy: 'System Default',
};

export const SEASONAL_THEMES: Record<SeasonalThemeId, SeasonalThemeDefinition> = {
  default: {
    id: 'default',
    name: 'Classic Osieka Sanctuary',
    shortName: 'Classic',
    seasonLabel: 'Year-Round Signature',
    scheduleDescription: 'Default when no holiday or festival is active',
    description:
      'Signature organic eco-luxury palette: warm Ogori sand, deep espresso wood, sunset terracotta, and lagoon teal.',
    clearGreeting: '',
    badgeText: 'Signature Resort Theme',
    bannerTitle: '',
    bannerSubtitle: '',
    bannerCta: 'Reserve Your Stay',
    ambientEffect: 'none',
    previewSwatches: ['#F4EFE6', '#23140B', '#D97736', '#437A6C'],
    cssVars: {
      '--theme-bg': '#F4EFE6',
      '--theme-surface': '#FAF7F2',
      '--theme-surface-alt': '#E6DEC8',
      '--theme-ink': '#3D2516',
      '--theme-ink-deep': '#23140B',
      '--theme-muted': '#6B4C35',
      '--theme-accent': '#D97736',
      '--theme-accent-hover': '#C06225',
      '--theme-accent-soft': '#E8A574',
      '--theme-secondary': '#437A6C',
      '--theme-secondary-deep': '#2F594E',
      '--theme-dark-gradient': 'linear-gradient(135deg, #23140B 0%, #3D2516 60%, #2F594E 100%)',
      '--theme-newsletter-gradient': 'linear-gradient(135deg, #2F594E 0%, #437A6C 55%, #23140B 100%)',
      '--theme-hero-overlay':
        'linear-gradient(180deg, rgba(35, 20, 11, 0.80) 0%, rgba(61, 37, 22, 0.52) 45%, rgba(35, 20, 11, 0.92) 100%)',
      '--theme-banner-bg': '#23140B',
      '--theme-banner-text': '#FAF7F2',
      '--theme-banner-accent': '#E8A574',
      '--theme-border': 'rgba(61, 37, 22, 0.14)',
    },
    crmVars: {
      '--bg-primary': '#F8FAFC',
      '--bg-secondary': '#F1F5F9',
      '--brand-primary': '#2563EB',
      '--brand-hover': '#1D4ED8',
      '--brand-active': '#1E40AF',
      '--brand-bg': '#EFF6FF',
      '--brand-border': '#BFDBFE',
      '--crm-top-strip': 'linear-gradient(90deg, #2563EB 0%, #1D4ED8 100%)',
    },
  },

  christmas: {
    id: 'christmas',
    name: 'Yuletide & Christmas at Osieka',
    shortName: 'Christmas',
    seasonLabel: 'Christmas Season',
    scheduleDescription: 'Auto: Dec 1 – Dec 29',
    description:
      'Warm evergreen pine, festive crimson, champagne gold, and crisp winter-ivory accents with subtle snowfall shimmer.',
    clearGreeting: 'Merry Christmas',
    badgeText: 'Merry Christmas • Festive Season',
    bannerTitle: 'Season’s Greetings from Osieka Resort',
    bannerSubtitle:
      'Celebrate Christmas in serene solar-powered luxury in Ogori — festive dining platters, bonfire nights & family suites.',
    bannerCta: 'Book Christmas Stay',
    heroTaglineOverride: 'Merry Christmas from Osieka Resort • Festive Retreats in Ogori',
    ambientEffect: 'snow',
    previewSwatches: ['#FAF8F5', '#123524', '#B91C1C', '#D4AF37'],
    cssVars: {
      '--theme-bg': '#F7F5F0',
      '--theme-surface': '#FFFDF9',
      '--theme-surface-alt': '#EAE5DA',
      '--theme-ink': '#1B3B2B',
      '--theme-ink-deep': '#0F261B',
      '--theme-muted': '#4A6355',
      '--theme-accent': '#B91C1C',
      '--theme-accent-hover': '#991B1B',
      '--theme-accent-soft': '#E5C158',
      '--theme-secondary': '#166534',
      '--theme-secondary-deep': '#123524',
      '--theme-dark-gradient': 'linear-gradient(135deg, #0F261B 0%, #16402B 58%, #5C1414 100%)',
      '--theme-newsletter-gradient': 'linear-gradient(135deg, #123524 0%, #1E4D36 55%, #5C1414 100%)',
      '--theme-hero-overlay':
        'linear-gradient(180deg, rgba(15, 38, 27, 0.84) 0%, rgba(22, 53, 36, 0.54) 45%, rgba(15, 38, 27, 0.93) 100%)',
      '--theme-banner-bg': 'linear-gradient(90deg, #123524 0%, #7F1D1D 52%, #123524 100%)',
      '--theme-banner-text': '#FFFDF9',
      '--theme-banner-accent': '#F3D27A',
      '--theme-border': 'rgba(18, 53, 36, 0.14)',
    },
    crmVars: {
      '--bg-primary': '#F6F8F5',
      '--bg-secondary': '#ECF1EC',
      '--brand-primary': '#166534',
      '--brand-hover': '#14532D',
      '--brand-active': '#0F3D22',
      '--brand-bg': '#ECFDF5',
      '--brand-border': '#A7F3D0',
      '--crm-top-strip': 'linear-gradient(90deg, #123524 0%, #B91C1C 50%, #D4AF37 78%, #123524 100%)',
    },
  },

  new_year: {
    id: 'new_year',
    name: 'New Year Gala & Celebration',
    shortName: 'New Year',
    seasonLabel: 'New Year Celebration',
    scheduleDescription: 'Auto: Dec 30 – Jan 7',
    description:
      'Refined midnight obsidian-navy paired with celebratory champagne gold and luminous ivory for New Year getaways.',
    clearGreeting: 'Happy New Year',
    badgeText: 'Happy New Year • Gala Edition',
    bannerTitle: 'Welcome the New Year at Osieka Resort',
    bannerSubtitle:
      'Toast to new beginnings under the Ogori stars with champagne bonfire nights and executive VIP suite escapes.',
    bannerCta: 'Reserve New Year Suite',
    heroTaglineOverride: 'Happy New Year • Celebrate Fresh Beginnings at Osieka Resort',
    ambientEffect: 'sparkle',
    previewSwatches: ['#F8F6F0', '#0F172A', '#C8962E', '#1E3A5F'],
    cssVars: {
      '--theme-bg': '#F6F4EE',
      '--theme-surface': '#FDFCF9',
      '--theme-surface-alt': '#E8E3D5',
      '--theme-ink': '#1E293B',
      '--theme-ink-deep': '#0F172A',
      '--theme-muted': '#526075',
      '--theme-accent': '#C48F23',
      '--theme-accent-hover': '#A67617',
      '--theme-accent-soft': '#F0CE75',
      '--theme-secondary': '#1E3A5F',
      '--theme-secondary-deep': '#0F2340',
      '--theme-dark-gradient': 'linear-gradient(135deg, #0B1220 0%, #172540 58%, #3B2E12 100%)',
      '--theme-newsletter-gradient': 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 55%, #3B2E12 100%)',
      '--theme-hero-overlay':
        'linear-gradient(180deg, rgba(11, 18, 32, 0.84) 0%, rgba(23, 37, 64, 0.55) 45%, rgba(11, 18, 32, 0.94) 100%)',
      '--theme-banner-bg': 'linear-gradient(90deg, #0F172A 0%, #1E293B 50%, #3A2C0F 100%)',
      '--theme-banner-text': '#FDFCF9',
      '--theme-banner-accent': '#F0CE75',
      '--theme-border': 'rgba(15, 23, 42, 0.14)',
    },
    crmVars: {
      '--bg-primary': '#F8F7F3',
      '--bg-secondary': '#EFECE3',
      '--brand-primary': '#B4831D',
      '--brand-hover': '#966B14',
      '--brand-active': '#78540D',
      '--brand-bg': '#FEFCE8',
      '--brand-border': '#FDE68A',
      '--crm-top-strip': 'linear-gradient(90deg, #0F172A 0%, #C8962E 50%, #0F172A 100%)',
    },
  },

  valentine: {
    id: 'valentine',
    name: 'Valentine’s Romance Retreat',
    shortName: 'Valentine',
    seasonLabel: 'Season of Love',
    scheduleDescription: 'Auto: Feb 7 – Feb 16',
    description:
      'Velvet burgundy, romantic rose-crimson, warm blush parchment, and rose-gold accents designed for couples retreats.',
    clearGreeting: 'Happy Valentine’s Day',
    badgeText: 'Happy Valentine’s Day • Couples Retreat',
    bannerTitle: 'A Romantic Escape Awaits in Ogori',
    bannerSubtitle:
      'Treat your loved one to candlelit dining, VIP suites, and starlit bonfire evenings this Valentine’s season.',
    bannerCta: 'Book Couples Suite',
    heroTaglineOverride: 'Valentine’s at Osieka • Romantic VIP Suites & Candlelit Dining',
    ambientEffect: 'petals',
    previewSwatches: ['#FCF6F7', '#4A1525', '#BE185D', '#D4A373'],
    cssVars: {
      '--theme-bg': '#FBF4F6',
      '--theme-surface': '#FFFDFD',
      '--theme-surface-alt': '#F0E1E5',
      '--theme-ink': '#4A1525',
      '--theme-ink-deep': '#2D0A16',
      '--theme-muted': '#7A4756',
      '--theme-accent': '#BE185D',
      '--theme-accent-hover': '#9D174D',
      '--theme-accent-soft': '#F4A6C1',
      '--theme-secondary': '#881337',
      '--theme-secondary-deep': '#4A1525',
      '--theme-dark-gradient': 'linear-gradient(135deg, #2D0A16 0%, #58152C 60%, #7C2D3E 100%)',
      '--theme-newsletter-gradient': 'linear-gradient(135deg, #4A1525 0%, #881337 55%, #2D0A16 100%)',
      '--theme-hero-overlay':
        'linear-gradient(180deg, rgba(45, 10, 22, 0.82) 0%, rgba(74, 21, 37, 0.52) 45%, rgba(45, 10, 22, 0.93) 100%)',
      '--theme-banner-bg': 'linear-gradient(90deg, #4A1525 0%, #9D174D 50%, #4A1525 100%)',
      '--theme-banner-text': '#FFFDFD',
      '--theme-banner-accent': '#FBCFE8',
      '--theme-border': 'rgba(74, 21, 37, 0.14)',
    },
    crmVars: {
      '--bg-primary': '#FDF7F8',
      '--bg-secondary': '#F7EAEE',
      '--brand-primary': '#BE185D',
      '--brand-hover': '#9D174D',
      '--brand-active': '#831843',
      '--brand-bg': '#FDF2F8',
      '--brand-border': '#FBCFE8',
      '--crm-top-strip': 'linear-gradient(90deg, #4A1525 0%, #BE185D 50%, #F4A6C1 78%, #4A1525 100%)',
    },
  },

  ovia: {
    id: 'ovia',
    name: 'Ovia Osese Cultural Festival',
    shortName: 'Ovia Festival',
    seasonLabel: 'Ogori Heritage Festival',
    scheduleDescription: 'Auto: Apr 15 – Apr 30 (Ovia Osese Period)',
    description:
      'Honouring Ogori’s iconic Ovia Osese celebration with royal coral-crimson, woven heritage gold, lush palm emerald, and warm ceremonial parchment.',
    clearGreeting: 'Happy Ovia Osese Festival',
    badgeText: 'Happy Ovia Osese • Ogori Heritage',
    bannerTitle: 'Welcome Home for Ovia Osese in Ogori!',
    bannerSubtitle:
      'Celebrate Ogori’s proudest cultural festival in serene solar-powered comfort — reserve early for family & homecoming guests.',
    bannerCta: 'Reserve Festival Stay',
    heroTaglineOverride: 'Ovia Osese Festival • Welcome Home to Ogori’s Premier Eco-Resort',
    ambientEffect: 'heritage',
    previewSwatches: ['#F9F3E6', '#3B180E', '#9E2A2B', '#C8962E'],
    cssVars: {
      '--theme-bg': '#F8F2E4',
      '--theme-surface': '#FFFBF2',
      '--theme-surface-alt': '#EBDEC3',
      '--theme-ink': '#3B180E',
      '--theme-ink-deep': '#240D06',
      '--theme-muted': '#6E452C',
      '--theme-accent': '#9E2A2B',
      '--theme-accent-hover': '#7F1D1D',
      '--theme-accent-soft': '#E6B84C',
      '--theme-secondary': '#1E5631',
      '--theme-secondary-deep': '#133A20',
      '--theme-dark-gradient': 'linear-gradient(135deg, #240D06 0%, #5C1A1B 52%, #133A20 100%)',
      '--theme-newsletter-gradient': 'linear-gradient(135deg, #133A20 0%, #1E5631 45%, #5C1A1B 100%)',
      '--theme-hero-overlay':
        'linear-gradient(180deg, rgba(36, 13, 6, 0.82) 0%, rgba(92, 26, 27, 0.50) 45%, rgba(20, 38, 24, 0.92) 100%)',
      '--theme-banner-bg': 'linear-gradient(90deg, #5C1A1B 0%, #9E2A2B 45%, #1E5631 100%)',
      '--theme-banner-text': '#FFFBF2',
      '--theme-banner-accent': '#F5D06B',
      '--theme-border': 'rgba(158, 42, 43, 0.16)',
    },
    crmVars: {
      '--bg-primary': '#FAF6EE',
      '--bg-secondary': '#F1E8D8',
      '--brand-primary': '#9E2A2B',
      '--brand-hover': '#7F1D1D',
      '--brand-active': '#631717',
      '--brand-bg': '#FEF2F2',
      '--brand-border': '#FECACA',
      '--crm-top-strip':
        'repeating-linear-gradient(90deg, #9E2A2B 0px, #9E2A2B 20px, #E6B84C 20px, #E6B84C 32px, #1E5631 32px, #1E5631 52px)',
    },
  },

  easter: {
    id: 'easter',
    name: 'Easter Renewal & Spring Retreat',
    shortName: 'Easter',
    seasonLabel: 'Easter Holiday',
    scheduleDescription: 'Auto: Holy Week through Easter Week (computed annually)',
    description:
      'Fresh olive-meadow emerald, sunlit lily-gold, soft dawn-ivory, and serene royal-plum touches for Easter family getaways.',
    clearGreeting: 'Happy Easter',
    badgeText: 'Happy Easter • Family & Renewal Retreat',
    bannerTitle: 'Happy Easter from Osieka Resort',
    bannerSubtitle:
      'Unwind over the Easter holiday with family-friendly suites, fresh African & Continental brunch, and peaceful hill views.',
    bannerCta: 'Book Easter Getaway',
    heroTaglineOverride: 'Happy Easter • Restorative Holiday Escapes in Ogori',
    ambientEffect: 'spring',
    previewSwatches: ['#F6F8F3', '#1E3F31', '#C9971C', '#6D4C7D'],
    cssVars: {
      '--theme-bg': '#F4F7F0',
      '--theme-surface': '#FCFDF9',
      '--theme-surface-alt': '#E3EAD9',
      '--theme-ink': '#1F3A2E',
      '--theme-ink-deep': '#13271E',
      '--theme-muted': '#4D6659',
      '--theme-accent': '#B8860B',
      '--theme-accent-hover': '#966C07',
      '--theme-accent-soft': '#E9C46A',
      '--theme-secondary': '#2D6A4F',
      '--theme-secondary-deep': '#1B4332',
      '--theme-dark-gradient': 'linear-gradient(135deg, #13271E 0%, #264D3B 58%, #4A3556 100%)',
      '--theme-newsletter-gradient': 'linear-gradient(135deg, #1B4332 0%, #2D6A4F 55%, #4A3556 100%)',
      '--theme-hero-overlay':
        'linear-gradient(180deg, rgba(19, 39, 30, 0.80) 0%, rgba(38, 77, 59, 0.50) 45%, rgba(19, 39, 30, 0.92) 100%)',
      '--theme-banner-bg': 'linear-gradient(90deg, #1B4332 0%, #2D6A4F 50%, #4A3556 100%)',
      '--theme-banner-text': '#FCFDF9',
      '--theme-banner-accent': '#F4D58D',
      '--theme-border': 'rgba(31, 58, 46, 0.14)',
    },
    crmVars: {
      '--bg-primary': '#F5F8F2',
      '--bg-secondary': '#EBF1E5',
      '--brand-primary': '#2D6A4F',
      '--brand-hover': '#1B4332',
      '--brand-active': '#143326',
      '--brand-bg': '#ECFDF5',
      '--brand-border': '#A7F3D0',
      '--crm-top-strip': 'linear-gradient(90deg, #1B4332 0%, #D4A017 50%, #6D4C7D 100%)',
    },
  },
};

export const SEASONAL_THEME_LIST: SeasonalThemeDefinition[] = [
  SEASONAL_THEMES.default,
  SEASONAL_THEMES.christmas,
  SEASONAL_THEMES.new_year,
  SEASONAL_THEMES.valentine,
  SEASONAL_THEMES.ovia,
  SEASONAL_THEMES.easter,
];

/**
 * Anonymous Gregorian algorithm (Computus) for Easter Sunday.
 */
export function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/**
 * Automatically determines which seasonal/cultural theme applies for a given date.
 */
export function getAutoSeasonalThemeId(date: Date = new Date()): SeasonalThemeId {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1–12
  const day = date.getDate();

  // 1. New Year: Dec 30 – Jan 7
  if ((month === 12 && day >= 30) || (month === 1 && day <= 7)) {
    return 'new_year';
  }

  // 2. Christmas Period: Dec 1 – Dec 29
  if (month === 12 && day >= 1 && day <= 29) {
    return 'christmas';
  }

  // 3. Valentine's Period: Feb 7 – Feb 16
  if (month === 2 && day >= 7 && day <= 16) {
    return 'valentine';
  }

  // 4. Easter Period: 5 days before Easter Sunday through 3 days after Easter Sunday
  const easterSunday = getEasterSunday(year);
  const easterStart = new Date(easterSunday);
  easterStart.setDate(easterSunday.getDate() - 5);
  const easterEnd = new Date(easterSunday);
  easterEnd.setDate(easterSunday.getDate() + 3);
  const currentDay = new Date(year, month - 1, day);

  // If Ovia Osese (Apr 15 – Apr 30) overlaps or follows Easter, give Easter priority on Holy Week – Easter Monday
  if (currentDay >= easterStart && currentDay <= easterEnd) {
    return 'easter';
  }

  // 5. Ovia Osese Festival (Ogori): Apr 15 – Apr 30
  if (month === 4 && day >= 15 && day <= 30) {
    return 'ovia';
  }

  return 'default';
}

/**
 * Resolves the effective theme definition given an admin configuration and current date.
 */
export function resolveActiveTheme(
  config: SiteThemeConfigData,
  date: Date = new Date()
): {
  theme: SeasonalThemeDefinition;
  autoThemeId: SeasonalThemeId;
  isManualOverride: boolean;
} {
  const autoThemeId = getAutoSeasonalThemeId(date);
  const isManualOverride = config.mode === 'MANUAL';
  const resolvedId: SeasonalThemeId = isManualOverride
    ? config.manualThemeId in SEASONAL_THEMES
      ? config.manualThemeId
      : 'default'
    : autoThemeId;

  return {
    theme: SEASONAL_THEMES[resolvedId] || SEASONAL_THEMES.default,
    autoThemeId,
    isManualOverride,
  };
}

export const THEME_LOCAL_STORAGE_KEY = 'hosos_site_theme_config_v1';

export function readCachedThemeConfig(): SiteThemeConfigData {
  if (typeof window === 'undefined') return DEFAULT_THEME_CONFIG;
  try {
    const raw = localStorage.getItem(THEME_LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_THEME_CONFIG,
      ...parsed,
    };
  } catch {
    return DEFAULT_THEME_CONFIG;
  }
}

export function writeCachedThemeConfig(config: SiteThemeConfigData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(THEME_LOCAL_STORAGE_KEY, JSON.stringify(config));
    window.dispatchEvent(new CustomEvent('hosos_theme_updated', { detail: config }));
  } catch {
    // ignore storage quota errors
  }
}
