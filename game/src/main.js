// SEASONWHEEL ORCHARD — Entry Point & Fixed-Timestep Loop.

import { normalizeSeed } from './rng.js';
import {
  createGameState,
  stepState,
  startGame,
  playPlayerCard,
  endPlayerTurn,
  proceedFromHarvest,
  chooseBoon,
} from './state.js';
import { renderGame } from './render.js';
import { CANVAS_W, CANVAS_H } from './hud.js';
import { OrchardAudio } from './audio.js';
import { attachInput } from './input.js';
import { buildShotState } from './shot-presets.js';

const FIXED_DT = 1 / 60;

function parseUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const seedRaw = params.get('seed');
  const shot = params.get('shot');
  return {
    seed: normalizeSeed(seedRaw ?? 1),
    shot: shot ? shot.trim().toLowerCase() : null,
  };
}

function init() {
  const canvas = document.getElementById('orchard-canvas');
  if (!canvas) return;

  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { seed, shot } = parseUrlParams();
  const audio = new OrchardAudio();

  let currentSeed = seed;
  let state = shot ? buildShotState(shot, currentSeed) : null;
  const isShotMode = Boolean(state);

  if (!state) {
    state = createGameState(currentSeed, { startImmediately: false });
  }

  const restartMatch = (newSeed = currentSeed) => {
    currentSeed = normalizeSeed(newSeed);
    const prevMuted = state.muted;
    state = createGameState(currentSeed, { startImmediately: true });
    state.muted = prevMuted;
    audio.setMuted(prevMuted);
  };

  window.__SEASONWHEEL__ = {
    getState: () => state,
    isShotMode,
    renderOnce: () => renderGame(ctx, state),
    actions: {
      start: () => startGame(state),
      playCard: (idx) => playPlayerCard(state, idx),
      endTurn: () => endPlayerTurn(state),
      proceedHarvest: () => proceedFromHarvest(state),
      chooseBoon: (idx) => chooseBoon(state, idx),
      restart: (s) => restartMatch(s ?? currentSeed),
    },
  };

  if (isShotMode) {
    renderGame(ctx, state);
    document.documentElement.dataset.shotReady = shot;
    return;
  }

  attachInput(canvas, () => state, {
    audio,
    onRestart: () => restartMatch(currentSeed),
    onNewSeed: () => restartMatch(currentSeed + 1),
  });

  let lastFrameMs = null;
  let accumulator = 0;

  const tick = (nowMs) => {
    if (lastFrameMs === null) {
      lastFrameMs = nowMs;
    }
    const rawDelta = Math.min(0.1, Math.max(0, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    accumulator += rawDelta;

    while (accumulator >= FIXED_DT) {
      stepState(state, FIXED_DT);
      accumulator -= FIXED_DT;
    }

    audio.flush(state.soundQueue);
    renderGame(ctx, state);
    window.requestAnimationFrame(tick);
  };

  renderGame(ctx, state);
  window.requestAnimationFrame(tick);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
