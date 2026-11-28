// Package the Mizan al-Bayt static site for the evaluator using only Node's standard library.
// The browser app is assembled from app/index.html, its ES modules, and its stylesheet; it
// does not need a build step or a live network connection. This script copies the app and
// any local screenshots into the selected output directory, then creates dossier.json with
// the vendored make.fun helper. Keep that helper unchanged because the evaluator expects its
// dossier format and byte limits.
//
// For local use, start the site with `node serve.ts` and visit http://localhost:8080. To
// produce an output folder outside the evaluator, run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
const shotsDir = join(here, 'screenshots');
if (existsSync(shotsDir) && statSync(shotsDir).isDirectory()) {
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const dossier = buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 });
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier);

const countFiles = (dir) => existsSync(dir) ? readdirSync(dir, { recursive: true }).filter((f) => statSync(join(dir, f)).isFile()).length : 0;
const appFiles = countFiles(join(out, 'app'));
const shotFiles = countFiles(join(out, 'screenshots'));
const bytes = statSync(dossierPath).size;
console.log(`makefun: wrote app=${appFiles} files, screenshots=${shotFiles}, dossier=${bytes} bytes`);
