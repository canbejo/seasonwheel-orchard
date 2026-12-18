// Packager for SEASONWHEEL ORCHARD (Node 22+ stdlib, erasable TypeScript).
// Copies game/ and the shots.json-listed screenshots into MAKEFUN_OUTPUT_DIR
// and generates canonical dossier.json using vendor/makefun-game.ts.

import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function copyRequiredDir(name: string): void {
  const src = join(ROOT_DIR, name);
  const dst = join(OUTPUT_DIR, name);
  if (!existsSync(src)) {
    throw new DossierError(`Missing required directory: ${src}`);
  }
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true, dereference: false });
}

// Only screenshots listed in shots.json enter the dossier. Extra files in
// screenshots/ (e.g. audit-evidence captures outside the locked 1280x800
// canvas scope) stay in the repo but are not packaged.
function copyListedScreenshots(): void {
  const manifestPath = join(ROOT_DIR, 'shots.json');
  if (!existsSync(manifestPath)) {
    throw new DossierError(`Missing required file: ${manifestPath}`);
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
    shots?: Array<{ file?: unknown }>;
  };
  const files = (manifest.shots ?? []).map((shot) => shot.file);
  if (files.length === 0 || files.some((f) => typeof f !== 'string')) {
    throw new DossierError('shots.json must list at least one screenshot file');
  }
  const dst = join(OUTPUT_DIR, 'screenshots');
  rmSync(dst, { recursive: true, force: true });
  mkdirSync(dst, { recursive: true });
  for (const file of files as string[]) {
    const src = join(ROOT_DIR, file);
    if (!existsSync(src)) {
      throw new DossierError(`Missing listed screenshot: ${src}`);
    }
    copyFileSync(src, join(dst, basename(file)));
  }
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyRequiredDir('game');
  copyListedScreenshots();

  const dossierBytes = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  const dossierPath = join(OUTPUT_DIR, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);

  console.log(
    `Packaged SEASONWHEEL ORCHARD -> ${OUTPUT_DIR} (dossier.json: ${dossierBytes.byteLength} bytes)`
  );
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    const capInfo = err.limit ? ` [limit: ${err.limit}]` : '';
    console.error(`DossierError${capInfo}: ${err.message}`);
    process.exit(1);
  }
  console.error(`Packaging failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
