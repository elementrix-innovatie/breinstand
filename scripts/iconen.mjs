// Draws the icon (a power switch: Breinstand is a mode the school switches) and saves it as PNG in the sizes Chrome needs.
// Elementrix house style: navy ground, white shapes, straight ends like the three bars of the mark, a small radius.
// The 128 px icon keeps 16 px of transparent space around 96 px of artwork, as the Chrome Web Store asks;
// the toolbar sizes use the full square.
// Run: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node scripts/iconen.mjs
import { mkdirSync } from 'node:fs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const teken = `<rect width="96" height="96" rx="8" fill="#071A3D"/>
  <path d="M32.9 30.5A26 26 0 1 0 63.1 30.5" fill="none" stroke="#fff" stroke-width="9"/>
  <rect x="43.5" y="16" width="9" height="35" fill="#fff"/>`;
const svg = (maat) => maat === 128
  ? `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="-16 -16 128 128">${teken}</svg>`
  : `<svg xmlns="http://www.w3.org/2000/svg" width="${maat}" height="${maat}" viewBox="0 0 96 96">${teken}</svg>`;

mkdirSync(new URL('../extension/icons/', import.meta.url), { recursive: true });
const browser = await chromium.launch();
for (const maat of [16, 32, 48, 128]) {
  const page = await browser.newPage({ viewport: { width: maat, height: maat } });
  await page.setContent(`<style>html,body{margin:0;background:transparent}</style>${svg(maat)}`);
  await page.screenshot({ path: new URL(`../extension/icons/${maat}.png`, import.meta.url).pathname, omitBackground: true });
  await page.close();
}
await browser.close();
