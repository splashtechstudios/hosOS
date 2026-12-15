'use client';

/**
 * Cinematic Christmas Ambient Soundscape (Web Audio API — zero external dependencies).
 * Layers:
 *  1. Warm, lush low-pass-filtered string/pad chords (Cmaj9 -> Am9 -> Fmaj9 -> G6/9)
 *  2. Shimmering celesta / music-box winter bell arpeggios with soft echo tail
 *  3. Delicate filtered sleigh-bell shimmer
 * Strictly for the Christmas theme, with smooth fade-in / fade-out and looping.
 */

class ChristmasCinematicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: ReturnType<typeof setInterval> | null = null;
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  /**
   * Silently unlocks/primes the AudioContext on an early user gesture so
   * scheduled playback (e.g., 40s after page load) isn't blocked by browser autoplay policy.
   */
  public prime(): void {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {}
  }

  public isContextRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public start(): boolean {
    if (typeof window === 'undefined') return false;
    if (this.playing) return true;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      const ctx = this.ctx;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.42, ctx.currentTime + 1.8);
      master.connect(ctx.destination);
      this.masterGain = master;
      this.playing = true;

      // Schedule first 12-second cinematic phrase immediately, then loop smoothly
      this.schedulePhrase();
      this.loopTimer = setInterval(() => {
        if (this.playing) {
          this.schedulePhrase();
        }
      }, 12000);

      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  public stop(): void {
    this.playing = false;
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
        const oldMaster = this.masterGain;
        setTimeout(() => {
          try {
            oldMaster.disconnect();
          } catch {}
        }, 900);
      } catch {}
      this.masterGain = null;
    }
  }

  public toggle(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }

  private schedulePhrase(): void {
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const ctx = this.ctx;
    const dest = this.masterGain;
    const baseTime = ctx.currentTime + 0.05;

    // 4 lush 3-second cinematic chords (total 12s)
    const chords: number[][] = [
      [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
      [110.0, 164.81, 196.0, 246.94, 261.63],  // Am9
      [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
      [196.0, 246.94, 293.66, 329.63, 392.0],  // G6
    ];

    chords.forEach((notes, chordIdx) => {
      const start = baseTime + chordIdx * 3.0;
      const dur = 3.2;

      notes.forEach((freq, nIdx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = nIdx === 0 ? 'sine' : 'triangle';
        // Subtle warm detune for cinematic string ensemble width
        osc.frequency.setValueAtTime(freq, start);
        osc.detune.setValueAtTime((nIdx % 2 === 0 ? 1 : -1) * 4, start);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(620, start);
        filter.frequency.linearRampToValueAtTime(1150, start + 1.4);
        filter.frequency.linearRampToValueAtTime(520, start + dur);

        const peak = nIdx === 0 ? 0.12 : 0.055;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.9);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);

        osc.start(start);
        osc.stop(start + dur + 0.08);
      });
    });

    // Shimmering Celesta / Music-Box Winter Melody Arpeggios
    const celestaNotes: Array<{ freq: number; offset: number; dur: number }> = [
      { freq: 783.99, offset: 0.2, dur: 1.4 },  // G5
      { freq: 880.0, offset: 0.9, dur: 1.1 },   // A5
      { freq: 783.99, offset: 1.45, dur: 1.3 }, // G5
      { freq: 659.25, offset: 2.1, dur: 1.8 },  // E5

      { freq: 783.99, offset: 3.2, dur: 1.3 },  // G5
      { freq: 880.0, offset: 3.9, dur: 1.1 },   // A5
      { freq: 783.99, offset: 4.45, dur: 1.3 }, // G5
      { freq: 659.25, offset: 5.1, dur: 1.8 },  // E5

      { freq: 1174.66, offset: 6.2, dur: 1.5 }, // D6
      { freq: 1174.66, offset: 7.2, dur: 1.2 }, // D6
      { freq: 987.77, offset: 7.9, dur: 1.9 },  // B5

      { freq: 1046.5, offset: 9.2, dur: 1.6 },  // C6
      { freq: 987.77, offset: 10.1, dur: 1.2 }, // B5
      { freq: 783.99, offset: 10.8, dur: 1.9 }, // G5
    ];

    celestaNotes.forEach((n) => {
      this.playCelestaBell(ctx, dest, n.freq, baseTime + n.offset, n.dur, 0.11);
      // Soft cinematic echo tap
      this.playCelestaBell(ctx, dest, n.freq, baseTime + n.offset + 0.34, n.dur * 0.85, 0.038);
    });

    // Delicate sleigh-bell sparkle shimmer on gentle beats
    [0.0, 3.0, 6.0, 9.0].forEach((offset) => {
      this.playSleighShimmer(ctx, dest, baseTime + offset);
    });
  }

  private playCelestaBell(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    dur: number,
    peak: number
  ): void {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    overGain.gain.setValueAtTime(0.0001, start);
    overGain.gain.exponentialRampToValueAtTime(peak * 0.25, start + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.55);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(dest);
    overGain.connect(dest);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + dur + 0.05);
    overtone.stop(start + dur + 0.05);
  }

  private playSleighShimmer(ctx: AudioContext, dest: AudioNode, start: number): void {
    // High-frequency metallic bell cluster for soft sleigh-bell sparkle
    const bellFreqs = [3520, 4186, 4698, 5274];
    bellFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start + idx * 0.03);

      gain.gain.setValueAtTime(0.0001, start + idx * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.014, start + idx * 0.03 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + idx * 0.03 + 0.45);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(start + idx * 0.03);
      osc.stop(start + idx * 0.03 + 0.5);
    });
  }
}

export const christmasCinematicAudio = new ChristmasCinematicPlayer();
