// 100% Procedural Web Audio API Sound Effects & Pastoral Background Music

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private musicEnabled: boolean = false;
  private musicTimer: number | null = null;
  private stepIndex: number = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public startMusic() {
    this.musicEnabled = true;
    if (!this.muted) {
      this.startMusicLoop();
    }
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || this.muted) return;
    // Gentle cheerful Indonesian pentatonic-inspired acoustic chime melody (C5-D5-E5-G5-A5)
    const melody = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33];
    const bass = [261.63, 196.0, 220.0, 196.0];

    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const noteFreq = melody[this.stepIndex % melody.length];
      this.playTone(noteFreq, 'triangle', 0.032, 0.38, now);

      if (this.stepIndex % 2 === 0) {
        const bassFreq = bass[Math.floor(this.stepIndex / 2) % bass.length];
        this.playTone(bassFreq, 'sine', 0.025, 0.55, now);
      }

      this.stepIndex = (this.stepIndex + 1) % 16;
    }, 520);
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    volume: number,
    duration: number,
    startTime?: number
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = startTime ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(620, 'sine', 0.08, 0.07);
  }

  public playBlockSelect() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(440, 'triangle', 0.1, 0.09, now);
    this.playTone(660, 'sine', 0.08, 0.11, now + 0.04);
  }

  public playCollect() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(587.33, 'triangle', 0.12, 0.14, now);
    this.playTone(880.0, 'triangle', 0.12, 0.16, now + 0.07);
    this.playTone(1174.66, 'sine', 0.1, 0.25, now + 0.14);
  }

  public playJump() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playCorrect() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.playTone(freq, 'triangle', 0.12, 0.22, now + i * 0.07);
    });
  }

  public playWrong() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(220, 'sawtooth', 0.08, 0.16, now);
    this.playTone(165, 'sawtooth', 0.08, 0.26, now + 0.12);
  }

  public playLevelUp() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      this.playTone(freq, 'triangle', 0.13, 0.28, now + i * 0.09);
    });
  }

  public playNpcGreet() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(493.88, 'sine', 0.08, 0.12, now);
    this.playTone(659.25, 'sine', 0.08, 0.16, now + 0.08);
  }
}

export const soundEngine = new ProceduralAudioEngine();
