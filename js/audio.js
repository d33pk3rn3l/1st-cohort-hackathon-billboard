// Procedural Web Audio API synthesizer — zero external audio files, muted by default.

class RetroAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      const ctx = this.ensureContext();
      if (ctx) this.coin();
    }
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  _tone(freq, startOffset, duration, type = 'square', gainPeak = 0.09, freqEnd = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  _noise(startOffset, duration, gainPeak = 0.08, cutoff = 1200, filterType = 'lowpass') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(cutoff, ctx.currentTime + startOffset);

    const gain = ctx.createGain();
    const t0 = ctx.currentTime + startOffset;
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(t0);
    source.stop(t0 + duration + 0.02);
  }

  coin() {
    this._tone(988, 0, 0.08, 'square', 0.06);
    this._tone(1319, 0.07, 0.18, 'square', 0.06);
  }

  chaChing() {
    this._tone(1046, 0, 0.07, 'triangle', 0.12);
    this._tone(1318, 0.06, 0.07, 'triangle', 0.12);
    this._tone(1568, 0.12, 0.09, 'triangle', 0.12);
    this._tone(2093, 0.18, 0.36, 'sine', 0.11);
    this._noise(0.16, 0.18, 0.05, 5000, 'highpass');
  }

  jump() {
    this._tone(240, 0, 0.12, 'square', 0.05, 620);
  }

  thud() {
    this._tone(140, 0, 0.13, 'triangle', 0.14, 48);
    this._noise(0, 0.08, 0.06, 420, 'lowpass');
  }

  perfect() {
    this._tone(523, 0, 0.09, 'square', 0.07);
    this._tone(659, 0.06, 0.09, 'square', 0.07);
    this._tone(784, 0.12, 0.11, 'square', 0.08);
    this._tone(1046, 0.18, 0.28, 'triangle', 0.11);
  }

  launch() {
    this._noise(0, 1.35, 0.16, 950, 'bandpass');
    this._tone(90, 0, 0.9, 'sawtooth', 0.09, 320);
    this._tone(180, 0.35, 0.85, 'triangle', 0.06, 540);
  }

  airhorn() {
    const notes = [349, 440, 523, 523.8];
    for (const f of notes) {
      this._tone(f, 0, 0.14, 'sawtooth', 0.04);
      this._tone(f, 0.17, 0.14, 'sawtooth', 0.04);
      this._tone(f, 0.34, 0.45, 'sawtooth', 0.045);
    }
  }

  cowbell() {
    this._tone(540, 0, 0.24, 'square', 0.08);
    this._tone(800, 0, 0.24, 'square', 0.07);
    this._tone(540, 0.26, 0.24, 'square', 0.08);
    this._tone(800, 0.26, 0.24, 'square', 0.07);
  }

  tonyCrack() {
    this._noise(0, 0.04, 0.14, 4200, 'highpass');
    this._noise(0.05, 0.26, 0.08, 6500, 'bandpass');
    this._tone(760, 0.02, 0.07, 'triangle', 0.05, 1180);
  }

  boing() {
    this._tone(180, 0, 0.28, 'sine', 0.12, 520);
    this._tone(520, 0.14, 0.22, 'sine', 0.07, 260);
  }

  bonk() {
    this._tone(210, 0, 0.12, 'sawtooth', 0.09, 95);
    this._tone(110, 0.08, 0.16, 'square', 0.07, 62);
  }
}

export const audio = new RetroAudio();
