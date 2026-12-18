// Seasonwheel Orchard packager (Node 22+, standard library only).
// Copies game/ plus the screenshots named in shots.json into
// MAKEFUN_OUTPUT_DIR and writes dossier.json via vendor/makefun-game.ts.

import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function copyGame(): void {
  const src = join(ROOT, 'game');
  if (!existsSync(src)) throw new DossierError(`Missing game directory: ${src}`);
  const dst = join(OUT, 'game');
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true, dereference: false });
}

function copyShots(): void {
  const manifestPath = join(ROOT, 'shots.json');
  if (!existsSync(manifestPath)) throw new DossierError(`Missing shots.json: ${manifestPath}`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as { shots?: Array<{ file?: unknown }> };
  const files = (manifest.shots ?? []).map((s) => s.file);
  if (files.length === 0 || files.some((f) => typeof f !== 'string')) {
    throw new DossierError('shots.json must list screenshot files');
  }
  const dst = join(OUT, 'screenshots');
  rmSync(dst, { recursive: true, force: true });
  mkdirSync(dst, { recursive: true });
  for (const file of files as string[]) {
    const src = join(ROOT, file);
    if (!existsSync(src)) throw new DossierError(`Missing screenshot: ${src}`);
    copyFileSync(src, join(dst, basename(file)));
  }
}

try {
  mkdirSync(OUT, { recursive: true });
  copyGame();
  copyShots();
  const dossier = buildDossier(OUT, CAPS);
  writeFileSync(join(OUT, 'dossier.json'), dossier);
  console.log(`Seasonwheel Orchard packaged to ${OUT} (dossier.json ${dossier.byteLength} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`DossierError${err.limit ? ` [limit: ${err.limit}]` : ''}: ${err.message}`);
  } else {
    console.error(`Packaging failed: ${err instanceof Error ? err.message : String(err)}`);
  }
  process.exit(1);
}
