// BotArena — a replayable duel arena for autonomous bots, built for
// make.fun's "Build BotArena" bounty
// (u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b).
//
// The app itself is the static site in game/ (one self-contained index.html,
// no libraries, no network): sealed-bid delivery duels over a seeded order
// sequence, replayed with seats swapped, plus a round-robin leaderboard,
// version comparison and a developer page with JSON log export/import.
// This program is the hand-in step: it copies game/ and screenshots/ into
// the output directory and writes dossier.json, the summary the judge
// reads, using the vendored make.fun library. Output is byte-identical
// across runs: the dossier is derived only from the files on disk, never
// from the clock or the environment.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Open:       game/index.html in any desktop browser (works offline).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's limits for this competition: at most 4
// screenshots of 256 KiB each, a bounded game/ tree, bounded dossier text.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('BotArena: game, screenshots and dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused:', err.message);
  process.exitCode = 1;
}
