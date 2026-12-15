import mongoose, { Schema, Model } from 'mongoose';
import { SeasonalThemeId, ThemeControlMode } from '@/lib/seasonalThemes';

export interface ISiteThemeConfig {
  key: string;
  mode: ThemeControlMode;
  manualThemeId: SeasonalThemeId;
  enableSeasonalBanner: boolean;
  enableAmbientEffects: boolean;
  updatedBy?: string;
  updatedAt?: string;
}

const SiteThemeConfigSchema = new Schema<ISiteThemeConfig>(
  {
    key: { type: String, required: true, unique: true, default: 'primary_site_theme' },
    mode: { type: String, enum: ['AUTO', 'MANUAL'], default: 'AUTO' },
    manualThemeId: {
      type: String,
      enum: ['default', 'christmas', 'new_year', 'valentine', 'ovia', 'easter'],
      default: 'default',
    },
    enableSeasonalBanner: { type: Boolean, default: true },
    enableAmbientEffects: { type: Boolean, default: true },
    updatedBy: { type: String, default: 'System Default' },
    updatedAt: { type: String, default: () => new Date().toISOString() },
  },
  { timestamps: false }
);

export const SiteThemeConfig: Model<ISiteThemeConfig> =
  mongoose.models.SiteThemeConfig ||
  mongoose.model<ISiteThemeConfig>('SiteThemeConfig', SiteThemeConfigSchema);
