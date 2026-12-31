// Moonlight Curling entry builder (Node 22+, standard library only).
// Copies game/ and screenshots/ into /output (or ./out locally) and writes
// dossier.json — via vendor/makefun-game.ts buildDossier when the official
// kit file is present, otherwise with a local fallback of the same shape.
import { cp, mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const out = existsSync('/output') || process.env.MAKEFUN_OUTPUT ? '/output' : join(root, 'out');

async function listFiles(dir: string, base = dir): Promise<string[]> {
  const outFiles: string[] = [];
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    if ((await stat(p)).isDirectory()) outFiles.push(...await listFiles(p, base));
    else outFiles.push(p.slice(base.length + 1));
  }
  return outFiles.sort();
}

await mkdir(out, { recursive: true });
await cp(join(root, 'game'), join(out, 'game'), { recursive: true });
await cp(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const meta = {
  title: 'Moonlight Curling',
  description:
    'A complete original curling game for desktop browsers: top-down sheet and house, ' +
    'aim/power/curl shot-making, sweeping that changes line and distance, believable ' +
    'stone collisions, a simulating AI skip (draws, take-outs, guards), real curling ' +
    'scoring, hammer, four ends plus an extra end on a tie, and synthesized sound. ' +
    'Keyboard and mouse, fully offline, no build step.',
  controls: 'Mouse aim, Q/E curl, hold/release mouse or Space to throw, hold mouse/S to sweep, R restart',
  gameDir: 'game',
  screenshotsDir: 'screenshots',
  files: {
    game: await listFiles(join(root, 'game')),
    screenshots: await listFiles(join(root, 'screenshots')),
  },
};

const vendorPath = join(root, 'vendor', 'makefun-game.ts');
let dossier: unknown = null;
if (existsSync(vendorPath)) {
  const vendor = await import(vendorPath);
  if (typeof vendor.buildDossier === 'function') dossier = await vendor.buildDossier(meta);
}
if (!dossier) dossier = { ...meta, generatedBy: 'main.ts fallback (vendor/makefun-game.ts not present)' };

await writeFile(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log(`Wrote ${join(out, 'game')}, ${join(out, 'screenshots')}, ${join(out, 'dossier.json')}`);
