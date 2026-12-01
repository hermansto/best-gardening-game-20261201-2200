// Ember Garden — keyboard and mouse input: where the pointer is, which bed
// it hovers, and what a click or a key does. One job: turn events into
// actions on the state.

import { CROP_KEYS, WELL } from './config.js';
import { bedAt, clearWeed, harvestBed, plantSeed, refillWater, shooPest, waterBed } from './state.js';
import { soundError, soundHarvest, soundPlant, soundWater } from './audio.js';

export function makeUi() {
  return { mouseX: 640, mouseY: 360, mouseInside: false, hoverBed: null, watering: false, lastSeason: 0 };
}

function inWell(x, y) {
  const dx = x - WELL.x;
  const dy = y - WELL.y;
  return dx * dx + dy * dy <= (WELL.r + 10) * (WELL.r + 10);
}

function actOnBed(state, bed, ui) {
  if (bed.weed) return clearWeed(state, bed);
  if (bed.pest) return shooPest(state, bed);
  if (!bed.crop) {
    const ok = plantSeed(state, bed);
    if (ok) soundPlant(); else soundError();
    return ok;
  }
  if (bed.ready) {
    const ok = harvestBed(state, bed);
    if (ok) soundHarvest(); else soundError();
    return ok;
  }
  const ok = waterBed(state, bed);
  if (ok) { soundWater(); ui.watering = true; setTimeout(() => { ui.watering = false; }, 350); }
  else soundError();
  return ok;
}

export function bindInput(canvas, state, ui, onRestart) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    ui.mouseX = p.x;
    ui.mouseY = p.y;
    ui.mouseInside = true;
    ui.hoverBed = bedAt(state, p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => { ui.mouseInside = false; ui.hoverBed = null; });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    if (inWell(p.x, p.y)) {
      const ok = refillWater(state);
      if (ok) soundWater(); else soundError();
      return;
    }
    const bed = bedAt(state, p.x, p.y);
    if (bed) actOnBed(state, bed, ui);
  });

  window.addEventListener('keydown', (e) => {
    const digit = ['1', '2', '3', '4'].indexOf(e.key);
    if (digit >= 0) {
      state.selectedCrop = CROP_KEYS[digit];
      state.tool = 'seed';
      return;
    }
    if (e.key === ' ' && ui.hoverBed) {
      e.preventDefault();
      const ok = waterBed(state, ui.hoverBed);
      if (ok) { soundWater(); ui.watering = true; setTimeout(() => { ui.watering = false; }, 350); }
      else soundError();
      return;
    }
    if (e.key === 'Enter' && ui.hoverBed) { actOnBed(state, ui.hoverBed, ui); return; }
    if (e.key === 'r' || e.key === 'R') {
      if (state.dayOver) onRestart();
      else refillWater(state);
    }
    if (e.key === 'Enter' && state.dayOver) onRestart();
  });
}
