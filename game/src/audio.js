// Local WebAudio Procedural Sound Synthesizer — zero external audio assets.

export class OrchardAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  flush(soundQueue) {
    if (!soundQueue || soundQueue.length === 0) return;
    const items = soundQueue.splice(0, soundQueue.length);
    if (this.muted) return;
    for (const id of items) {
      this.play(id);
    }
  }

  play(soundId) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (soundId) {
      case 'card_play':
        this._tone(ctx, now, 220, 140, 0.09, 'triangle', 0.16);
        this._tone(ctx, now + 0.02, 520, 480, 0.06, 'sine', 0.08);
        break;
      case 'wheel_turn':
        for (let i = 0; i < 4; i++) {
          this._tone(ctx, now + i * 0.045, 310 + i * 55, 220 + i * 40, 0.038, 'square', 0.05);
        }
        this._tone(ctx, now + 0.16, 392, 523.25, 0.22, 'triangle', 0.13);
        break;
      case 'wheel_pulse':
        this._tone(ctx, now, 440, 554.37, 0.16, 'sine', 0.1);
        break;
      case 'reprice_up':
        this._tone(ctx, now + 0.08, 523.25, 659.25, 0.14, 'sine', 0.11);
        this._tone(ctx, now + 0.15, 659.25, 783.99, 0.18, 'sine', 0.1);
        break;
      case 'denied':
        this._tone(ctx, now, 180, 120, 0.14, 'square', 0.07);
        this._tone(ctx, now + 0.1, 160, 110, 0.16, 'square', 0.07);
        break;
      case 'reprice_down':
        this._tone(ctx, now + 0.08, 392, 311.13, 0.16, 'triangle', 0.1);
        break;
      case 'harvest_win':
        this._chord(ctx, now, [392.0, 493.88, 587.33, 783.99], 0.45, 'triangle', 0.11);
        break;
      case 'harvest_lose':
        this._chord(ctx, now, [329.63, 311.13, 246.94], 0.4, 'sawtooth', 0.06);
        break;
      case 'boon_pick':
        this._tone(ctx, now, 523.25, 659.25, 0.15, 'sine', 0.12);
        this._tone(ctx, now + 0.09, 659.25, 1046.5, 0.26, 'triangle', 0.12);
        break;
      case 'match_win':
        this._chord(ctx, now, [261.63, 329.63, 392.0, 523.25], 0.5, 'triangle', 0.11);
        this._chord(ctx, now + 0.28, [392.0, 493.88, 587.33, 783.99], 0.7, 'sine', 0.12);
        break;
      case 'match_lose':
        this._chord(ctx, now, [293.66, 261.63, 220.0], 0.55, 'triangle', 0.09);
        break;
      default:
        break;
    }
  }

  _tone(ctx, startTime, startFreq, endFreq, duration, type, gainPeak) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  _chord(ctx, startTime, freqs, duration, type, gainPerVoice) {
    for (let i = 0; i < freqs.length; i++) {
      this._tone(ctx, startTime + i * 0.055, freqs[i], freqs[i], duration, type, gainPerVoice);
    }
  }
}
