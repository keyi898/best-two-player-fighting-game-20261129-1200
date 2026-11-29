# Ember Duel — a two-player fighting game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/keyi898/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/keyi898/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Duel** is an original two-player fighting game for the desktop browser.
KAIRO, the Tide Lancer — tall, teal, long reach, fast feet — faces BEX, the
Cinder Brawler — short, orange, slow haymakers that delete health bars — on
the Ember Docks at dusk. Best of 3 rounds, 60 seconds each.

## How to open

Serve the `game/` folder with any static file server and open it in desktop
Chrome, e.g. `python3 -m http.server` inside `game/`, then visit the page.
No network requests, no build step, no dependencies.

## Controls

- **Mode select:** press `1` for VS CPU, `2` for two players on one keyboard
  (or click the left/right half of the title screen).
- **Player 1 (KAIRO):** `A`/`D` move · `W` jump · `S` block/crouch · `F` jab ·
  `G` haymaker · `H` Ember Bolt projectile · `E` dash. `S`+`F` = low sweep.
- **Player 2 (BEX):** `←`/`→` move · `↑` jump · `↓` block/crouch · `K` jab ·
  `L` haymaker · `;` Ember Bolt · `M` dash. `↓`+`K` = low sweep.
- Attack in the air for an air kick. Blocking cuts damage to a chip and
  shows a shield arc. `ENTER` = rematch after a match, `ESC` = title screen.

## Under the hood

- `game/src/fighters.js` — fighter definitions, the move table (startup /
  active / recovery / range / damage / hitstun per move), hitbox helpers.
- `game/src/combat.js` — the pure simulation: movement, gravity, attacks,
  blocking, projectiles, hit-stop, screen shake, round flow, and the CPU
  opponent's decision logic. No DOM, so it is play-tested headlessly in Node.
- `game/src/input.js` — two-player keyboard mapping on one keyboard.
- `game/src/render.js` — canvas drawing: stage, vector fighters with
  distinct silhouettes, health bars, round pips, banners, sparks, floaters.
- `game/src/audio.js` — WebAudio-synthesised hits, blocks, projectiles and a
  bass loop. No audio files.
- `game/src/shots.js` — deterministic `?shot=` staging used for screenshots.
- `game/src/main.js` — boot, screen flow and the game loop.

Feel details: every hit triggers hit-stop frames and a small screen shake,
sparks and a damage floater mark the contact point, and blocked hits read
differently (blue sparks, "BLOCK" floater, chip damage).

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to the output directory and writes
`dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.
