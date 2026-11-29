// main.js — boot, screen flow (title -> match -> rematch), the fixed-step
// game loop, event-to-sound wiring, and ?shot= screenshot staging.

import { FIGHTER_DEFS } from "./fighters.js";
import { makeMatch, stepMatch, cpuInput } from "./combat.js";
import { makeKeyboard, readPlayerInput, P1_KEYS, P2_KEYS, EMPTY_INPUT } from "./input.js";
import { drawMatch, drawTitle } from "./render.js";
import { initAudio, startMusic, stopMusic, playSwing, playHit, playBlock, playProjectile, playJump, playRoundBell, playKo } from "./audio.js";
import { stageShot, SHOT_NAMES } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const kb = makeKeyboard();

let screen = "title";
let mode = "cpu";
let match = makeMatch(FIGHTER_DEFS[0], FIGHTER_DEFS[1], mode);
let frame = 0;
let rngState = 1234567;
function rng() { rngState = (rngState * 1103515245 + 12345) % 2147483648; return rngState / 2147483648; }

function startMatch(chosenMode) {
  mode = chosenMode;
  match = makeMatch(FIGHTER_DEFS[0], FIGHTER_DEFS[1], mode);
  screen = "match";
  initAudio(); startMusic(); playRoundBell();
}

function handleEvents() {
  for (const ev of match.events) {
    if (ev.type === "swing") playSwing();
    else if (ev.type === "hit") playHit(ev.move === "heavy");
    else if (ev.type === "block") playBlock();
    else if (ev.type === "projectile") playProjectile();
    else if (ev.type === "jump") playJump();
    else if (ev.type === "fightStart") playRoundBell();
    else if (ev.type === "roundEnd") playKo();
  }
}

canvas.addEventListener("click", (e) => {
  initAudio();
  if (screen !== "title") return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  startMatch(x < canvas.width / 2 ? "cpu" : "versus");
});

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot && SHOT_NAMES.includes(shot)) {
  const staged = stageShot(shot);
  screen = staged.screen; match = staged.match; mode = staged.mode;
  drawOnce();
  window.__shotReady = true;
} else {
  requestAnimationFrame(loop);
}

function drawOnce() {
  if (screen === "title") drawTitle(ctx, frame, mode, 0);
  else drawMatch(ctx, match);
}

function loop() {
  frame += 1;
  if (screen === "title") {
    if (kb.wasPressed("Digit1")) startMatch("cpu");
    else if (kb.wasPressed("Digit2")) startMatch("versus");
    drawTitle(ctx, frame, mode, 0);
  } else {
    if (match.phase === "matchEnd") {
      if (kb.wasPressed("Enter")) startMatch(mode);
      else if (kb.wasPressed("Escape")) { screen = "title"; stopMusic(); }
    } else if (kb.wasPressed("Escape")) { screen = "title"; stopMusic(); }
    const in1 = readPlayerInput(kb, P1_KEYS);
    const in2 = mode === "cpu" ? cpuInput(match, match.p2, match.p1, rng) : readPlayerInput(kb, P2_KEYS);
    stepMatch(match, in1, in2);
    handleEvents();
    drawMatch(ctx, match);
  }
  kb.endFrame();
  requestAnimationFrame(loop);
}
