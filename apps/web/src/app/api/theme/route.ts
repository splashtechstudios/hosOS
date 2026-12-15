import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getSessionFromRequest } from '@/lib/auth';
import { SiteThemeConfig } from '@/models/SiteThemeConfig';
import {
  DEFAULT_THEME_CONFIG,
  SEASONAL_THEMES,
  SeasonalThemeId,
  SiteThemeConfigData,
  ThemeControlMode,
  resolveActiveTheme,
} from '@/lib/seasonalThemes';

export const dynamic = 'force-dynamic';

declare global {
  // eslint-disable-next-line no-var
  var __hososSiteThemeConfig: SiteThemeConfigData | undefined;
}

function getFallbackThemeConfig(): SiteThemeConfigData {
  if (!globalThis.__hososSiteThemeConfig) {
    globalThis.__hososSiteThemeConfig = { ...DEFAULT_THEME_CONFIG };
  }
  return globalThis.__hososSiteThemeConfig;
}

export async function GET() {
  let config = getFallbackThemeConfig();
  let source: 'database' | 'memory' = 'memory';

  try {
    await connectToDatabase();
    const doc = await SiteThemeConfig.findOne({ key: 'primary_site_theme' }).lean();
    if (doc) {
      config = {
        mode: (doc.mode as ThemeControlMode) || 'AUTO',
        manualThemeId: (doc.manualThemeId as SeasonalThemeId) || 'default',
        enableSeasonalBanner: doc.enableSeasonalBanner !== false,
        enableAmbientEffects: doc.enableAmbientEffects !== false,
        updatedBy: doc.updatedBy || 'Admin',
        updatedAt: doc.updatedAt,
      };
      globalThis.__hososSiteThemeConfig = config;
      source = 'database';
    }
  } catch (err: any) {
    console.warn('Theme config GET fallback to memory store:', err?.message);
  }

  const resolved = resolveActiveTheme(config);

  return NextResponse.json({
    success: true,
    source,
    config,
    activeThemeId: resolved.theme.id,
    autoThemeId: resolved.autoThemeId,
    isManualOverride: resolved.isManualOverride,
  });
}

const THEME_ADMIN_ROLES = new Set(['SUPERADMIN', 'OWNER', 'GENERAL_MANAGER', 'ADMIN']);

export async function PUT(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (process.env.NODE_ENV === 'production') {
      if (!session) {
        return NextResponse.json(
          { success: false, error: 'Authentication required to update website themes.' },
          { status: 401 }
        );
      }
      if (!THEME_ADMIN_ROLES.has((session.role || '').toUpperCase())) {
        return NextResponse.json(
          { success: false, error: 'Insufficient permissions to modify website themes.' },
          { status: 403 }
        );
      }
    } else if (session && !THEME_ADMIN_ROLES.has((session.role || '').toUpperCase())) {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions to modify website themes.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const mode: ThemeControlMode = body.mode === 'MANUAL' ? 'MANUAL' : 'AUTO';
    const manualThemeId: SeasonalThemeId =
      body.manualThemeId && body.manualThemeId in SEASONAL_THEMES
        ? (body.manualThemeId as SeasonalThemeId)
        : 'default';

    const nextConfig: SiteThemeConfigData = {
      mode,
      manualThemeId,
      enableSeasonalBanner: body.enableSeasonalBanner !== false,
      enableAmbientEffects: body.enableAmbientEffects !== false,
      updatedBy: (body.updatedBy || 'Administrator').toString(),
      updatedAt: new Date().toISOString(),
    };

    // Always update live in-memory store immediately
    globalThis.__hososSiteThemeConfig = nextConfig;

    let persistedToDb = false;
    try {
      await connectToDatabase();
      await SiteThemeConfig.findOneAndUpdate(
        { key: 'primary_site_theme' },
        {
          $set: {
            key: 'primary_site_theme',
            ...nextConfig,
          },
        },
        { upsert: true, new: true }
      );
      persistedToDb = true;
    } catch (dbErr: any) {
      console.warn('Theme config PUT saved to memory store:', dbErr?.message);
    }

    const resolved = resolveActiveTheme(nextConfig);

    return NextResponse.json({
      success: true,
      persistedToDb,
      config: nextConfig,
      activeThemeId: resolved.theme.id,
      autoThemeId: resolved.autoThemeId,
      isManualOverride: resolved.isManualOverride,
      message:
        mode === 'AUTO'
          ? `Automatic seasonal schedule enabled (currently active: ${resolved.theme.name}).`
          : `Manual override active: ${resolved.theme.name}.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to save theme configuration.' },
      { status: 500 }
    );
  }
}
