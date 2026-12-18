/**
 * Mouse & Keyboard input controller mapped cleanly to logical 1280x800 canvas coordinates.
 */

import {
  endPlayerTurn,
  pickBoon,
  playPlayerCard,
  proceedAfterHarvest,
  startGameFromTitle,
} from './state.js';

export function createInputController(canvas, getState, ui, actions) {
  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: -1, y: -1 };
    return {
      x: ((clientX - rect.left) / rect.width) * 1280,
      y: ((clientY - rect.top) / rect.height) * 800,
    };
  }

  function hitTest(x, y) {
    // Check in reverse order so top-most overlays / buttons take priority
    for (let i = ui.hitboxes.length - 1; i >= 0; i--) {
      const box = ui.hitboxes[i];
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        return box;
      }
    }
    return null;
  }

  function onPointerMove(e) {
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    const box = hitTest(x, y);
    ui.hoverHandIndex = null;
    ui.hoverBoonIndex = null;
    ui.tooltip = null;

    if (!box) {
      canvas.style.cursor = 'default';
      return;
    }

    if (box.type === 'hand_card') {
      ui.hoverHandIndex = box.index;
      canvas.style.cursor = 'pointer';
      const card = getState().player.hand[box.index];
      if (card) {
        ui.tooltip = {
          title: `${card.name} (${card.suit} · ${card.cost} Sap)`,
          body: `${card.flavor} Base ${card.base}${card.effect ? ` · ${card.effect.label}` : ''}.`,
          x,
          y,
        };
      }
    } else if (box.type === 'pick_boon') {
      ui.hoverBoonIndex = box.index;
      canvas.style.cursor = 'pointer';
    } else if (box.type === 'combo_tooltip') {
      canvas.style.cursor = 'help';
      ui.tooltip = {
        title: `${box.combo.name} (+${box.combo.points} pts · ${box.combo.status.toUpperCase()})`,
        body: box.combo.description,
        x,
        y,
      };
    } else if (box.type === 'boon_tooltip') {
      canvas.style.cursor = 'help';
      ui.tooltip = {
        title: `${box.boon.name} (${box.boon.shortRule})`,
        body: box.boon.description,
        x,
        y,
      };
    } else {
      canvas.style.cursor = 'pointer';
    }
  }

  function onPointerLeave() {
    ui.hoverHandIndex = null;
    ui.hoverBoonIndex = null;
    ui.tooltip = null;
  }

  function onClick(e) {
    const state = getState();
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    const box = hitTest(x, y);
    if (!box) return;

    if (ui.showHelp) {
      if (box.type === 'close_help' || box.type === 'btn_help') {
        ui.showHelp = false;
      }
      return;
    }

    switch (box.type) {
      case 'btn_help':
        ui.showHelp = !ui.showHelp;
        break;
      case 'btn_mute':
        actions.toggleMute();
        break;
      case 'btn_restart':
      case 'restart_same':
        actions.restartSeed(state.seed);
        break;
      case 'next_seed':
        actions.restartSeed(state.seed + 1);
        break;
      case 'start_game':
        startGameFromTitle(state);
        actions.flushEvents();
        break;
      case 'hand_card':
        playPlayerCard(state, box.index);
        actions.flushEvents();
        break;
      case 'end_turn':
        endPlayerTurn(state);
        actions.flushEvents();
        actions.checkPersist();
        break;
      case 'harvest_continue':
        proceedAfterHarvest(state);
        break;
      case 'pick_boon':
        pickBoon(state, box.index);
        actions.flushEvents();
        break;
      default:
        break;
    }
  }

  function onKeyDown(e) {
    const state = getState();
    const key = e.key;

    if (key === '?' || key === '/' || key === 'h' || key === 'H') {
      e.preventDefault();
      ui.showHelp = !ui.showHelp;
      return;
    }
    if (key === 'Escape' && ui.showHelp) {
      e.preventDefault();
      ui.showHelp = false;
      return;
    }
    if (ui.showHelp) return;

    if (key === 'm' || key === 'M') {
      e.preventDefault();
      actions.toggleMute();
      return;
    }
    if (key === 'r' || key === 'R') {
      e.preventDefault();
      actions.restartSeed(state.seed);
      return;
    }
    if ((key === 'n' || key === 'N') && (state.phase === 'WIN' || state.phase === 'LOSS')) {
      e.preventDefault();
      actions.restartSeed(state.seed + 1);
      return;
    }

    if (key >= '1' && key <= '6') {
      const idx = Number(key) - 1;
      if (state.phase === 'PLAY') {
        e.preventDefault();
        playPlayerCard(state, idx);
        actions.flushEvents();
      } else if (state.phase === 'BOON_DRAFT' && idx < 3) {
        e.preventDefault();
        pickBoon(state, idx);
        actions.flushEvents();
      }
      return;
    }

    if (key === ' ' || key === 'Enter') {
      e.preventDefault();
      if (state.phase === 'START') {
        startGameFromTitle(state);
        actions.flushEvents();
      } else if (state.phase === 'PLAY') {
        endPlayerTurn(state);
        actions.flushEvents();
        actions.checkPersist();
      } else if (state.phase === 'HARVEST') {
        proceedAfterHarvest(state);
      } else if (state.phase === 'WIN' || state.phase === 'LOSS') {
        actions.restartSeed(state.seed);
      }
    }
  }

  canvas.addEventListener('mousemove', onPointerMove);
  canvas.addEventListener('mouseleave', onPointerLeave);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  return () => {
    canvas.removeEventListener('mousemove', onPointerMove);
    canvas.removeEventListener('mouseleave', onPointerLeave);
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKeyDown);
  };
}
