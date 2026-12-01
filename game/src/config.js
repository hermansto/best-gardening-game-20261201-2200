// Ember Garden — shared constants: canvas size, seasons, crops, tools.
// One job: the numbers every other module agrees on.

export const VIEW = { width: 1280, height: 720 };

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', light: '#e8f7d8', best: 'moonberry' },
  { name: 'Summer', color: '#f2a71b', light: '#fdf0c8', best: 'tomato' },
  { name: 'Autumn', color: '#d96c2c', light: '#fbe3c8', best: 'pumpkin' },
  { name: 'Winter', color: '#6fb7d9', light: '#dceef8', best: 'carrot' },
];
export const SEASON_SECONDS = 24; // four seasons make one 96-second day
export const DAY_SECONDS = SEASON_SECONDS * SEASONS.length;

export const CROPS = {
  tomato:    { name: 'Ember Tomato', seed: 3, grow: 14, value: 12, color: '#e23b2e', leaf: '#2f9e44', seedColor: '#ff6b5e' },
  pumpkin:   { name: 'Sun Pumpkin',  seed: 2, grow: 20, value: 20, color: '#f28c13', leaf: '#3d8b2f', seedColor: '#ffb347' },
  moonberry: { name: 'Moon Berry',   seed: 4, grow: 10, value: 9,  color: '#8b5cf6', leaf: '#4c9a52', seedColor: '#b79cff' },
  carrot:    { name: 'Frost Carrot', seed: 5, grow: 16, value: 15, color: '#ff8c42', leaf: '#2e8b57', seedColor: '#ffd9a0' },
};
export const CROP_KEYS = ['tomato', 'pumpkin', 'moonberry', 'carrot'];

export const TOOLS = { SEED: 'seed', CAN: 'can', HARVEST: 'harvest' };

export const WATER_MAX = 100;
export const WATER_PER_BED = 8;
export const WEED_EVERY_SECONDS = 9;
export const PEST_EVERY_SECONDS = 17;

// Garden geometry: 4 columns x 3 rows of beds in the middle of the screen.
export const GARDEN = { x: 220, y: 150, cols: 4, rows: 3, bedW: 200, bedH: 128, gapX: 26, gapY: 22 };
export const WELL = { x: 1150, y: 560, r: 52 };
export const PANEL = { x: 12, y: 150, w: 192, h: 470 };

export const STAGES = ['sprout', 'growing', 'blooming', 'ripe'];
