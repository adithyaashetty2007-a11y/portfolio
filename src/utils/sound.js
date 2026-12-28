// Lightweight procedural Web Audio synthesizer — strictly muted by default
class RooftopSound {
  constructor() {
    this.ctx = null;
    this.muted = true;
    this.userMuted = false;
    this.rainNode = null;
    this.rainGain = null;
    this.meowAudio = null;
  }

  toggle(rainWanted = true) {
    this.muted = !this.muted;
    this.userMuted = this.muted;
    if (!this.muted) {
      this.ensure();
      if (rainWanted) this.startRain();
      this.beep(520, 0.06, 'sine', 0.05);
    } else {
      this.stopRain();
    }
    return this.muted;
  }

  setRain(active) {
    if (this.muted || !active) {
      this.stopRain();
    } else {
      this.startRain();
    }
  }

  ensure(forceGesture = false) {
    if (this.muted && !(forceGesture && !this.userMuted)) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  startRain() {
    const ctx = this.ensure();
    if (!ctx || this.rainNode) return;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.04 * w) / 1.04;
      d[i] = last * 2.1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 1050;
    flt.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0.045;
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start();
    this.rainNode = src;
    this.rainGain = g;
  }

  stopRain() {
    if (this.rainNode) {
      try { this.rainNode.stop(); } catch {}
      this.rainNode.disconnect();
      this.rainNode = null;
    }
    if (this.rainGain) {
      this.rainGain.disconnect();
      this.rainGain = null;
    }
  }

  beep(freq = 440, dur = 0.08, type = 'triangle', vol = 0.05) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.01);
  }

  jump() {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
    g.gain.setValueAtTime(0.05, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  }

  gem(step = 0) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    this.beep(scale[step % scale.length], 0.15, 'triangle', 0.06);
  }

  // Exact real recorded cat meow (CC0 WAV in public/cat-meow.wav); falls back to synth if blocked
  meow() {
    if (this.userMuted) return;
    try {
      if (!this.meowAudio) {
        this.meowAudio = new Audio('./cat-meow.wav');
        this.meowAudio.preload = 'auto';
        this.meowAudio.volume = 0.85;
      }
      this.meowAudio.currentTime = 0;
      const p = this.meowAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => this.meowSynth());
      }
      return;
    } catch {
      this.meowSynth();
    }
  }

  meowSynth() {
    const ctx = this.ensure(true);
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = 0.94 + Math.random() * 0.14;
    const dur = 0.5;

    // Vocal chord fundamental (rich sawtooth) + subtle gentle pitch vibrato
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(460 * scale, now);
    osc.frequency.exponentialRampToValueAtTime(790 * scale, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(860 * scale, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(590 * scale, now + 0.36);
    osc.frequency.exponentialRampToValueAtTime(410 * scale, now + dur);

    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.value = 6.2;
    vibGain.gain.value = 14;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    // Sweeping formant filter ("ee" -> "aa" -> "oo") for authentic feline sound
    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.value = 3.2;
    formant.frequency.setValueAtTime(1750, now);
    formant.frequency.exponentialRampToValueAtTime(1250, now + 0.22);
    formant.frequency.exponentialRampToValueAtTime(680, now + dur);

    // Warm fundamental reinforcement
    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(460 * scale, now);
    sub.frequency.exponentialRampToValueAtTime(790 * scale, now + 0.1);
    sub.frequency.exponentialRampToValueAtTime(860 * scale, now + 0.2);
    sub.frequency.exponentialRampToValueAtTime(410 * scale, now + dur);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.075, now + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.18, now + 0.06);
    master.gain.setValueAtTime(0.15, now + 0.22);
    master.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.03);

    osc.connect(formant);
    formant.connect(master);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    master.connect(ctx.destination);

    osc.start(now);
    sub.start(now);
    vib.start(now);
    osc.stop(now + dur + 0.05);
    sub.stop(now + dur + 0.05);
    vib.stop(now + dur + 0.05);
  }

  unlock() {
    [523.25, 659.25, 783.99].forEach((f, i) => {
      setTimeout(() => this.beep(f, 0.16, 'triangle', 0.055), i * 80);
    });
  }

  victory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      setTimeout(() => this.beep(f, 0.26, 'triangle', 0.065), i * 100);
    });
  }

  firework() {
    this.beep(260 + Math.random() * 240, 0.14, 'sawtooth', 0.025);
    setTimeout(() => this.beep(680 + Math.random() * 300, 0.12, 'triangle', 0.03), 60);
  }

  knock() {
    [0, 150, 300].forEach((delay) => {
      setTimeout(() => this.beep(155 + Math.random() * 22, 0.075, 'triangle', 0.085), delay);
    });
  }

  cash() {
    this.beep(987.77, 0.09, 'triangle', 0.055);
    setTimeout(() => this.beep(1318.51, 0.18, 'triangle', 0.06), 75);
  }

  dispense() {
    this.beep(180, 0.08, 'square', 0.03);
    setTimeout(() => this.beep(120, 0.11, 'triangle', 0.055), 110);
    setTimeout(() => this.beep(660, 0.14, 'sine', 0.05), 240);
  }

  nom() {
    this.beep(420, 0.07, 'sine', 0.045);
    setTimeout(() => this.beep(560, 0.09, 'sine', 0.05), 90);
  }

  doorOpen() {
    this.beep(240, 0.09, 'triangle', 0.045);
    setTimeout(() => this.beep(310, 0.14, 'sine', 0.038), 90);
  }

  yawn() {
    [392, 349.23, 293.66].forEach((f, i) => {
      setTimeout(() => this.beep(f, 0.24, 'sine', 0.045), i * 160);
    });
  }

  lullaby() {
    [523.25, 493.88, 392.0, 329.63, 261.63].forEach((f, i) => {
      setTimeout(() => this.beep(f, 0.34, 'sine', 0.045), i * 180);
    });
  }
}

export const sound = new RooftopSound();
