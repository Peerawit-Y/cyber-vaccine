export type BgmMood = 'hero' | 'quiz' | 'boss' | 'victory';

interface MoodPattern {
  tempoMs: number;
  bass: number[];
  arp: number[];
  pad: [number, number, number][];
}

// MIDI-derived frequencies for pleasant cyber-adventure synth soundtracks
const MOOD_PATTERNS: Record<BgmMood, MoodPattern> = {
  // Upbeat futuristic adventure (Am - F - C - G)
  hero: {
    tempoMs: 260,
    bass: [110, 110, 87.31, 87.31, 130.81, 130.81, 98, 98],
    arp: [440, 523.25, 659.25, 523.25, 349.23, 440, 523.25, 440, 523.25, 659.25, 783.99, 659.25, 392, 493.88, 587.33, 493.88],
    pad: [
      [220, 261.63, 329.63],
      [174.61, 220, 261.63],
      [261.63, 329.63, 392],
      [196, 246.94, 293.66]
    ]
  },
  // Focused rhythmic cyber pulse (Dm - Bb - C - Am)
  quiz: {
    tempoMs: 225,
    bass: [146.83, 146.83, 116.54, 116.54, 130.81, 130.81, 110, 110],
    arp: [293.66, 349.23, 440, 523.25, 233.08, 293.66, 349.23, 440, 261.63, 329.63, 392, 523.25, 220, 261.63, 329.63, 440],
    pad: [
      [146.83, 220, 261.63],
      [116.54, 174.61, 233.08],
      [130.81, 196, 261.63],
      [110, 164.81, 220]
    ]
  },
  // Intense boss battle synthwave (Em - C - D - B)
  boss: {
    tempoMs: 175,
    bass: [82.41, 82.41, 98, 82.41, 65.41, 65.41, 73.42, 61.74],
    arp: [329.63, 392, 493.88, 659.25, 493.88, 392, 329.63, 293.66, 261.63, 329.63, 392, 523.25, 293.66, 369.99, 440, 493.88],
    pad: [
      [164.81, 196, 246.94],
      [130.81, 164.81, 196],
      [146.83, 185, 220],
      [123.47, 155.56, 185]
    ]
  },
  // Bright celebratory victory loop (C - G - Am - F)
  victory: {
    tempoMs: 240,
    bass: [130.81, 130.81, 98, 98, 110, 110, 87.31, 87.31],
    arp: [523.25, 659.25, 783.99, 1046.5, 392, 493.88, 587.33, 783.99, 440, 523.25, 659.25, 880, 349.23, 440, 523.25, 698.46],
    pad: [
      [261.63, 329.63, 392],
      [196, 246.94, 293.66],
      [220, 261.63, 329.63],
      [174.61, 220, 261.63]
    ]
  }
};

class SoundEngine {
  public enabled = true;
  public musicEnabled = true;

  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private currentMood: BgmMood = 'hero';
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.musicEnabled ? 0.16 : 0, this.ctx.currentTime);
      this.bgmGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Call on first user interaction to unlock Web Audio BGM cleanly
  unlockAudio() {
    const ctx = this.ensureContext();
    if (ctx && this.musicEnabled && this.bgmTimer === null) {
      this.startBgmLoop();
    }
  }

  setMusicEnabled(next: boolean) {
    this.musicEnabled = next;
    const ctx = this.ensureContext();
    if (ctx && this.bgmGain) {
      this.bgmGain.gain.cancelScheduledValues(ctx.currentTime);
      this.bgmGain.gain.setTargetAtTime(next ? 0.16 : 0, ctx.currentTime, 0.08);
    }
    if (next) {
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
  }

  setBgmMood(mood: BgmMood) {
    if (this.currentMood === mood && this.bgmTimer !== null) return;
    this.currentMood = mood;
    this.step = 0;
    if (this.musicEnabled && this.ctx && this.ctx.state === 'running') {
      this.stopBgmLoop();
      this.startBgmLoop();
    }
  }

  private stopBgmLoop() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startBgmLoop() {
    this.stopBgmLoop();
    if (!this.musicEnabled) return;
    const pattern = MOOD_PATTERNS[this.currentMood];
    this.playBgmStep();
    this.bgmTimer = window.setInterval(() => {
      this.playBgmStep();
    }, pattern.tempoMs);
  }

  private playBgmStep() {
    if (!this.musicEnabled || !this.ctx || !this.bgmGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const dest = this.bgmGain;
    const now = ctx.currentTime;
    const pattern = MOOD_PATTERNS[this.currentMood];
    const stepIdx = this.step;
    this.step = (this.step + 1) % 16;

    // 1. Soft filtered arpeggio synth
    const arpFreq = pattern.arp[stepIdx % pattern.arp.length];
    const arpOsc = ctx.createOscillator();
    const arpFilter = ctx.createBiquadFilter();
    const arpGain = ctx.createGain();
    arpOsc.type = this.currentMood === 'boss' ? 'sawtooth' : 'triangle';
    arpOsc.frequency.setValueAtTime(arpFreq, now);
    arpFilter.type = 'lowpass';
    arpFilter.frequency.setValueAtTime(this.currentMood === 'boss' ? 1400 : 1100, now);
    arpGain.gain.setValueAtTime(0.001, now);
    arpGain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    arpGain.gain.exponentialRampToValueAtTime(0.001, now + pattern.tempoMs / 1000 * 0.92);
    arpOsc.connect(arpFilter);
    arpFilter.connect(arpGain);
    arpGain.connect(dest);
    arpOsc.start(now);
    arpOsc.stop(now + pattern.tempoMs / 1000);

    // 2. Pulsing bass on even steps
    if (stepIdx % 2 === 0) {
      const bassFreq = pattern.bass[(stepIdx / 2) % pattern.bass.length];
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = this.currentMood === 'boss' ? 'sawtooth' : 'sine';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(this.currentMood === 'boss' ? 0.22 : 0.28, now + 0.015);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + (pattern.tempoMs / 1000) * 1.8);

      const bassFilter = ctx.createBiquadFilter();
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(340, now);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(dest);
      bassOsc.start(now);
      bassOsc.stop(now + (pattern.tempoMs / 1000) * 1.85);
    }

    // 3. Warm atmospheric chord pad every 4 steps
    if (stepIdx % 4 === 0) {
      const chord = pattern.pad[(stepIdx / 4) % pattern.pad.length];
      const padDur = (pattern.tempoMs / 1000) * 4.1;
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.085, now + 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, now + padDur);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + padDur + 0.04);
      });
    }
  }

  private tone(
    freq: number,
    duration = 0.14,
    type: OscillatorType = 'sine',
    gainVal = 0.09,
    delay = 0
  ) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  correct() {
    this.tone(523.25, 0.13, 'triangle', 0.08, 0);
    this.tone(659.25, 0.16, 'triangle', 0.08, 0.08);
  }

  itemDrop() {
    this.tone(587.33, 0.12, 'sine', 0.08, 0);
    this.tone(880, 0.14, 'triangle', 0.09, 0.08);
    this.tone(1174.66, 0.24, 'sine', 0.1, 0.16);
  }

  wrong() {
    this.tone(210, 0.16, 'sawtooth', 0.06, 0);
    this.tone(155, 0.24, 'sawtooth', 0.06, 0.1);
  }

  forge() {
    this.tone(392, 0.18, 'triangle', 0.08, 0);
    this.tone(523.25, 0.2, 'triangle', 0.08, 0.12);
    this.tone(659.25, 0.22, 'triangle', 0.08, 0.24);
    this.tone(783.99, 0.45, 'sine', 0.1, 0.36);
  }

  bossHit() {
    this.tone(140, 0.16, 'square', 0.07, 0);
    this.tone(440, 0.16, 'triangle', 0.09, 0.06);
    this.tone(659.25, 0.22, 'triangle', 0.09, 0.13);
    this.tone(880, 0.28, 'sine', 0.09, 0.2);
  }

  bossDamage() {
    this.tone(160, 0.18, 'sawtooth', 0.08, 0);
    this.tone(110, 0.26, 'sawtooth', 0.08, 0.1);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => this.tone(n, 0.32, 'triangle', 0.09, i * 0.11));
  }

  warp() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.34);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }
}

export const sfx = new SoundEngine();
