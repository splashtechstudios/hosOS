'use client';

import { SeasonalThemeId } from '@/lib/seasonalThemes';

/**
 * Pure Web Audio API musical chime / jingle synthesizer.
 * Zero external audio files required, 100% offline-safe, luxury celesta/bell timbre.
 */

interface NoteSpec {
  freq: number;
  start: number; // seconds offset
  duration: number;
  gain?: number;
  type?: OscillatorType;
}

const THEME_MELODIES: Record<SeasonalThemeId, NoteSpec[]> = {
  default: [],

  // Warm celesta "Jingle Bells" opening phrase + subtle sleigh-bell shimmer
  christmas: [
    { freq: 659.25, start: 0.0, duration: 0.24, gain: 0.14 }, // E5
    { freq: 659.25, start: 0.24, duration: 0.24, gain: 0.14 }, // E5
    { freq: 659.25, start: 0.48, duration: 0.46, gain: 0.16 }, // E5
    { freq: 659.25, start: 0.96, duration: 0.24, gain: 0.14 }, // E5
    { freq: 659.25, start: 1.2, duration: 0.24, gain: 0.14 }, // E5
    { freq: 659.25, start: 1.44, duration: 0.46, gain: 0.16 }, // E5
    { freq: 659.25, start: 1.92, duration: 0.24, gain: 0.15 }, // E5
    { freq: 783.99, start: 2.16, duration: 0.24, gain: 0.16 }, // G5
    { freq: 523.25, start: 2.4, duration: 0.34, gain: 0.15 }, // C5
    { freq: 587.33, start: 2.74, duration: 0.18, gain: 0.14 }, // D5
    { freq: 659.25, start: 2.94, duration: 0.9, gain: 0.18 }, // E5
    // Soft sleigh-bell high harmonic sparkle
    { freq: 2637.02, start: 0.48, duration: 0.35, gain: 0.035, type: 'triangle' },
    { freq: 2637.02, start: 1.44, duration: 0.35, gain: 0.035, type: 'triangle' },
    { freq: 3135.96, start: 2.94, duration: 0.65, gain: 0.04, type: 'triangle' },
  ],

  // Celebratory New Year champagne chime fanfare (ascending major 9th)
  new_year: [
    { freq: 523.25, start: 0.0, duration: 0.28, gain: 0.14 }, // C5
    { freq: 659.25, start: 0.18, duration: 0.28, gain: 0.14 }, // E5
    { freq: 783.99, start: 0.36, duration: 0.32, gain: 0.15 }, // G5
    { freq: 1046.5, start: 0.56, duration: 0.7, gain: 0.18 }, // C6
    { freq: 987.77, start: 1.0, duration: 0.28, gain: 0.13 }, // B5
    { freq: 1174.66, start: 1.24, duration: 0.9, gain: 0.17 }, // D6
    { freq: 1567.98, start: 1.5, duration: 1.0, gain: 0.12, type: 'triangle' }, // G6
  ],

  // Warm romantic harp-style maj7 arpeggio
  valentine: [
    { freq: 349.23, start: 0.0, duration: 0.9, gain: 0.12 }, // F4
    { freq: 440.0, start: 0.18, duration: 0.9, gain: 0.12 }, // A4
    { freq: 523.25, start: 0.36, duration: 0.9, gain: 0.13 }, // C5
    { freq: 659.25, start: 0.54, duration: 1.0, gain: 0.14 }, // E5
    { freq: 698.46, start: 0.78, duration: 1.1, gain: 0.14 }, // F5
    { freq: 880.0, start: 1.05, duration: 1.2, gain: 0.11, type: 'triangle' }, // A5
  ],

  // Festive West African pentatonic ceremonial bell & drum cadence for Ovia Osese
  ovia: [
    { freq: 196.0, start: 0.0, duration: 0.22, gain: 0.18, type: 'triangle' }, // G3 drum pulse
    { freq: 587.33, start: 0.05, duration: 0.26, gain: 0.14 }, // D5
    { freq: 659.25, start: 0.26, duration: 0.22, gain: 0.14 }, // E5
    { freq: 783.99, start: 0.48, duration: 0.34, gain: 0.16 }, // G5
    { freq: 196.0, start: 0.68, duration: 0.22, gain: 0.18, type: 'triangle' }, // G3 drum pulse
    { freq: 880.0, start: 0.82, duration: 0.28, gain: 0.15 }, // A5
    { freq: 783.99, start: 1.06, duration: 0.28, gain: 0.15 }, // G5
    { freq: 1174.66, start: 1.32, duration: 0.75, gain: 0.16 }, // D6
  ],

  // Bright uplifting spring / Easter morning bells
  easter: [
    { freq: 587.33, start: 0.0, duration: 0.45, gain: 0.13 }, // D5
    { freq: 739.99, start: 0.24, duration: 0.45, gain: 0.14 }, // F#5
    { freq: 880.0, start: 0.48, duration: 0.55, gain: 0.15 }, // A5
    { freq: 1174.66, start: 0.76, duration: 0.9, gain: 0.16 }, // D6
    { freq: 880.0, start: 1.15, duration: 0.45, gain: 0.12 }, // A5
    { freq: 1174.66, start: 1.42, duration: 1.0, gain: 0.16 }, // D6
  ],
};

let activeAudioCtx: AudioContext | null = null;

export function playSeasonalJingle(themeId: SeasonalThemeId): boolean {
  if (typeof window === 'undefined') return false;
  const notes = THEME_MELODIES[themeId];
  if (!notes || notes.length === 0) return false;

  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!activeAudioCtx || activeAudioCtx.state === 'closed') {
      activeAudioCtx = new AudioCtx();
    }
    if (activeAudioCtx.state === 'suspended') {
      activeAudioCtx.resume();
    }

    const ctx = activeAudioCtx;
    const now = ctx.currentTime + 0.03;

    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const harmonicGain = ctx.createGain();

      osc.type = n.type || 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      // Subtle bell overtone (2x frequency at low volume) for refined celesta shimmer
      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(n.freq * 2, now + n.start);

      const peak = n.gain ?? 0.14;
      gainNode.gain.setValueAtTime(0.0001, now + n.start);
      gainNode.gain.exponentialRampToValueAtTime(peak, now + n.start + 0.018);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration);

      harmonicGain.gain.setValueAtTime(0.0001, now + n.start);
      harmonicGain.gain.exponentialRampToValueAtTime(peak * 0.22, now + n.start + 0.015);
      harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration * 0.75);

      osc.connect(gainNode);
      harmonic.connect(harmonicGain);
      gainNode.connect(ctx.destination);
      harmonicGain.connect(ctx.destination);

      osc.start(now + n.start);
      harmonic.start(now + n.start);
      osc.stop(now + n.start + n.duration + 0.05);
      harmonic.stop(now + n.start + n.duration + 0.05);
    });

    return true;
  } catch {
    return false;
  }
}

export function getJingleButtonLabel(themeId: SeasonalThemeId): string {
  switch (themeId) {
    case 'christmas':
      return 'Play Christmas Jingle';
    case 'new_year':
      return 'Play New Year Chime';
    case 'valentine':
      return 'Play Romantic Chime';
    case 'ovia':
      return 'Play Festival Chime';
    case 'easter':
      return 'Play Easter Bells';
    default:
      return 'Play Chime';
  }
}
