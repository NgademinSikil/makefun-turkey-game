// GOBBLE RUN — the hand-in program for turkey-run-game-01.
//
// It copies the playable game and its screenshots into the output directory
// and writes dossier.json with buildDossier from the kit's vendored library,
// exactly the shape the gate rebuilds and compares byte for byte.
// Runs on Node 22 with the standard library only; no network, no installs.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const gameDir = join(here, 'game');
if (!existsSync(join(gameDir, 'index.html'))) {
  fail('game/index.html is missing — nothing to hand in');
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });

mkdirSync(join(out, 'screenshots'), { recursive: true });
const shotsDir = join(here, 'screenshots');
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

// Integrity guard: a hand-in that silently lost its dossier or its game
// must fail loudly here, never reach the gate as a broken entry.
const dossierPath = join(out, 'dossier.json');
if (!existsSync(dossierPath)) fail('dossier.json was not written');
const dossierText = readFileSync(dossierPath, 'utf8');
if (dossierText.length === 0) fail('dossier.json is empty');
try {
  JSON.parse(dossierText);
} catch {
  fail('dossier.json is not valid JSON');
}
if (!existsSync(join(out, 'game', 'index.html'))) {
  fail('game/index.html did not land in the output');
}

console.log(`GOBBLE RUN handed in: game/ + screenshots/ + dossier.json in ${out}`);
