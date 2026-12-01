// Ember Garden — entry point: wires the canvas, the state, input and the
// render loop together. A ?shot= URL freezes a screenshot scene; without
// one the game plays live.

import { VIEW } from './config.js';
import { newGame, seasonIndex, tick } from './state.js';
import { bindInput, makeUi } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { ensureAudio, soundSeason } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

let state = newGame();
const ui = makeUi();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const shotMode = shot ? applyShot(state, ui, shot) : false;
ui.lastSeason = seasonIndex(state);

function restart() {
  state = newGame();
  ui.lastSeason = seasonIndex(state);
  if (shotMode) applyShot(state, ui, shot);
}

bindInput(canvas, state, ui, restart);
canvas.addEventListener('pointerdown', ensureAudio, { once: true });

let last = performance.now();
let t = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += dt;
  if (!shotMode) {
    const before = seasonIndex(state);
    tick(state, dt);
    const after = seasonIndex(state);
    if (after !== before && !state.dayOver) soundSeason();
    ui.lastSeason = after;
  }
  render(ctx, state, ui, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
