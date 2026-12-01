// Ember Garden — tiny WebAudio blips for plant, water, harvest and errors.
// One job: make a sound, or stay silent when audio is unavailable.

let audioCtx = null;

export function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

function blip(freq, seconds, type = 'sine', gain = 0.08) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish: a failed blip never breaks the game.
  }
}

export function soundPlant() { blip(320, 0.12, 'triangle'); }
export function soundWater() { blip(520, 0.18, 'sine', 0.06); blip(660, 0.14, 'sine', 0.05); }
export function soundHarvest() { blip(523, 0.1, 'triangle'); setTimeout(() => blip(784, 0.16, 'triangle'), 90); }
export function soundError() { blip(140, 0.15, 'square', 0.04); }
export function soundSeason() { blip(392, 0.12, 'sine'); setTimeout(() => blip(494, 0.14, 'sine'), 110); }
