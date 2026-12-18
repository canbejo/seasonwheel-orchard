/**
 * Browser entry point for Seasonwheel Orchard.
 * Fixed 1/60 timestep loop, URL ?seed= and ?shot= support, localStorage best score.
 */

import { parseSeed } from './rng.js';
import {
  createMatch,
  drainEvents,
  getMatchTotalScore,
  serializeSnapshot,
  stepAnimationState,
} from './state.js';
import { createAudioManager } from './audio.js';
import { createInputController } from './input.js';
import { renderFrame } from './render.js';
import { createShotState } from './shot-presets.js';

const BEST_SCORE_KEY = 'seasonwheel_orchard_best_v1';
const FIXED_DT = 1 / 60;

function loadBestScore() {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const val = Number(raw);
    return Number.isFinite(val) && val > 0 ? Math.trunc(val) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    const current = loadBestScore();
    if (score > current) {
      window.localStorage.setItem(BEST_SCORE_KEY, String(score));
      return score;
    }
    return current;
  } catch {
    return score;
  }
}

function boot() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const params = new URLSearchParams(window.location.search);
  const seed = parseSeed(params.get('seed'));
  const shot = (params.get('shot') || '').trim().toLowerCase();

  let state = shot ? createShotState(shot, seed) : createMatch(seed, { startPhase: 'START' });

  const audio = createAudioManager();
  const ui = {
    hoverHandIndex: null,
    hoverBoonIndex: null,
    showHelp: false,
    muted: audio.isMuted(),
    bestScore: loadBestScore(),
    tooltip: null,
    hitboxes: [],
  };

  if (state.phase === 'WIN' || state.phase === 'LOSS') {
    ui.bestScore = saveBestScore(getMatchTotalScore(state));
  }

  function flushEvents() {
    const events = drainEvents(state);
    audio.handleEvents(events);
  }

  function checkPersist() {
    if (state.phase === 'WIN' || state.phase === 'LOSS') {
      ui.bestScore = saveBestScore(getMatchTotalScore(state));
    }
  }

  function restartSeed(newSeed) {
    state = createMatch(newSeed, { startPhase: 'PLAY' });
    ui.hoverHandIndex = null;
    ui.hoverBoonIndex = null;
    ui.tooltip = null;
    ui.showHelp = false;
    flushEvents();
  }

  function toggleMute() {
    ui.muted = audio.toggleMute();
  }

  createInputController(canvas, () => state, ui, {
    flushEvents,
    checkPersist,
    restartSeed,
    toggleMute,
  });

  // Expose read-only inspection API for automated verification
  window.__SEASONWHEEL__ = {
    getSnapshot: () => serializeSnapshot(state),
    getSeed: () => state.seed,
    getPhase: () => state.phase,
    getBestScore: () => ui.bestScore,
  };

  let lastTimestamp = null;
  let accumulator = 0;
  let elapsedSec = 0;

  function frame(timestamp) {
    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
    }
    const deltaSec = Math.min(0.1, Math.max(0, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;
    accumulator += deltaSec;

    while (accumulator >= FIXED_DT) {
      stepAnimationState(state, FIXED_DT);
      elapsedSec += FIXED_DT;
      accumulator -= FIXED_DT;
    }

    renderFrame(ctx, state, ui, elapsedSec);
    window.requestAnimationFrame(frame);
  }

  // Render an immediate initial frame synchronously before rAF ticks
  renderFrame(ctx, state, ui, 0);
  window.requestAnimationFrame(frame);
}

boot();
