// Ember Garden — game state and rules: planting, watering, growth, weeds,
// pests, harvest, seasons and scoring. No drawing here, only numbers.

import { CROPS, CROP_KEYS, DAY_SECONDS, GARDEN, SEASONS, SEASON_SECONDS, WATER_MAX, WATER_PER_BED, WEED_EVERY_SECONDS, PEST_EVERY_SECONDS } from './config.js';

export function makeBed(row, col) {
  return { row, col, crop: null, stage: 0, progress: 0, watered: 0, weed: false, pest: false, ready: false };
}

export function newGame() {
  const beds = [];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) beds.push(makeBed(row, col));
  }
  return {
    beds,
    time: 0,
    coins: 0,
    water: WATER_MAX,
    seeds: { tomato: 6, pumpkin: 4, moonberry: 6, carrot: 4 },
    harvest: { tomato: 0, pumpkin: 0, moonberry: 0, carrot: 0 },
    selectedCrop: 'tomato',
    tool: 'seed',
    dayOver: false,
    message: 'Plant a seed! Click a bed, then water it.',
    messageUntil: 0,
    weedTimer: WEED_EVERY_SECONDS,
    pestTimer: PEST_EVERY_SECONDS,
    wateredCount: 0,
    plantedCount: 0,
    harvestedCount: 0,
  };
}

export function seasonIndex(state) {
  return Math.min(SEASONS.length - 1, Math.floor(state.time / SEASON_SECONDS));
}

export function seasonOf(state) {
  return SEASONS[seasonIndex(state)];
}

export function seasonProgress(state) {
  return (state.time % SEASON_SECONDS) / SEASON_SECONDS;
}

export function dayProgress(state) {
  return Math.min(1, state.time / DAY_SECONDS);
}

export function bedAt(state, x, y) {
  for (const bed of state.beds) {
    const bx = GARDEN.x + bed.col * (GARDEN.bedW + GARDEN.gapX);
    const by = GARDEN.y + bed.row * (GARDEN.bedH + GARDEN.gapY);
    if (x >= bx && x <= bx + GARDEN.bedW && y >= by && y <= by + GARDEN.bedH) return bed;
  }
  return null;
}

export function say(state, text, seconds = 2.5) {
  state.message = text;
  state.messageUntil = state.time + seconds;
}

function stageFor(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

export function plantSeed(state, bed) {
  if (state.dayOver) return false;
  if (bed.crop) { say(state, 'That bed is already planted.'); return false; }
  if (bed.weed) { say(state, 'Pull the weed first!'); return false; }
  const key = state.selectedCrop;
  if (state.seeds[key] <= 0) { say(state, `Out of ${CROPS[key].name} seeds — harvest to earn more.`); return false; }
  state.seeds[key] -= 1;
  bed.crop = key;
  bed.progress = 0;
  bed.stage = 0;
  bed.watered = 0;
  bed.ready = false;
  state.plantedCount += 1;
  say(state, `${CROPS[key].name} planted — water it!`);
  return true;
}

export function waterBed(state, bed) {
  if (state.dayOver) return false;
  if (!bed.crop) { say(state, 'Nothing to water — plant a seed first.'); return false; }
  if (bed.ready) { say(state, 'Already ripe — harvest it!'); return false; }
  if (state.water <= 0) { say(state, 'The can is empty — refill at the well!'); return false; }
  state.water = Math.max(0, state.water - WATER_PER_BED);
  bed.watered = 1;
  state.wateredCount += 1;
  return true;
}

export function harvestBed(state, bed) {
  if (state.dayOver) return false;
  if (!bed.crop || !bed.ready) { say(state, 'Not ripe yet — wait for the glow!'); return false; }
  const key = bed.crop;
  const crop = CROPS[key];
  const bonus = seasonOf(state).best === key ? 2 : 0;
  const earned = crop.value + bonus;
  state.coins += earned;
  state.harvest[key] += 1;
  state.harvestedCount += 1;
  // Every harvest drops a fresh seed of the same crop back into the pouch.
  state.seeds[key] += 1;
  bed.crop = null;
  bed.progress = 0;
  bed.stage = 0;
  bed.watered = 0;
  bed.ready = false;
  say(state, `Harvested ${crop.name} +${earned} coins${bonus ? ' (season bonus!)' : ''}!`);
  return true;
}

export function clearWeed(state, bed) {
  if (!bed.weed) return false;
  bed.weed = false;
  say(state, 'Weed pulled — the bed breathes again.');
  return true;
}

export function shooPest(state, bed) {
  if (!bed.pest) return false;
  bed.pest = false;
  say(state, 'Pest shooed away!');
  return true;
}

export function refillWater(state) {
  if (state.water >= WATER_MAX) { say(state, 'The can is already full.'); return false; }
  state.water = WATER_MAX;
  say(state, 'Can refilled at the well.');
  return true;
}

function spawnWeed(state) {
  const empty = state.beds.filter((b) => !b.weed && !b.pest);
  if (empty.length === 0) return;
  const bed = empty[Math.floor(Math.random() * empty.length)];
  bed.weed = true;
  say(state, 'A weed sprouted — click it to pull it out!');
}

function spawnPest(state) {
  const planted = state.beds.filter((b) => b.crop && !b.pest && !b.weed);
  if (planted.length === 0) return;
  const bed = planted[Math.floor(Math.random() * planted.length)];
  bed.pest = true;
  say(state, 'A pest is nibbling a crop — click it to shoo it!');
}

export function tick(state, dt) {
  if (state.dayOver) return;
  state.time += dt;
  const season = seasonOf(state);
  for (const bed of state.beds) {
    if (bed.watered > 0) bed.watered = Math.max(0, bed.watered - dt / 6);
    if (!bed.crop || bed.ready) continue;
    if (bed.weed || bed.pest) continue; // choked crops do not grow
    const crop = CROPS[bed.crop];
    const seasonBoost = season.best === bed.crop ? 1.5 : 1;
    const waterBoost = bed.watered > 0 ? 1.8 : 0.45;
    bed.progress += (dt / crop.grow) * seasonBoost * waterBoost;
    bed.stage = stageFor(bed.progress);
    if (bed.progress >= 1) {
      bed.progress = 1;
      bed.ready = true;
      say(state, `${crop.name} is ripe — harvest it!`);
    }
  }
  state.weedTimer -= dt;
  if (state.weedTimer <= 0) { state.weedTimer = WEED_EVERY_SECONDS; spawnWeed(state); }
  state.pestTimer -= dt;
  if (state.pestTimer <= 0) { state.pestTimer = PEST_EVERY_SECONDS; spawnPest(state); }
  if (state.time >= DAY_SECONDS) {
    state.dayOver = true;
    state.time = DAY_SECONDS;
    say(state, 'The day is done!', 999);
  }
}

export function totalSeeds(state) {
  return CROP_KEYS.reduce((sum, key) => sum + state.seeds[key], 0);
}

export function totalHarvest(state) {
  return CROP_KEYS.reduce((sum, key) => sum + state.harvest[key], 0);
}
