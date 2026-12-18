/**
 * Local procedural WebAudio synthesizer for Seasonwheel Orchard.
 * Zero external audio files, zero Date.now usage.
 */

const MUTE_KEY = 'seasonwheel_orchard_muted_v1';

const SUIT_BASE_FREQ = {
  Bloom: 523.25, // C5
  Sun: 587.33,   // D5
  Rain: 440.0,   // A4
  Frost: 659.25, // E5
};

export function createAudioManager() {
  let ctx = null;
  let muted = false;

  try {
    muted = window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    muted = false;
  }

  function ensureContext() {
    if (muted || typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        ctx = new AudioCtor();
      } catch {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', gainPeak = 0.08, delay = 0, slideTo = null) {
    const audio = ensureContext();
    if (!audio || muted) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playCard(suit) {
    const base = SUIT_BASE_FREQ[suit] || 493.88;
    tone(base * 0.5, 0.09, 'triangle', 0.09, 0, base * 0.75);
    tone(base, 0.16, 'sine', 0.07, 0.04);
  }

  function playWheelTurn(suit) {
    const base = SUIT_BASE_FREQ[suit] || 523.25;
    for (let i = 0; i < 4; i++) {
      tone(220 + i * 45, 0.035, 'square', 0.025, i * 0.04);
    }
    tone(base * 1.25, 0.24, 'triangle', 0.06, 0.14);
  }

  function playReprice() {
    tone(659.25, 0.12, 'sine', 0.045, 0.06);
    tone(783.99, 0.14, 'sine', 0.045, 0.12);
  }

  function playHarvest(won) {
    if (won) {
      tone(523.25, 0.18, 'triangle', 0.08, 0);
      tone(659.25, 0.18, 'triangle', 0.08, 0.09);
      tone(783.99, 0.24, 'triangle', 0.09, 0.18);
      tone(1046.5, 0.36, 'sine', 0.08, 0.28);
    } else {
      tone(392.0, 0.2, 'triangle', 0.07, 0);
      tone(349.23, 0.24, 'triangle', 0.07, 0.12);
      tone(293.66, 0.32, 'sine', 0.06, 0.24);
    }
  }

  function playBoon() {
    tone(587.33, 0.14, 'sine', 0.07, 0);
    tone(880.0, 0.22, 'sine', 0.07, 0.08);
  }

  function playBlocked() {
    tone(140, 0.12, 'sawtooth', 0.05, 0, 95);
  }

  function handleEvents(events) {
    for (const ev of events) {
      if (ev.type === 'play_card') playCard(ev.suit);
      else if (ev.type === 'wheel_turn') playWheelTurn(ev.suit);
      else if (ev.type === 'reprice') playReprice();
      else if (ev.type === 'harvest') playHarvest(ev.won);
      else if (ev.type === 'boon') playBoon();
      else if (ev.type === 'blocked') playBlocked();
      else if (ev.type === 'start') playBoon();
    }
  }

  function toggleMute() {
    muted = !muted;
    try {
      window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // ignore storage failure
    }
    return muted;
  }

  return {
    isMuted: () => muted,
    toggleMute,
    handleEvents,
    playBlocked,
    playBoon,
  };
}
