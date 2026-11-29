// fighters.js — the two original fighters of EMBER DUEL: their stats,
// move tables and factory. One job: who the fighters are and what they can do.

export const STAGE = { width: 960, height: 540, floorY: 452, left: 40, right: 920 };

export const MOVES = {
  light:   { name: "Jab",        startup: 4,  active: 3, recovery: 8,  range: 64,  damage: 5,  push: 3,  hitstun: 10, blockstun: 6,  hitstop: 3 },
  heavy:   { name: "Haymaker",   startup: 11, active: 4, recovery: 20, range: 82,  damage: 12, push: 7,  hitstun: 18, blockstun: 11, hitstop: 6 },
  low:     { name: "Low Sweep",  startup: 7,  active: 3, recovery: 14, range: 74,  damage: 7,  push: 4,  hitstun: 13, blockstun: 8,  hitstop: 4 },
  special: { name: "Ember Bolt", startup: 12, active: 1, recovery: 22, range: 0,   damage: 9,  push: 5,  hitstun: 15, blockstun: 9,  hitstop: 5 },
  jumpAtk: { name: "Air Kick",   startup: 5,  active: 5, recovery: 6,  range: 66,  damage: 8,  push: 4,  hitstun: 12, blockstun: 7,  hitstop: 4 },
};

export const FIGHTER_DEFS = [
  {
    id: "kairo", name: "KAIRO", title: "The Tide Lancer",
    color: "#1fb6c9", dark: "#0d6e7c", accent: "#bdf3ff", skin: "#f2c79b",
    speed: 3.4, jumpVel: -13.2, width: 46, height: 118, tall: 1.08,
    projectileColor: "#7fe7ff", blurb: "Long reach, quick feet. Controls space with the Ember Bolt.",
  },
  {
    id: "bex", name: "BEX", title: "The Cinder Brawler",
    color: "#e8542f", dark: "#8f2a12", accent: "#ffd166", skin: "#c97e4f",
    speed: 2.9, jumpVel: -12.4, width: 56, height: 104, tall: 0.94,
    projectileColor: "#ffb347", blurb: "Short and heavy. Slow haymakers that delete health bars.",
  },
];

export function makeFighter(def, x, facing, playerIndex) {
  return {
    def, x, y: STAGE.floorY, vx: 0, vy: 0, facing, playerIndex,
    health: 100, maxHealth: 100, state: "idle", stateTime: 0,
    move: null, moveFrame: 0, hasHit: false, blocking: false,
    crouching: false, roundsWon: 0, ko: false, flash: 0, walkPhase: 0,
  };
}

export function fighterBox(f) {
  const h = f.def.height * (f.crouching ? 0.72 : 1);
  return { x: f.x - f.def.width / 2, y: f.y - h, w: f.def.width, h };
}

export function attackBox(f) {
  if (!f.move || f.move === "special") return null;
  const m = MOVES[f.move];
  if (f.moveFrame < m.startup || f.moveFrame >= m.startup + m.active) return null;
  const reach = m.range;
  const h = f.move === "low" ? 26 : 40;
  const y = f.move === "low" ? f.y - 30 : f.y - f.def.height + 18;
  return { x: f.facing > 0 ? f.x : f.x - reach, y, w: reach, h };
}

export function boxesOverlap(a, b) {
  return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
