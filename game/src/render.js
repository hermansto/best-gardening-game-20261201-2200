// Ember Garden — all drawing: canvas art, HUD, calendar strip, inventory,
// beds with crops at every stage, the well, and the watering can in hand.
// One job: turn a state into a picture. No rules live here.

import { CROPS, CROP_KEYS, GARDEN, PANEL, SEASONS, SEASON_SECONDS, VIEW, WELL, WATER_MAX } from './config.js';
import { dayProgress, seasonIndex, seasonOf, seasonProgress, totalHarvest, totalSeeds } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/** The watering can, drawn at (x, y) — the tool the gardener holds. */
export function drawWateringCan(ctx, x, y, scale = 1, tilt = -0.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f7fb8'; // can body
  roundRect(ctx, -26, -16, 52, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#2c5f8f';
  ctx.fillRect(-26, 8, 52, 10); // base band
  ctx.fillStyle = '#7fb3dd'; // spout
  ctx.beginPath();
  ctx.moveTo(24, -8);
  ctx.lineTo(52, -22);
  ctx.lineTo(56, -12);
  ctx.lineTo(28, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9ecdec'; // rose head
  ctx.beginPath();
  ctx.arc(56, -18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c5f8f';
  ctx.lineWidth = 4;
  ctx.beginPath(); // handle
  ctx.arc(-24, -6, 14, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d'; // sunny badge
  ctx.beginPath();
  ctx.arc(0, 1, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDroplets(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(90,170,230,0.85)';
  for (let i = 0; i < 5; i += 1) {
    const dx = x - 18 + i * 9;
    const dy = y + ((t * 90 + i * 23) % 46);
    ctx.beginPath();
    ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCrop(ctx, bed, bx, by, t) {
  const cx = bx + GARDEN.bedW / 2;
  const groundY = by + GARDEN.bedH - 18;
  const crop = CROPS[bed.crop];
  const sway = Math.sin(t * 2 + bed.row * 2 + bed.col) * 2;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (bed.stage === 0) {
    // Sprout: two tiny leaves.
    ctx.beginPath();
    ctx.moveTo(cx, groundY);
    ctx.lineTo(cx - 7 + sway, groundY - 14);
    ctx.moveTo(cx, groundY);
    ctx.lineTo(cx + 7 + sway, groundY - 14);
    ctx.stroke();
    ctx.fillStyle = '#7ed957';
    ctx.beginPath(); ctx.arc(cx - 8 + sway, groundY - 15, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 8 + sway, groundY - 15, 5, 0, Math.PI * 2); ctx.fill();
  } else if (bed.stage === 1) {
    // Growing: tall stem with leaves.
    ctx.beginPath();
    ctx.moveTo(cx, groundY);
    ctx.quadraticCurveTo(cx + sway, groundY - 26, cx + sway * 2, groundY - 44);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * 14, groundY - 26, 13, 6, s * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (bed.stage === 2) {
    // Blooming: bushy plant with flowers.
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(cx - 16, groundY - 22, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 16, groundY - 22, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, groundY - 34, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    for (const [fx, fy] of [[-14, -30], [14, -30], [0, -44]]) {
      ctx.beginPath(); ctx.arc(cx + fx, groundY + fy, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Ripe: full plant heavy with fruit, glowing.
    const glow = 0.5 + 0.3 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(255,215,77,${0.25 + glow * 0.2})`;
    ctx.beginPath(); ctx.arc(cx, groundY - 30, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(cx - 18, groundY - 20, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 18, groundY - 20, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, groundY - 36, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    for (const [fx, fy, r] of [[-14, -26, 9], [12, -30, 10], [0, -44, 9], [20, -14, 8], [-22, -12, 7]]) {
      ctx.beginPath(); ctx.arc(cx + fx, groundY + fy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(cx + fx - 3, groundY + fy - 3, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.color;
    }
    text(ctx, 'RIPE!', cx, by + 14, 13, '#7a4a00', 'center');
  }
  // Watered sheen + progress bar.
  if (bed.watered > 0 && !bed.ready) {
    ctx.fillStyle = 'rgba(90,170,230,0.35)';
    ctx.fillRect(bx + 8, by + GARDEN.bedH - 10, (GARDEN.bedW - 16) * bed.watered, 4);
  }
  if (bed.crop && !bed.ready) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    roundRect(ctx, bx + 8, by + 8, GARDEN.bedW - 16, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, bx + 8, by + 8, (GARDEN.bedW - 16) * bed.progress, 6, 3);
    ctx.fill();
  }
}

function drawBed(ctx, bed, t, hover) {
  const bx = GARDEN.x + bed.col * (GARDEN.bedW + GARDEN.gapX);
  const by = GARDEN.y + bed.row * (GARDEN.bedH + GARDEN.gapY);
  ctx.fillStyle = hover ? '#8a5a2b' : '#6b4423';
  roundRect(ctx, bx - 4, by - 4, GARDEN.bedW + 8, GARDEN.bedH + 8, 12);
  ctx.fill();
  ctx.fillStyle = '#4a2c14';
  roundRect(ctx, bx, by, GARDEN.bedW, GARDEN.bedH, 10);
  ctx.fill();
  // Soil furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    const fy = by + (GARDEN.bedH / 4) * i;
    ctx.beginPath(); ctx.moveTo(bx + 10, fy); ctx.lineTo(bx + GARDEN.bedW - 10, fy); ctx.stroke();
  }
  if (bed.crop) drawCrop(ctx, bed, bx, by, t);
  if (bed.weed) {
    // Drawn weed tuft: three blades, no emoji font needed.
    ctx.strokeStyle = '#3f7a2a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const [dx, h] of [[-8, 26], [0, 32], [8, 24]]) {
      ctx.beginPath();
      ctx.moveTo(bx + GARDEN.bedW - 26 + dx, by + 34);
      ctx.quadraticCurveTo(bx + GARDEN.bedW - 26 + dx * 2, by + 34 - h / 2, bx + GARDEN.bedW - 26 + dx * 2, by + 34 - h);
      ctx.stroke();
    }
    text(ctx, 'WEED!', bx + GARDEN.bedW / 2, by + 20, 12, '#b7f26b', 'center');
  }
  if (bed.pest) {
    // Drawn pest: a little grub with legs, no emoji font needed.
    ctx.fillStyle = '#5b3a8c';
    ctx.beginPath(); ctx.ellipse(bx + 30, by + 30, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5b3a8c';
    ctx.lineWidth = 2;
    for (const ly of [24, 30, 36]) {
      ctx.beginPath(); ctx.moveTo(bx + 24, by + ly); ctx.lineTo(bx + 16, by + ly + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + 36, by + ly); ctx.lineTo(bx + 44, by + ly + 4); ctx.stroke();
    }
    text(ctx, 'PEST!', bx + GARDEN.bedW / 2, by + 20, 12, '#ffb3b3', 'center');
  }
  if (!bed.crop && !bed.weed) text(ctx, '+ plant', bx + GARDEN.bedW / 2, by + GARDEN.bedH / 2, 15, 'rgba(255,255,255,0.35)', 'center');
}

function drawCalendar(ctx, state) {
  const x = 220;
  const y = 76;
  const w = 1048;
  const h = 58;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  text(ctx, 'SEASON CALENDAR', x + 14, y + 16, 13, '#5a3a1a');
  const cellW = (w - 190) / 4;
  const now = seasonIndex(state);
  for (let i = 0; i < 4; i += 1) {
    const cx = x + 190 + i * cellW;
    const s = SEASONS[i];
    ctx.fillStyle = i === now ? s.color : '#e8e0d0';
    roundRect(ctx, cx + 3, y + 26, cellW - 6, 24, 8);
    ctx.fill();
    const label = `${s.name} · ${s.best === 'tomato' ? 'Tomato' : s.best === 'pumpkin' ? 'Pumpkin' : s.best === 'moonberry' ? 'Berry' : 'Carrot'} +2`;
    text(ctx, i === now ? `▶ ${label}` : label, cx + cellW / 2, y + 38, 12, i === now ? '#fff' : '#6b5a44', 'center');
  }
  // Season progress bar under the strip.
  ctx.fillStyle = '#d8cbb2';
  roundRect(ctx, x + 190, y + 8, (w - 190) * seasonProgress(state), 5, 2);
  ctx.fill();
  const day = Math.floor(state.time / (SEASON_SECONDS * 4)) + 1;
  text(ctx, `Day ${day} · ${seasonOf(state).name}`, x + 14, y + 40, 15, '#3a2a12');
}

function drawInventory(ctx, state) {
  const { x, y, w, h } = PANEL;
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x, y, w, 4);
  let cy = y + 24;
  text(ctx, 'INVENTORY', x + 14, cy, 15, '#5a3a1a');
  cy += 30;
  text(ctx, 'SEEDS — pick with 1–4', x + 14, cy, 12, '#8a6a42');
  cy += 22;
  for (const key of CROP_KEYS) {
    const crop = CROPS[key];
    const selected = state.selectedCrop === key;
    ctx.fillStyle = selected ? '#ffe9a8' : '#f4ead6';
    roundRect(ctx, x + 10, cy - 13, w - 20, 26, 8);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#d96c2c'; ctx.lineWidth = 2; roundRect(ctx, x + 10, cy - 13, w - 20, 26, 8); ctx.stroke(); }
    ctx.fillStyle = crop.seedColor;
    ctx.beginPath(); ctx.arc(x + 26, cy, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, x + 40, cy, 12, '#3a2a12');
    text(ctx, `×${state.seeds[key]}`, x + w - 18, cy, 13, '#3a2a12', 'right');
    cy += 30;
  }
  cy += 8;
  text(ctx, 'HARVEST', x + 14, cy, 12, '#8a6a42');
  cy += 22;
  for (const key of CROP_KEYS) {
    const crop = CROPS[key];
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(x + 26, cy, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, x + 40, cy, 12, '#3a2a12');
    text(ctx, `×${state.harvest[key]}`, x + w - 18, cy, 13, '#3a2a12', 'right');
    cy += 26;
  }
  cy += 10;
  // The watering can in hand — always on screen, with its water level.
  ctx.fillStyle = '#e3f2fd';
  roundRect(ctx, x + 10, cy - 14, w - 20, 74, 10);
  ctx.fill();
  drawWateringCan(ctx, x + 44, cy + 22, 0.85);
  text(ctx, 'IN HAND: CAN', x + 78, cy + 4, 12, '#1c4a72');
  text(ctx, `Water ${Math.round(state.water)}/${WATER_MAX}`, x + 78, cy + 24, 12, '#1c4a72');
  ctx.fillStyle = '#c8d8e8';
  roundRect(ctx, x + 78, cy + 36, w - 100, 8, 4);
  ctx.fill();
  ctx.fillStyle = state.water > 20 ? '#3f9be0' : '#e05a3f';
  roundRect(ctx, x + 78, cy + 36, (w - 100) * (state.water / WATER_MAX), 8, 4);
  ctx.fill();
  cy += 76;
  text(ctx, `Seeds ${totalSeeds(state)} · Harvest ${totalHarvest(state)}`, x + 14, cy, 12, '#5a3a1a');
}

function drawWell(ctx, state, t) {
  const { x, y, r } = WELL;
  ctx.fillStyle = '#8d8d8d';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a6ea8';
  ctx.beginPath(); ctx.arc(x, y, r - 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.arc(x - 10, y - 8, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - r, y - 6); ctx.lineTo(x - r, y - 52); ctx.moveTo(x + r, y - 6); ctx.lineTo(x + r, y - 52); ctx.stroke();
  ctx.strokeStyle = '#a8642c';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - r - 6, y - 52); ctx.lineTo(x + r + 6, y - 52); ctx.stroke();
  const bob = Math.sin(t * 2) * 2;
  text(ctx, 'WELL', x, y - 68 + bob, 14, '#fff', 'center');
  text(ctx, 'click to refill', x, y + r + 16, 12, '#fff', 'center');
}

export function render(ctx, state, ui, t) {
  const season = seasonOf(state);
  // Sky + grass, tinted by the season.
  ctx.fillStyle = season.light;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#69a84f';
  ctx.fillRect(0, 140, VIEW.width, VIEW.height - 140);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 24; i += 1) {
    const gx = (i * 137) % VIEW.width;
    const gy = 150 + ((i * 89) % 540);
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Top bar.
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(0, 0, VIEW.width, 64);
  text(ctx, 'EMBER GARDEN', 16, 32, 26, '#ffd94d');
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(306, 32, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8860b';
  text(ctx, '$', 306, 32, 13, '#7a4a00', 'center');
  text(ctx, `${state.coins} coins`, 326, 32, 22, '#fff');
  text(ctx, `Day ${Math.floor(state.time / (SEASON_SECONDS * 4)) + 1} · ${season.name}`, 560, 32, 20, season.color === '#f2a71b' ? '#ffd94d' : '#fff');
  // Day progress.
  ctx.fillStyle = '#6b5a44';
  roundRect(ctx, 900, 24, 240, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, 900, 24, 240 * dayProgress(state), 14, 7);
  ctx.fill();
  text(ctx, `${Math.round(dayProgress(state) * 100)}% of day`, 1150, 32, 13, '#fff');
  drawCalendar(ctx, state);
  drawInventory(ctx, state);
  for (const bed of state.beds) {
    const hover = ui.hoverBed === bed;
    drawBed(ctx, bed, t, hover);
  }
  drawWell(ctx, state, t);
  // Watering can in hand follows the mouse; droplets while watering.
  if (ui.mouseInside) {
    drawWateringCan(ctx, ui.mouseX, ui.mouseY - 10, 1);
    if (ui.watering) drawDroplets(ctx, ui.mouseX + 30, ui.mouseY + 8, t);
  }
  // Hint bar.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, 220, 668, 1048, 40, 10);
  ctx.fill();
  text(ctx, 'Click a bed: plant · water · harvest   •   1–4 pick a seed   •   Space water   •   Click the well to refill   •   R restart', 244, 688, 14, '#fff');
  // Toast message.
  if (state.time < state.messageUntil && state.message) {
    ctx.fillStyle = 'rgba(58,42,18,0.9)';
    roundRect(ctx, 330, 600, 640, 34, 10);
    ctx.fill();
    text(ctx, state.message, 650, 617, 15, '#ffe9a8', 'center');
  }
  if (state.dayOver) {
    ctx.fillStyle = 'rgba(20,12,4,0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff8e0';
    roundRect(ctx, 390, 210, 500, 300, 18);
    ctx.fill();
    text(ctx, 'THE DAY IS DONE', 640, 260, 28, '#5a3a1a', 'center');
    text(ctx, `Coins banked: ${state.coins}`, 640, 320, 24, '#b8860b', 'center');
    text(ctx, `Planted ${state.plantedCount} · Watered ${state.wateredCount} · Harvested ${state.harvestedCount}`, 640, 360, 16, '#3a2a12', 'center');
    text(ctx, 'Press R or Enter to garden another day', 640, 420, 16, '#8a6a42', 'center');
    drawWateringCan(ctx, 640, 470, 1.2);
  }
}
