// Ember Garden — screenshot scenes: fixed, deterministic states of the real
// game, one per shot, so every screenshot shows beds at several growth
// stages, the watering can in hand, the seed/harvest inventory and the
// season calendar. ?shot=planting|watering|harvest (and ?seed= for variety).

import { CROPS, CROP_KEYS } from './config.js';

// Stage layouts, row-major over the 12 beds: 0 sprout, 1 growing, 2 blooming, 3 ripe.
const LAYOUTS = {
  planting: {
    time: 3, coins: 6, water: 82,
    seeds: { tomato: 4, pumpkin: 3, moonberry: 5, carrot: 3 },
    harvest: { tomato: 0, pumpkin: 0, moonberry: 1, carrot: 0 },
    crops: ['tomato', 'pumpkin', 'moonberry', 'carrot', 'tomato', 'moonberry', 'pumpkin', 'carrot', 'tomato', 'pumpkin', 'moonberry', 'carrot'],
    stages: [0, 0, 1, 1, 1, 2, 0, 1, 2, 3, 1, 0],
    message: 'Plant a seed! Click a bed, then water it.',
  },
  watering: {
    time: 31, coins: 34, water: 64,
    seeds: { tomato: 2, pumpkin: 2, moonberry: 3, carrot: 2 },
    harvest: { tomato: 2, pumpkin: 1, moonberry: 1, carrot: 0 },
    crops: ['tomato', 'pumpkin', 'moonberry', 'carrot', 'tomato', 'moonberry', 'pumpkin', 'carrot', 'tomato', 'pumpkin', 'moonberry', 'carrot'],
    stages: [1, 2, 2, 3, 2, 3, 1, 2, 3, 2, 1, 2],
    weedBed: 6,
    message: 'Watered crops grow fast — keep the can full!',
  },
  harvest: {
    time: 56, coins: 86, water: 45,
    seeds: { tomato: 1, pumpkin: 1, moonberry: 2, carrot: 1 },
    harvest: { tomato: 5, pumpkin: 3, moonberry: 4, carrot: 2 },
    crops: ['tomato', 'pumpkin', 'moonberry', 'carrot', 'tomato', 'moonberry', 'pumpkin', 'carrot', 'tomato', 'pumpkin', 'moonberry', 'carrot'],
    stages: [3, 3, 2, 3, 3, 2, 3, 3, 2, 3, 3, 2],
    message: 'Ripe crops glow — click them to harvest!',
  },
};

function progressFor(stage) {
  return [0.08, 0.45, 0.8, 1][stage];
}

export function applyShot(state, ui, name) {
  const layout = LAYOUTS[name];
  if (!layout) return false;
  state.time = layout.time;
  state.coins = layout.coins;
  state.water = layout.water;
  state.seeds = { ...layout.seeds };
  state.harvest = { ...layout.harvest };
  state.message = layout.message;
  state.messageUntil = layout.time + 999;
  state.plantedCount = 12;
  state.wateredCount = name === 'planting' ? 4 : 9;
  state.harvestedCount = CROP_KEYS.reduce((s, k) => s + layout.harvest[k], 0);
  state.beds.forEach((bed, i) => {
    bed.crop = layout.crops[i];
    bed.stage = layout.stages[i];
    bed.progress = progressFor(layout.stages[i]);
    bed.ready = layout.stages[i] === 3;
    bed.watered = layout.stages[i] === 3 ? 0 : 0.7;
    bed.weed = layout.weedBed === i;
    bed.pest = false;
  });
  // The gardener holds the can over a mid-garden bed in every shot.
  ui.mouseInside = true;
  ui.mouseX = 690;
  ui.mouseY = 330;
  ui.watering = name === 'watering';
  return true;
}

export function shotNames() {
  return Object.keys(LAYOUTS);
}

export function cropName(key) {
  return CROPS[key].name;
}
