// combat.js — the fight simulation: movement, attacks, blocking, projectiles,
// hit-stop, round flow. Pure logic (no DOM), so it can be play-tested in Node.

import { STAGE, MOVES, makeFighter, fighterBox, attackBox, boxesOverlap } from "./fighters.js";

export const ROUND_TIME = 60 * 60; // frames
export const ROUNDS_TO_WIN = 2;

export function makeMatch(defA, defB, mode) {
  return {
    mode, // "cpu" or "versus"
    p1: makeFighter(defA, 300, 1, 0),
    p2: makeFighter(defB, 660, -1, 1),
    projectiles: [], sparks: [], floaters: [],
    phase: "intro", phaseTime: 0, round: 1, timer: ROUND_TIME,
    hitstop: 0, shake: 0, winner: null, matchWinner: null, frame: 0,
    events: [],
  };
}

export function startRound(match) {
  const keep = [match.p1.roundsWon, match.p2.roundsWon];
  match.p1 = makeFighter(match.p1.def, 300, 1, 0);
  match.p2 = makeFighter(match.p2.def, 660, -1, 1);
  match.p1.roundsWon = keep[0]; match.p2.roundsWon = keep[1];
  match.projectiles = []; match.sparks = []; match.floaters = [];
  match.timer = ROUND_TIME; match.phase = "intro"; match.phaseTime = 0;
  match.winner = null; match.hitstop = 0; match.shake = 0;
}

function emit(match, type, data) { match.events.push({ type, ...data }); }

function spawnSparks(match, x, y, color, n, power) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (match.frame % 7) * 0.13;
    match.sparks.push({ x, y, vx: Math.cos(a) * (1 + power * 0.4), vy: Math.sin(a) * (1 + power * 0.4) - 1, life: 14 + (i % 5), color });
  }
}

function startMove(match, f, moveName) {
  f.move = moveName; f.moveFrame = 0; f.hasHit = false;
  f.state = "attack"; f.stateTime = 0;
  emit(match, "swing", { player: f.playerIndex, move: moveName });
}

function applyHit(match, attacker, defender, moveName, atX, atY) {
  const m = MOVES[moveName];
  const blocked = defender.blocking && defender.y >= STAGE.floorY - 1 && defender.state !== "attack";
  const dmg = blocked ? Math.max(1, Math.round(m.damage * 0.12)) : m.damage;
  defender.health = Math.max(0, defender.health - dmg);
  defender.flash = 6;
  defender.x += attacker.facing * m.push * (blocked ? 0.6 : 1);
  match.hitstop = m.hitstop;
  match.shake = blocked ? 2 : 3 + m.damage * 0.35;
  if (!blocked) {
    defender.state = "hitstun"; defender.stateTime = 0; defender.move = null;
    defender.stunLeft = m.hitstun;
  } else {
    defender.state = "blockstun"; defender.stateTime = 0; defender.stunLeft = m.blockstun;
  }
  spawnSparks(match, atX, atY, blocked ? "#cfe8ff" : "#ffd166", blocked ? 6 : 12, m.damage);
  match.floaters.push({ x: defender.x, y: defender.y - defender.def.height - 16, text: blocked ? "BLOCK" : "-" + dmg, life: 34, color: blocked ? "#cfe8ff" : "#ffe08a" });
  emit(match, blocked ? "block" : "hit", { player: attacker.playerIndex, move: moveName, damage: dmg });
  if (defender.health <= 0) endRound(match, attacker);
}

function endRound(match, winnerFighter) {
  if (match.phase === "roundEnd" || match.phase === "matchEnd") return;
  match.phase = "roundEnd"; match.phaseTime = 0;
  match.winner = winnerFighter;
  winnerFighter.roundsWon += 1;
  const loser = winnerFighter === match.p1 ? match.p2 : match.p1;
  loser.ko = loser.health <= 0;
  emit(match, "roundEnd", { winner: winnerFighter.playerIndex, ko: loser.ko });
  if (winnerFighter.roundsWon >= ROUNDS_TO_WIN) match.matchWinner = winnerFighter;
}

function stepFighter(match, f, foe, input) {
  f.stateTime += 1;
  if (f.flash > 0) f.flash -= 1;
  // gravity
  if (f.y < STAGE.floorY || f.vy < 0) {
    f.vy += 0.72; f.y += f.vy;
    if (f.y >= STAGE.floorY) { f.y = STAGE.floorY; f.vy = 0; if (f.state === "jump") { f.state = "idle"; f.stateTime = 0; } }
  }
  const busy = f.state === "hitstun" || f.state === "blockstun";
  if (busy) {
    f.stunLeft -= 1;
    if (f.stunLeft <= 0) { f.state = "idle"; f.stateTime = 0; }
    return;
  }
  if (f.state === "attack") {
    f.moveFrame += 1;
    const m = MOVES[f.move];
    if (f.move === "special" && f.moveFrame === m.startup) {
      match.projectiles.push({
        x: f.x + f.facing * 34, y: f.y - f.def.height + 34,
        vx: f.facing * 6.4, owner: f, color: f.def.projectileColor, life: 150,
      });
      emit(match, "projectile", { player: f.playerIndex });
    }
    if (f.moveFrame >= m.startup + m.active + m.recovery) { f.move = null; f.state = f.y < STAGE.floorY ? "jump" : "idle"; f.stateTime = 0; }
    return;
  }
  const grounded = f.y >= STAGE.floorY;
  f.blocking = !!input.block && grounded;
  f.crouching = !!input.down && grounded;
  if (f.blocking) { f.state = "block"; return; }
  if (input.special && grounded) return startMove(match, f, "special");
  if (input.heavy) return startMove(match, f, grounded ? "heavy" : "jumpAtk");
  if (input.light) return startMove(match, f, grounded ? (f.crouching ? "low" : "light") : "jumpAtk");
  if (input.jump && grounded) { f.vy = f.def.jumpVel; f.state = "jump"; f.stateTime = 0; emit(match, "jump", { player: f.playerIndex }); return; }
  let dx = 0;
  if (input.left) dx -= f.def.speed;
  if (input.right) dx += f.def.speed;
  if (input.dash && grounded) dx *= 2.6;
  if (dx !== 0 && !f.crouching) { f.x += dx; f.walkPhase += 0.22; f.state = grounded ? "walk" : "jump"; }
  else if (grounded) f.state = f.crouching ? "crouch" : "idle";
}

export function stepMatch(match, in1, in2) {
  match.events = [];
  if (match.phase === "intro") {
    match.phaseTime += 1;
    if (match.phaseTime >= 80) { match.phase = "fight"; match.phaseTime = 0; emit(match, "fightStart", {}); }
    return match;
  }
  if (match.phase === "roundEnd") {
    match.phaseTime += 1;
    stepParticles(match);
    if (match.phaseTime >= 150) {
      if (match.matchWinner) { match.phase = "matchEnd"; match.phaseTime = 0; emit(match, "matchEnd", { winner: match.matchWinner.playerIndex }); }
      else { match.round += 1; startRound(match); }
    }
    return match;
  }
  if (match.phase !== "fight") return match;

  if (match.hitstop > 0) { match.hitstop -= 1; stepParticles(match); return match; }

  match.frame += 1;
  match.timer -= 1;
  if (match.timer <= 0) {
    match.timer = 0;
    endRound(match, match.p1.health >= match.p2.health ? match.p1 : match.p2);
    return match;
  }
  stepFighter(match, match.p1, match.p2, in1);
  stepFighter(match, match.p2, match.p1, in2);

  // face each other when free
  for (const [f, foe] of [[match.p1, match.p2], [match.p2, match.p1]]) {
    if (f.state !== "attack" && f.state !== "hitstun") f.facing = foe.x >= f.x ? 1 : -1;
    f.x = Math.max(STAGE.left, Math.min(STAGE.right, f.x));
  }
  // body push-apart
  const gap = match.p2.x - match.p1.x;
  const minGap = (match.p1.def.width + match.p2.def.width) / 2;
  if (Math.abs(gap) < minGap && Math.abs(match.p1.y - match.p2.y) < 60) {
    const push = (minGap - Math.abs(gap)) / 2 * Math.sign(gap || 1);
    match.p1.x -= push; match.p2.x += push;
  }
  // melee hits
  for (const [atk, def] of [[match.p1, match.p2], [match.p2, match.p1]]) {
    const ab = attackBox(atk);
    if (ab && !atk.hasHit && boxesOverlap(ab, fighterBox(def))) {
      atk.hasHit = true;
      applyHit(match, atk, def, atk.move, def.x, def.y - def.def.height * 0.6);
    }
  }
  // projectiles
  for (const p of match.projectiles) {
    p.x += p.vx; p.life -= 1;
    const target = p.owner === match.p1 ? match.p2 : match.p1;
    const box = { x: p.x - 12, y: p.y - 12, w: 24, h: 24 };
    if (boxesOverlap(box, fighterBox(target))) {
      p.life = 0;
      applyHit(match, p.owner, target, "special", p.x, p.y);
    }
    if (p.x < 0 || p.x > STAGE.width) p.life = 0;
  }
  match.projectiles = match.projectiles.filter((p) => p.life > 0);
  stepParticles(match);
  if (match.shake > 0) match.shake = Math.max(0, match.shake - 0.5);
  return match;
}

function stepParticles(match) {
  for (const s of match.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life -= 1; }
  match.sparks = match.sparks.filter((s) => s.life > 0);
  for (const fl of match.floaters) { fl.y -= 0.7; fl.life -= 1; }
  match.floaters = match.floaters.filter((fl) => fl.life > 0);
}

export function cpuInput(match, me, foe, rng) {
  const inp = { left: false, right: false, jump: false, down: false, block: false, light: false, heavy: false, special: false, dash: false };
  if (match.phase !== "fight") return inp;
  const dist = foe.x - me.x;
  const ad = Math.abs(dist);
  const toward = dist > 0 ? "right" : "left";
  const away = dist > 0 ? "left" : "right";
  const r = rng();
  if (foe.state === "attack" && ad < 110 && r < 0.45) { inp.block = true; return inp; }
  if (match.projectiles.some((p) => p.owner === foe && Math.abs(p.x - me.x) < 130) && r < 0.6) { inp.jump = true; return inp; }
  if (ad > 240) {
    if (r < 0.10) inp.special = true;
    else if (r < 0.18) inp.jump = true;
    else { inp[toward] = true; if (r > 0.8) inp.dash = true; }
  } else if (ad > 86) {
    inp[toward] = true;
    if (r < 0.08) inp.jump = true;
  } else {
    if (r < 0.30) inp.light = true;
    else if (r < 0.45) inp.heavy = true;
    else if (r < 0.55) { inp.down = true; inp.light = true; }
    else if (r < 0.65) inp.block = true;
    else if (r < 0.72) inp[away] = true;
    else inp[toward] = true;
  }
  return inp;
}
