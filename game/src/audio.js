// audio.js — WebAudio-synthesised sound effects and a tiny bass loop.
// No audio files: every sound is an oscillator/noise burst made here.

let ctx = null;
let musicTimer = null;
let beat = 0;

export function initAudio() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur);
}

function noise(dur, vol, filterFreq) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export function playSwing() { noise(0.08, 0.10, 2400); }
export function playHit(heavy) { noise(0.14, heavy ? 0.30 : 0.18, 900); tone(heavy ? 90 : 140, 0.12, "square", 0.16, 50); }
export function playBlock() { tone(420, 0.07, "triangle", 0.12, 300); noise(0.05, 0.08, 3200); }
export function playProjectile() { tone(660, 0.22, "sawtooth", 0.10, 180); }
export function playJump() { tone(280, 0.12, "sine", 0.08, 520); }
export function playRoundBell() { tone(880, 0.35, "triangle", 0.16); tone(1320, 0.3, "sine", 0.08); }
export function playKo() { tone(220, 0.6, "sawtooth", 0.18, 40); noise(0.4, 0.2, 500); }

const BASSLINE = [55, 55, 65.4, 55, 49, 49, 73.4, 82.4];
export function startMusic() {
  if (!ctx || musicTimer) return;
  musicTimer = setInterval(() => {
    tone(BASSLINE[beat % BASSLINE.length], 0.22, "triangle", 0.055);
    if (beat % 2 === 0) noise(0.04, 0.03, 5000);
    beat += 1;
  }, 260);
}
export function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
