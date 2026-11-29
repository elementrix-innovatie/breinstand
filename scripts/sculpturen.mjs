// Renders the Breinstand sculptures for the extension (the board page) and for the Web Store images. The scenes and the
// renderer live in the Elementrix website (tools/sculptures/scenes.js and beeld3d.js), so the site, the extension and the
// store use one source. Needs playwright-core and a Chromium with a GPU (Metal on a Mac).
// Run: WEBSITE=/path/to/Website PLAYWRIGHT_CORE=/path/to/playwright-core node scripts/sculpturen.mjs
// Set WEBSITE to the folder of the Elementrix website (the folder with tools/sculptures/).
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? 'playwright-core');
const website = process.env.WEBSITE;
if (!website) {
  console.error('Zet WEBSITE op de map van de Elementrix-website, bijvoorbeeld: WEBSITE=/pad/naar/Website node scripts/sculpturen.mjs');
  process.exit(1);
}
const repo = new URL('..', import.meta.url).pathname;

// [scene, file, size]: dark theme, so the floor fades into navy, the background of the board page and the store images.
const BEELDEN = [
  ['schakelaar-aan', 'extension/beeld/schakelaar-aan.webp', 720],
  ['schakelaar-uit', 'webstore/bron/schakelaar-uit.webp', 720],
];

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
const fouten = [];
page.on('pageerror', (fout) => fouten.push(fout.message));
await page.setContent('<!doctype html><body></body>');
for (const bestand of ['beeld3d.js', 'scenes.js']) {
  await page.addScriptTag({ content: readFileSync(join(website, 'tools/sculptures', bestand), 'utf8') });
}
for (const [scene, bestand, maat] of BEELDEN) {
  const data = await page.evaluate(([scene, maat]) => {
    const { scene: elementen, view } = window.SCENES[scene];
    const groot = document.createElement('canvas');
    groot.width = groot.height = maat * 2;
    window.beeld3d.render(groot, elementen, 'donker', view);
    const klein = document.createElement('canvas');
    klein.width = klein.height = maat;
    const c = klein.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(groot, 0, 0, maat, maat);
    return klein.toDataURL('image/webp', 0.9);
  }, [scene, maat]);
  if (!data.startsWith('data:image/webp')) throw new Error('Deze browser kan geen WebP schrijven.');
  const pad = join(repo, bestand);
  mkdirSync(join(pad, '..'), { recursive: true });
  writeFileSync(pad, Buffer.from(data.split(',')[1], 'base64'));
  console.log(bestand);
}
await browser.close();
if (fouten.length) {
  console.error(fouten.join('\n'));
  process.exit(1);
}
