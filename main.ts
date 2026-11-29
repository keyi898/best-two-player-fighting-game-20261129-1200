// main.ts — Ember Duel hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with buildDossier.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

// Preflight: fail loudly before copying anything if the hand-in is incomplete.
for (const required of ["game/index.html", "screenshots"]) {
  if (!existsSync(join(repoDir, required))) {
    throw new Error(`hand-in preflight: missing ${required} in repository`);
  }
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(repoDir, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
