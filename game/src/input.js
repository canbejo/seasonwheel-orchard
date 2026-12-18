// Pointer & Keyboard Input Controller for SEASONWHEEL ORCHARD.

import {
  startGame,
  playPlayerCard,
  endPlayerTurn,
  proceedFromHarvest,
  chooseBoon,
  canPlayHandCard,
} from './state.js';
import {
  CANVAS_W,
  CANVAS_H,
  LAYOUT,
  getHandCardRects,
  getBoonChoiceRects,
} from './hud.js';

function hitRect(px, py, rect) {
  return (
    px >= rect.x &&
    px <= rect.x + rect.w &&
    py >= rect.y &&
    py <= rect.y + rect.h
  );
}

export function clientToCanvas(canvas, clientX, clientY) {
  const bounds = canvas.getBoundingClientRect();
  const scaleX = CANVAS_W / Math.max(1, bounds.width);
  const scaleY = CANVAS_H / Math.max(1, bounds.height);
  return {
    x: (clientX - bounds.left) * scaleX,
    y: (clientY - bounds.top) * scaleY,
  };
}

export function attachInput(canvas, getState, handlers) {
  const { audio, onRestart, onNewSeed } = handlers;

  const updateHover = (x, y) => {
    const state = getState();
    let pointerCursor = false;
    state.hoveredHandIndex = -1;
    state.hoveredBoonIndex = -1;

    if (state.showHelpOverlay) {
      canvas.style.cursor = 'pointer';
      return;
    }

    if (state.phase === 'start') {
      if (hitRect(x, y, LAYOUT.btnStartPlay)) pointerCursor = true;
    } else if (state.phase === 'player_turn') {
      const handRects = getHandCardRects(state.playerHand.length);
      for (let i = 0; i < handRects.length; i++) {
        if (hitRect(x, y, handRects[i])) {
          state.hoveredHandIndex = i;
          if (canPlayHandCard(state, i)) pointerCursor = true;
          break;
        }
      }
      if (
        hitRect(x, y, LAYOUT.btnEndTurn) ||
        hitRect(x, y, LAYOUT.btnMute) ||
        hitRect(x, y, LAYOUT.btnHelp) ||
        hitRect(x, y, LAYOUT.btnRestart)
      ) {
        pointerCursor = true;
      }
    } else if (state.phase === 'harvest') {
      if (hitRect(x, y, LAYOUT.btnHarvestNext)) pointerCursor = true;
    } else if (state.phase === 'boon_draft') {
      const boonRects = getBoonChoiceRects();
      for (let i = 0; i < state.boonChoices.length; i++) {
        if (hitRect(x, y, boonRects[i])) {
          state.hoveredBoonIndex = i;
          pointerCursor = true;
          break;
        }
      }
    } else if (state.phase === 'end') {
      if (hitRect(x, y, LAYOUT.btnPlayAgain) || hitRect(x, y, LAYOUT.btnNewSeed)) {
        pointerCursor = true;
      }
    }

    canvas.style.cursor = pointerCursor ? 'pointer' : 'default';
  };

  const handleClick = (x, y) => {
    const state = getState();

    if (state.showHelpOverlay) {
      state.showHelpOverlay = false;
      return;
    }

    if (state.phase === 'start') {
      if (hitRect(x, y, LAYOUT.btnStartPlay)) {
        startGame(state);
        audio.flush(state.soundQueue);
      }
      return;
    }

    if (state.phase === 'end') {
      if (hitRect(x, y, LAYOUT.btnPlayAgain)) {
        onRestart();
      } else if (hitRect(x, y, LAYOUT.btnNewSeed)) {
        onNewSeed();
      }
      return;
    }

    if (hitRect(x, y, LAYOUT.btnMute)) {
      state.muted = audio.toggleMute();
      return;
    }
    if (hitRect(x, y, LAYOUT.btnHelp)) {
      state.showHelpOverlay = !state.showHelpOverlay;
      return;
    }
    if (hitRect(x, y, LAYOUT.btnRestart)) {
      onRestart();
      return;
    }

    if (state.phase === 'harvest') {
      if (hitRect(x, y, LAYOUT.btnHarvestNext)) {
        proceedFromHarvest(state);
        audio.flush(state.soundQueue);
      }
      return;
    }

    if (state.phase === 'boon_draft') {
      const boonRects = getBoonChoiceRects();
      for (let i = 0; i < state.boonChoices.length; i++) {
        if (hitRect(x, y, boonRects[i])) {
          chooseBoon(state, i);
          audio.flush(state.soundQueue);
          return;
        }
      }
      return;
    }

    if (state.phase === 'player_turn') {
      const handRects = getHandCardRects(state.playerHand.length);
      for (let i = 0; i < handRects.length; i++) {
        if (hitRect(x, y, handRects[i])) {
          if (playPlayerCard(state, i)) {
            audio.flush(state.soundQueue);
          }
          return;
        }
      }
      if (hitRect(x, y, LAYOUT.btnEndTurn)) {
        endPlayerTurn(state);
        audio.flush(state.soundQueue);
      }
    }
  };

  const onPointerMove = (e) => {
    const pt = clientToCanvas(canvas, e.clientX, e.clientY);
    updateHover(pt.x, pt.y);
  };

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    const pt = clientToCanvas(canvas, e.clientX, e.clientY);
    handleClick(pt.x, pt.y);
    updateHover(pt.x, pt.y);
  };

  const onKeyDown = (e) => {
    const state = getState();
    const key = e.key;

    if (key === 'Escape' && state.showHelpOverlay) {
      state.showHelpOverlay = false;
      return;
    }

    if (key === 'm' || key === 'M') {
      state.muted = audio.toggleMute();
      return;
    }

    if (key === '?' || key === 'h' || key === 'H') {
      if (state.phase !== 'start' && state.phase !== 'end') {
        state.showHelpOverlay = !state.showHelpOverlay;
      }
      return;
    }

    if (key === 'r' || key === 'R') {
      onRestart();
      return;
    }

    if (state.phase === 'start') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        startGame(state);
        audio.flush(state.soundQueue);
      }
      return;
    }

    if (state.phase === 'end') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        onRestart();
      } else if (key === 'n' || key === 'N') {
        onNewSeed();
      }
      return;
    }

    if (state.phase === 'harvest') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        proceedFromHarvest(state);
        audio.flush(state.soundQueue);
      }
      return;
    }

    if (state.phase === 'boon_draft') {
      if (key === '1' || key === '2' || key === '3') {
        const idx = Number.parseInt(key, 10) - 1;
        chooseBoon(state, idx);
        audio.flush(state.soundQueue);
      }
      return;
    }

    if (state.phase === 'player_turn') {
      if (key >= '1' && key <= '6') {
        const idx = Number.parseInt(key, 10) - 1;
        if (playPlayerCard(state, idx)) {
          audio.flush(state.soundQueue);
        }
        return;
      }
      if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        endPlayerTurn(state);
        audio.flush(state.soundQueue);
      }
    }
  };

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);

  return () => {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('keydown', onKeyDown);
  };
}
