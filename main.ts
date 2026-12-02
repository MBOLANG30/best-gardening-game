// Taman Senja — make.fun hand-in program (Node 22, standard library only).
//
// The game is plain static files in game/ (game/index.html plus ES modules under
// game/src/) and its screenshots in screenshots/. This program hands them in: it
// empties the output folder's *contents* (never the folder itself — the grader
// mounts it), copies game/ and screenshots/ in, and writes /output/dossier.json
// with buildDossier from the vendored make.fun library.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps matching the gate: text cap shapes the dossier; the rest refuse an entry
// the scorer would refuse (too many/large screenshots, game/ too big or too many files).
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function emptyOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function handIn(): void {
  emptyOutputDir(outputDir);
  const gameDir = join(repoRoot, 'game');
  if (!existsSync(gameDir)) {
    console.error('main.ts: game/ is missing from the repository');
    process.exitCode = 1;
    return;
  }
  cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
  const indexHtml = join(outputDir, 'game', 'index.html');
  if (!existsSync(indexHtml)) {
    console.error('main.ts: game/index.html is missing after copy');
    process.exitCode = 1;
    return;
  }
  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
  } else {
    mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  }
  try {
    const dossier = buildDossier(outputDir, dossierCaps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`main.ts: wrote ${outputDir}/dossier.json`);
}

handIn();
