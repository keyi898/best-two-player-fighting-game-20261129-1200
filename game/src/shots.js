// shots.js — deterministic screenshot staging. When the page is opened with
// ?shot=<name>&seed=1, the game stages a fixed scene, steps it a fixed
// number of frames and freezes, so screenshots are real renders of the game.

import { makeMatch, stepMatch } from "./combat.js";
import { FIGHTER_DEFS } from "./fighters.js";
import { EMPTY_INPUT } from "./input.js";

export const SHOT_NAMES = ["cover", "title", "special", "winner"];

function inputWith(patch) { return { ...EMPTY_INPUT, ...patch }; }

export function stageShot(name) {
  const match = makeMatch(FIGHTER_DEFS[0], FIGHTER_DEFS[1], "versus");
  const step = (a, b, n) => { for (let i = 0; i < n; i++) stepMatch(match, a, b); };
  const idle = EMPTY_INPUT;

  if (name === "title") return { screen: "title", match, mode: "cpu" };

  // skip intro
  step(idle, idle, 85);

  if (name === "cover") {
    // walk together, then KAIRO lands a haymaker on BEX mid-swing
    step(inputWith({ right: true }), inputWith({ left: true }), 46);
    match.p1.health = 82; match.p2.health = 64;
    step(inputWith({ heavy: true }), idle, 13);
    match.hitstop = 0;
    step(idle, idle, 8); // let the white hit-flash decay; sparks and the -12 floater remain
    return { screen: "match", match, mode: "versus" };
  }
  if (name === "special") {
    match.p1.x = 240; match.p2.x = 760;
    match.p1.health = 90; match.p2.health = 78;
    step(inputWith({ special: true }), idle, 12);
    step(idle, idle, 26);
    return { screen: "match", match, mode: "versus" };
  }
  if (name === "winner") {
    match.p1.roundsWon = 1; match.p2.roundsWon = 1; match.round = 3;
    match.p2.health = 8;
    step(inputWith({ right: true }), inputWith({ left: true }), 46);
    step(inputWith({ heavy: true }), idle, 16);
    step(idle, idle, 160);
    return { screen: "match", match, mode: "versus" };
  }
  return { screen: "title", match, mode: "cpu" };
}
