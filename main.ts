import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const projectDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appOutput = join(outputDir, 'app');
const screenshotsOutput = join(outputDir, 'screenshots');

mkdirSync(outputDir, { recursive: true });
cpSync(join(projectDir, 'app'), appOutput, { recursive: true });
mkdirSync(screenshotsOutput, { recursive: true });

const screenshotsSource = join(projectDir, 'screenshots');
if (existsSync(screenshotsSource) && statSync(screenshotsSource).isDirectory()) {
  cpSync(screenshotsSource, screenshotsOutput, { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
const dossierFile = join(outputDir, 'dossier.json');
writeFileSync(dossierFile, dossier);

function fileCount(directory: string): number {
  if (!existsSync(directory)) return 0;
  return readdirSync(directory, { recursive: true })
    .filter((entry) => statSync(join(directory, entry)).isFile()).length;
}

console.log(
  `makefun: wrote app=${fileCount(appOutput)} files, screenshots=${fileCount(screenshotsOutput)}, dossier=${statSync(dossierFile).size} bytes`,
);
