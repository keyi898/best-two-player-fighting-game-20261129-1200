// render.js — all drawing: the Ember Docks stage at dusk, the two fighters
// as vector figures with distinct silhouettes, HUD, banners and particles.

import { STAGE } from "./fighters.js";

function drawStage(ctx, frame) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE.floorY);
  sky.addColorStop(0, "#1d2340"); sky.addColorStop(0.55, "#5b2a4a"); sky.addColorStop(1, "#c65a2e");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, STAGE.width, STAGE.floorY);
  // sun disc
  ctx.fillStyle = "#ffb35c";
  ctx.beginPath(); ctx.arc(700, 210, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,179,92,0.25)";
  ctx.beginPath(); ctx.arc(700, 210, 86, 0, Math.PI * 2); ctx.fill();
  // distant roofs silhouette
  ctx.fillStyle = "#2a1e38";
  ctx.beginPath();
  ctx.moveTo(0, 360); ctx.lineTo(90, 320); ctx.lineTo(180, 360); ctx.lineTo(260, 305);
  ctx.lineTo(350, 360); ctx.lineTo(470, 325); ctx.lineTo(560, 360); ctx.lineTo(680, 315);
  ctx.lineTo(790, 360); ctx.lineTo(880, 330); ctx.lineTo(960, 360); ctx.lineTo(960, STAGE.floorY); ctx.lineTo(0, STAGE.floorY);
  ctx.closePath(); ctx.fill();
  // hanging lanterns
  for (let i = 0; i < 6; i++) {
    const lx = 90 + i * 160, sway = Math.sin(frame * 0.02 + i) * 4;
    ctx.strokeStyle = "#171022"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, 40); ctx.lineTo(lx + sway, 92); ctx.stroke();
    ctx.fillStyle = i % 2 ? "#ff9d45" : "#ffd166";
    ctx.beginPath(); ctx.ellipse(lx + sway, 104, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,190,90,0.20)";
    ctx.beginPath(); ctx.ellipse(lx + sway, 104, 26, 30, 0, 0, Math.PI * 2); ctx.fill();
  }
  // dock floor
  ctx.fillStyle = "#3a2430"; ctx.fillRect(0, STAGE.floorY, STAGE.width, STAGE.height - STAGE.floorY);
  ctx.fillStyle = "#4c2f3a";
  for (let x = 0; x < STAGE.width; x += 80) ctx.fillRect(x, STAGE.floorY, 3, STAGE.height - STAGE.floorY);
  ctx.fillStyle = "rgba(255,170,80,0.10)"; ctx.fillRect(0, STAGE.floorY, STAGE.width, 6);
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function drawFighter(ctx, f, frame) {
  const d = f.def;
  const h = d.height;
  const crouch = f.crouching ? 0.72 : 1;
  const bodyH = h * crouch;
  const hipY = f.y - bodyH * 0.48;
  const shoulderY = f.y - bodyH * 0.86;
  const headY = f.y - bodyH - 8;
  const dir = f.facing;
  const flash = f.flash > 0;
  const main = flash ? "#ffffff" : d.color;
  const dark = flash ? "#e8e8e8" : d.dark;
  const bounce = f.state === "idle" ? Math.sin(frame * 0.12 + f.playerIndex * 2) * 2 : 0;
  const koTilt = f.ko ? dir * -0.9 : 0;

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(koTilt);
  ctx.translate(-f.x, -f.y);

  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(f.x, STAGE.floorY + 8, d.width * 0.7, 8, 0, 0, Math.PI * 2); ctx.fill();

  // legs
  const walkSwing = f.state === "walk" ? Math.sin(f.walkPhase) * 14 : 0;
  const airTuck = f.y < STAGE.floorY ? 16 : 0;
  limb(ctx, f.x, hipY, f.x - 12 + walkSwing, f.y - airTuck, 9, dark);
  limb(ctx, f.x, hipY, f.x + 14 - walkSwing, f.y - airTuck * 0.4, 9, dark);

  // torso (gi / jacket)
  ctx.fillStyle = main;
  ctx.beginPath();
  ctx.moveTo(f.x - d.width * 0.34, shoulderY + bounce);
  ctx.lineTo(f.x + d.width * 0.34, shoulderY + bounce);
  ctx.lineTo(f.x + d.width * 0.26, hipY);
  ctx.lineTo(f.x - d.width * 0.26, hipY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = dark; ctx.fillRect(f.x - d.width * 0.28, hipY - 8, d.width * 0.56, 8); // belt

  // head + headband / hair
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(f.x, headY + bounce, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = d.accent;
  ctx.fillRect(f.x - 14, headY - 8 + bounce, 28, 6);
  ctx.fillRect(f.x - dir * 18, headY - 6 + bounce, 6, 14); // band tail

  // arms by state
  const shX = f.x + dir * 6, shY = shoulderY + 6 + bounce;
  let handX = shX + dir * 22, handY = shY + 16;
  let hand2X = shX + dir * 14, hand2Y = shY + 22;
  if (f.state === "attack") {
    const m = f.move;
    const ext = m === "heavy" ? 52 : m === "light" ? 36 : m === "low" ? 30 : 26;
    handX = shX + dir * ext; handY = m === "low" ? f.y - 22 : shY + 4;
    if (m === "special") { handX = shX + dir * 30; handY = shY + 2; hand2X = shX + dir * 26; hand2Y = shY + 10; }
  } else if (f.state === "block" || f.state === "blockstun") {
    handX = shX + dir * 16; handY = shY + 2; hand2X = shX + dir * 16; hand2Y = shY + 20;
  } else if (f.state === "hitstun") {
    handX = shX - dir * 20; handY = shY - 8; hand2X = shX - dir * 12; hand2Y = shY + 14;
  }
  limb(ctx, shX, shY, handX, handY, 8, main);
  limb(ctx, shX, shY, hand2X, hand2Y, 8, dark);
  // gloves: BEX gets big mitts, KAIRO slim wraps — silhouette difference
  const gloveR = d.id === "bex" ? 11 : 7;
  ctx.fillStyle = d.accent;
  ctx.beginPath(); ctx.arc(handX, handY, gloveR, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hand2X, hand2Y, gloveR - 1, 0, Math.PI * 2); ctx.fill();

  // block shield arc
  if (f.state === "block" || f.state === "blockstun") {
    ctx.strokeStyle = "rgba(160,220,255,0.85)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(f.x + dir * 18, f.y - bodyH * 0.55, bodyH * 0.42, -1.1, 1.1, dir < 0); ctx.stroke();
  }
  ctx.restore();
}

function drawHealthBar(ctx, f, x, y, w, flip) {
  const pct = Math.max(0, f.health / f.maxHealth);
  ctx.fillStyle = "#14101e"; ctx.fillRect(x - 3, y - 3, w + 6, 22);
  ctx.fillStyle = "#5a1f1f"; ctx.fillRect(x, y, w, 16);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, pct > 0.3 ? "#ffd166" : "#ff5a3c"); grad.addColorStop(1, "#ff8c42");
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w * (1 - pct), y, w * pct, 16); else ctx.fillRect(x, y, w * pct, 16);
  ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = flip ? "right" : "left";
  ctx.fillText(f.def.name + (f.playerIndex === 0 ? "  P1" : "  P2"), flip ? x + w : x, y + 36);
  // round pips
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < f.roundsWon ? "#ffd166" : "rgba(255,255,255,0.25)";
    ctx.beginPath(); ctx.arc(flip ? x + w - 10 - i * 18 : x + 10 + i * 18, y + 50, 6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawMatch(ctx, match) {
  ctx.save();
  if (match.shake > 0.3) ctx.translate((match.frame % 3 - 1) * match.shake * 0.6, (match.frame % 2) * match.shake * 0.4);
  drawStage(ctx, match.frame);
  drawFighter(ctx, match.p1, match.frame);
  drawFighter(ctx, match.p2, match.frame);
  // projectiles
  for (const p of match.projectiles) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.color; ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.ellipse(p.x - Math.sign(p.vx) * 18, p.y, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // sparks
  for (const s of match.sparks) {
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
  }
  // floaters
  ctx.font = "bold 17px system-ui, sans-serif"; ctx.textAlign = "center";
  for (const fl of match.floaters) { ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, fl.y); }
  ctx.restore();

  drawHealthBar(ctx, match.p1, 28, 22, 380, false);
  drawHealthBar(ctx, match.p2, STAGE.width - 408, 22, 380, true);
  // timer
  ctx.fillStyle = "#14101e"; ctx.fillRect(STAGE.width / 2 - 34, 14, 68, 44);
  ctx.fillStyle = match.timer < 600 ? "#ff5a3c" : "#fff";
  ctx.font = "bold 30px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(String(Math.ceil(match.timer / 60)), STAGE.width / 2, 48);
  ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillStyle = "#ffd9a0";
  ctx.fillText("ROUND " + match.round + "  ·  FIRST TO 2", STAGE.width / 2, 74);

  if (match.phase === "intro") {
    banner(ctx, match.phaseTime < 45 ? "ROUND " + match.round : "FIGHT!", "#ffd166");
  } else if (match.phase === "roundEnd") {
    const loser = match.winner === match.p1 ? match.p2 : match.p1;
    banner(ctx, loser.ko ? "K.O.!" : "TIME UP", "#ff5a3c");
    subBanner(ctx, match.winner.def.name + " takes the round");
  } else if (match.phase === "matchEnd") {
    banner(ctx, match.matchWinner.def.name + " WINS!", "#ffd166");
    subBanner(ctx, "Final score  KAIRO " + match.p1.roundsWon + " — " + match.p2.roundsWon + " BEX");
    ctx.font = "bold 18px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#ffd9a0";
    ctx.fillText("Press ENTER for a rematch · ESC for title", STAGE.width / 2, 362);
  }
}

function banner(ctx, text, color) {
  ctx.fillStyle = "rgba(10,6,18,0.45)"; ctx.fillRect(0, 190, STAGE.width, 110);
  ctx.font = "900 64px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = color; ctx.fillText(text, STAGE.width / 2, 262);
}
function subBanner(ctx, text) {
  ctx.font = "bold 22px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = "#fff"; ctx.fillText(text, STAGE.width / 2, 330);
}

export function drawTitle(ctx, frame, mode, selected) {
  drawStage(ctx, frame);
  ctx.fillStyle = "rgba(10,6,18,0.55)"; ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.textAlign = "center";
  ctx.font = "900 84px system-ui, sans-serif"; ctx.fillStyle = "#ffd166";
  ctx.fillText("EMBER DUEL", STAGE.width / 2, 150);
  ctx.font = "bold 20px system-ui, sans-serif"; ctx.fillStyle = "#ffe9c4";
  ctx.fillText("A two-player fighting game on one keyboard — or take on the CPU", STAGE.width / 2, 190);
  // fighter cards
  const cards = [
    { name: "KAIRO", title: "The Tide Lancer", color: "#1fb6c9", lines: ["Long reach · fast feet", "Ember Bolt projectile", "P1: A/D move · W jump · S block", "F jab · G haymaker · H bolt"] },
    { name: "BEX", title: "The Cinder Brawler", color: "#e8542f", lines: ["Heavy hits · big mitts", "Slow, huge damage", "P2: ←/→ move · ↑ jump · ↓ block", "K jab · L haymaker · ; bolt"] },
  ];
  cards.forEach((c, i) => {
    const x = 130 + i * 380, y = 230;
    ctx.fillStyle = "rgba(20,16,30,0.9)"; ctx.fillRect(x, y, 320, 180);
    ctx.strokeStyle = c.color; ctx.lineWidth = 3; ctx.strokeRect(x, y, 320, 180);
    ctx.fillStyle = c.color; ctx.font = "900 40px system-ui, sans-serif";
    ctx.fillText(c.name, x + 160, y + 52);
    ctx.fillStyle = "#ffd9a0"; ctx.font = "italic 16px system-ui, sans-serif";
    ctx.fillText(c.title, x + 160, y + 78);
    ctx.fillStyle = "#eee"; ctx.font = "15px system-ui, sans-serif";
    c.lines.forEach((ln, j) => ctx.fillText(ln, x + 160, y + 108 + j * 20));
  });
  ctx.font = "bold 22px system-ui, sans-serif"; ctx.fillStyle = "#fff";
  ctx.fillText(mode === "cpu" ? "▶  1  VS CPU        2  TWO PLAYERS" : "   1  VS CPU      ▶  2  TWO PLAYERS", STAGE.width / 2, 470);
  ctx.font = "16px system-ui, sans-serif"; ctx.fillStyle = "#ffd9a0";
  ctx.fillText("Best of 3 rounds · 60 seconds · block cuts damage · E / M dash · click a mode or press 1 / 2", STAGE.width / 2, 500);
}
