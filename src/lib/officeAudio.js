// Lightweight Web Audio API synthesizer for ambient focus tone & UI feedback.
// Zero external audio assets required; safe no-op in SSR/Node tests.

class OfficeAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.ambientTimer = null;
    this.ambGain = null;
    this.ambOsc1 = null;
    this.ambOsc2 = null;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(nextEnabled) {
    this.enabled = Boolean(nextEnabled);
    if (!this.enabled) {
      this.stopAmbient();
      return false;
    }
    this.startAmbient();
    this.playChime('toggle');
    return true;
  }

  startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || this.ambOsc1) return;

    try {
      const gain = ctx.createGain();
      gain.gain.value = 0.015;
      gain.connect(ctx.destination);

      // Soft warm lo-fi fifth drone (110Hz + 165Hz) with gentle lowpass
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      filter.connect(gain);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 110;
      osc1.connect(filter);
      osc1.start();

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 164.81;
      const g2 = ctx.createGain();
      g2.gain.value = 0.35;
      osc2.connect(g2);
      g2.connect(filter);
      osc2.start();

      this.ambGain = gain;
      this.ambOsc1 = osc1;
      this.ambOsc2 = osc2;

      // Subtle random keyboard click / office life pulse
      this.ambientTimer = window.setInterval(() => {
        if (this.enabled && Math.random() < 0.45) {
          this.playSoftTick();
        }
      }, 2100);
    } catch {
      // Ignore autoplay errors
    }
  }

  stopAmbient() {
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    try {
      this.ambOsc1?.stop();
      this.ambOsc2?.stop();
      this.ambGain?.disconnect();
    } catch {
      // ignore
    }
    this.ambOsc1 = null;
    this.ambOsc2 = null;
    this.ambGain = null;
  }

  playSoftTick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640 + Math.random() * 240, now);
      gain.gain.setValueAtTime(0.008, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // ignore
    }
  }

  playChime(kind = 'action') {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes =
        kind === 'sprint'
          ? [523.25, 659.25, 783.99]
          : kind === 'board'
            ? [440, 554.37]
            : [587.33, 739.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.03, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.17);
      });
    } catch {
      // ignore
    }
  }
}

export const officeAudio = new OfficeAudioEngine();
