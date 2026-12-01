import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const [map, uit] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  try { const pad = join(map, decodeURIComponent(new URL(req.url, 'http://x').pathname)); res.writeHead(200, { 'content-type': types[extname(pad)] ?? 'text/plain' }); res.end(readFileSync(pad)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0, '127.0.0.1');
await new Promise((klaar) => server.on('listening', klaar));
const basis = `http://127.0.0.1:${server.address().port}/popup.html`;
const browser = await chromium.launch();
// A fresh sentence per run: printed sentences are refused by Breinstand, like a school's copy of the guide's example.
const geheim = `afbeeldingen ${crypto.randomUUID()}`;
// A Tuesday morning, because the lesson code only works on school days during the day.
const DINSDAG = new Date('2026-12-01T10:04:00+01:00');
async function maak(naam, managed, local, invullen) {
  const page = await browser.newPage({ viewport: { width: 320, height: 200 }, deviceScaleFactor: 2 });
  await page.clock.setFixedTime(DINSDAG);
  await page.addInitScript(([m, l]) => { window.chrome = { storage: { managed: { get: async () => m }, local: { get: async () => l } }, runtime: { sendMessage: async () => ({ ok: true }) } }; }, [managed, local]);
  await page.goto(basis);
  await page.locator('#kop').filter({ hasText: /./ }).waitFor();
  await page.waitForTimeout(300);
  if (invullen) await page.fill('#veld', invullen);
  await page.locator('body').screenshot({ path: `${uit}/pop-${naam}.png` });
  const code = await page.locator('#code').textContent().catch(() => '');
  await page.close();
  return code;
}
await maak('uit', {}, {});
const code = await maak('leraar', { rol: 'leraar', lescode: geheim, lesduur: 120 }, {});
await maak('leerling', { lescode: geheim }, {}, code);
await maak('open', { lescode: geheim }, { ontgrendeldTot: Date.now() + 47 * 60000 });
// The board page as the teacher sees it, at the size of a Web Store screenshot.
const bord = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await bord.clock.setFixedTime(DINSDAG);
await bord.addInitScript((m) => { window.chrome = { storage: { managed: { get: async () => m }, local: { get: async () => ({}) } } }; }, { rol: 'leraar', lescode: geheim, lesduur: 120 });
await bord.goto(basis.replace('popup.html', 'bord.html#duur=60'));
await bord.locator('#code-b').filter({ hasText: /\d{3}/ }).waitFor();
await bord.evaluate(() => document.fonts.ready);
await bord.waitForTimeout(300);
await bord.screenshot({ path: `${uit}/bord-1280.png` });
await bord.close();
console.log('Breinstand-schermafbeeldingen gemaakt.');
await browser.close(); server.close();
