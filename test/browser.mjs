// Loads the extension in a real Chromium. Part 1 searches the real Google with fixed school-type queries; part 2 checks
// the hiding of AI Mode links on a stand-in results page, so it does not depend on Google's page or its captcha.
// Run: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node test/browser.mjs
// Screenshots go to test/uitvoer/ (not in Git).
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const extensie = fileURLToPath(new URL('../extension', import.meta.url));
const uitvoer = fileURLToPath(new URL('./uitvoer', import.meta.url));
mkdirSync(uitvoer, { recursive: true });
const profiel = mkdtempSync(join(tmpdir(), 'breinstand-'));

const context = await chromium.launchPersistentContext(profiel, {
  channel: 'chromium',
  headless: process.env.HEADED !== '1',
  locale: 'nl-NL',
  viewport: { width: 1280, height: 900 },
  args: [`--disable-extensions-except=${extensie}`, `--load-extension=${extensie}`],
});

const resultaten = [];
const meld = (naam, ok, detail = '') => {
  resultaten.push({ naam, ok });
  console.log(`${ok ? 'OK  ' : 'FOUT'} ${naam}${detail ? `  (${detail})` : ''}`);
};
const info = (tekst) => console.log(`info ${tekst}`);
const udm = (url) => new URL(url).searchParams.getAll('udm');

async function wachtOp(voorwaarde, ms = 10000) {
  const einde = Date.now() + ms;
  while (Date.now() < einde) {
    if (await voorwaarde()) return true;
    await new Promise((klaar) => setTimeout(klaar, 200));
  }
  return false;
}

try {
  const werker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker', { timeout: 15000 }));
  const id = new URL(werker.url()).host;
  meld('extension loads, with its managed schema', true, id);
  for (const bestand of ['regels.json', 'ai-diensten.json']) {
    const regels = JSON.parse(readFileSync(join(extensie, bestand), 'utf8')).filter((regel) => regel.condition.regexFilter);
    for (const regel of regels) {
      const oordeel = await werker.evaluate(({ regex, hoofdletters }) => chrome.declarativeNetRequest.isRegexSupported({ regex, isCaseSensitive: hoofdletters }),
        { regex: regel.condition.regexFilter, hoofdletters: Boolean(regel.condition.isUrlFilterCaseSensitive) });
      meld(`Chrome accepts regex of ${bestand} rule ${regel.id}`, oordeel.isSupported, oordeel.reason ?? '');
    }
  }
  meld('style sheet registered by default', await wachtOp(async () => (await werker.evaluate(() => chrome.scripting.getRegisteredContentScripts())).length === 1));

  const pagina = context.pages()[0] ?? (await context.newPage());

  // The address Google was asked for. When Google answers with a captcha, it names that address in `continue`,
  // so the redirect done by the extension can still be read.
  async function ga(url) {
    await pagina.goto('about:blank');
    try {
      await pagina.goto(url, { waitUntil: 'domcontentloaded' });
    } catch (fout) {
      if (/ERR_BLOCKED_BY_CLIENT/.test(fout.message)) {
        // Chrome shows its error page just after the block; wait for it so the next step does not collide with it.
        await pagina.waitForURL((adres) => adres.href.startsWith('chrome-error://'), { timeout: 5000 }).catch(() => {});
        await pagina.waitForLoadState('load').catch(() => {});
        return { url: '', geblokkeerd: true };
      }
      throw fout;
    }
    // Google's cookie screen and its captcha both name the requested address in `continue`; read it there.
    const nu = new URL(pagina.url());
    if (nu.hostname.startsWith('consent.google.') || nu.pathname.startsWith('/sorry/')) return { url: nu.searchParams.get('continue') ?? '', captcha: true };
    await pagina.waitForLoadState('load').catch(() => {});
    return { url: pagina.url(), captcha: false };
  }

  // Part 1: the real Google.
  let antwoord = await ga('https://www.google.nl/search?q=spreekbeurt+over+vulkanen');
  if (antwoord.captcha) info('Google answers this headless browser with a cookie screen or captcha; part 1 reads the requested address from it');
  meld('normal search goes to Web results', udm(antwoord.url).join() === '14', antwoord.url);

  antwoord = await ga('https://www.google.nl/search?q=schrijf+een+spreekbeurt+over+vulkanen&udm=50');
  meld('AI Mode goes to Web results', udm(antwoord.url).join() === '14', antwoord.url);

  antwoord = await ga('https://www.google.com/search?q=vulkanen&udm=14&udm=50');
  meld('AI Mode behind a second udm goes to Web', udm(antwoord.url).join() === '14', antwoord.url);

  antwoord = await ga('https://www.google.nl/search?q=vulkaan&udm=2');
  meld('Images stay Images', udm(antwoord.url).join() === '2', antwoord.url);

  antwoord = await ga('https://www.google.com/ai');
  meld('google.com/ai does not end in AI Mode', !udm(antwoord.url).includes('50'), antwoord.url || pagina.url());

  // Tricks a clever pupil might try.
  const query = (url) => (url ? new URL(url).search : '');
  const trucs = [
    ['another country: google.de', 'https://www.google.de/search?q=spreekbeurt&udm=50', (a) => udm(a.url).join() === '14'],
    ['another country: google.co.uk', 'https://www.google.co.uk/search?q=spreekbeurt', (a) => udm(a.url).join() === '14'],
    ['encoded value udm=%35%30', 'https://www.google.nl/search?q=x&udm=%35%30', (a) => query(a.url).startsWith('?q=x&udm=14') && !query(a.url).includes('%35')],
    ['leading zero udm=050', 'https://www.google.nl/search?q=x&udm=050', (a) => udm(a.url).join() === '14'],
    ['capitals UDM=50', 'https://www.google.nl/search?q=x&UDM=50', (a) => a.geblokkeerd],
    ['encoded key %75dm=50', 'https://www.google.nl/search?q=x&%75dm=50', (a) => a.geblokkeerd],
    ['News tab with encoded AI Mode', 'https://www.google.nl/search?q=x&tbm=nws&udm=%35%30', (a) => query(a.url).startsWith('?q=x&tbm=nws') && udm(a.url).length === 0],
    ['unknown tab tbm=foo', 'https://www.google.nl/search?q=x&tbm=foo', (a) => udm(a.url).join() === '14'],
    ['ChatGPT', 'https://chatgpt.com/', (a) => a.geblokkeerd],
    ['Gemini app', 'https://gemini.google.com/app', (a) => a.geblokkeerd],
    ['Copilot', 'https://copilot.microsoft.com/', (a) => a.geblokkeerd],
    ['Bing Copilot search', 'https://www.bing.com/copilotsearch?q=spreekbeurt', (a) => a.geblokkeerd],
    ['Gemini Notebook (NotebookLM)', 'https://notebooklm.google.com/', (a) => a.geblokkeerd],
    ['Google Lens with AI answers', 'https://lens.google.com/', (a) => a.geblokkeerd],
    ['Lens results inside Search', 'https://www.google.nl/search?vsrid=x&udm=26&lns_mode=un', (a) => udm(a.url).join() === '14'],
  ];
  for (const [naam, adres, goed] of trucs) {
    antwoord = await ga(adres);
    meld(`trick blocked: ${naam}`, goed(antwoord), antwoord.geblokkeerd ? 'blocked' : antwoord.url);
  }
  antwoord = await ga('https://duckduckgo.com/?q=spreekbeurt+over+vulkanen');
  meld('DuckDuckGo goes to its no-AI search', new URL(pagina.url()).hostname === 'noai.duckduckgo.com', pagina.url());
  await pagina.screenshot({ path: join(uitvoer, 'met-breinstand-duckduckgo.png') });

  // Part 2: a stand-in results page with the links Google shows, served in place of the real one.
  const gevraagd = [];
  const nep = `<!doctype html><meta charset="utf-8"><title>Zoeken</title><body style="font:16px sans-serif;padding:24px">
    <form action="/search"><input name="q" value="vulkanen"><input type="hidden" name="udm" value="14"></form>
    <nav><a id="ai" href="/search?q=vulkanen&udm=50">AI-modus</a> <a id="alles" href="/search?q=vulkanen">Alles</a> <a id="foto" href="/search?q=vulkanen&udm=2">Afbeeldingen</a></nav></body>`;
  await context.route(/^https:\/\/www\.google\.nl\/search/, (route) => {
    gevraagd.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: nep });
  });
  await pagina.goto('https://www.google.nl/search?q=vulkanen', { waitUntil: 'load' });
  const zichtbaar = (selector) => pagina.locator(selector).isVisible();
  meld('stand-in page: the request arrived as Web results', udm(gevraagd.at(-1) ?? '').join() === '14', gevraagd.at(-1));
  meld('stand-in page: AI Mode link hidden', !(await zichtbaar('#ai')));
  meld('stand-in page: other tabs visible', (await zichtbaar('#alles')) && (await zichtbaar('#foto')));
  await pagina.screenshot({ path: join(uitvoer, 'met-breinstand-nep-pagina.png') });
  await pagina.locator('#ai').evaluate((link) => link.click());
  await pagina.waitForTimeout(800);
  meld('stand-in page: clicking AI Mode anyway lands on Web', udm(gevraagd.at(-1)).join() === '14', gevraagd.at(-1));

  // The bypasses from the pentest of 29 November 2026, in a real Chromium. Answered by a stand-in, so a regression would
  // show here without any traffic to Google or an AI service.
  const omweg = /ipv[46]\.google\.com|\.translate\.goog|google\.[a-z.]+\.\/|lmarena\.ai|openrouter\.ai|chat\.z\.ai|t3\.chat|blackbox\.ai|search\.brave\.com|bing\.com\/search|m365\.cloud\.microsoft/;
  await context.route(omweg, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<p>stand-in</p>' }));
  for (const url of [
    'https://ipv4.google.com/search?q=spreekbeurt&udm=50', 'https://ipv6.google.com/search?q=spreekbeurt&udm=50',
    'https://www-google-com.translate.goog/search?q=spreekbeurt&udm=50&_x_tr_sl=auto&_x_tr_tl=nl', 'https://www.google.com./search?q=spreekbeurt&udm=50',
    'https://chatgpt-com.translate.goog/', 'https://gemini-google-com.translate.goog/app', 'https://lmarena.ai/', 'https://openrouter.ai/chat',
    'https://search.brave.com/search?q=spreekbeurt', 'https://www.bing.com/search?q=spreekbeurt', 'https://m365.cloud.microsoft/chat',
  ]) {
    const proef = await context.newPage();
    const fout = await proef.goto(url, { timeout: 8000 }).then(() => null, (e) => e.message);
    meld(`pentest bypass blocked: ${new URL(url).host}${new URL(url).pathname}`, /ERR_BLOCKED_BY_CLIENT/.test(fout ?? ''), fout ? '' : proef.url());
    await proef.close();
  }
  await context.unroute(omweg);

  // The pop-up.
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${id}/popup.html`);
  await popup.locator('#tekst').filter({ hasText: /./ }).waitFor({ timeout: 5000 });
  const kop = await popup.locator('#kop').innerText();
  meld('pop-up explains the stand', /staat uit/.test(kop), kop);
  meld('without a school lesson code there is no code field', await popup.locator('#invoer').isHidden());
  const poging = await popup.evaluate(() => chrome.runtime.sendMessage({ soort: 'lescode', code: '123456' }));
  meld('without a school lesson code a sent code opens nothing', poging?.ok === false, poging?.melding);
  await werker.evaluate(() => chrome.storage.local.set({ ontgrendeldTot: Date.now() + 30 * 60 * 1000 }));
  await popup.reload();
  await popup.locator('#tekst').filter({ hasText: /./ }).waitFor({ timeout: 5000 });
  meld('a forged unlock without a school lesson code is ignored', /staat uit/.test(await popup.locator('#kop').innerText()));
  await werker.evaluate(() => chrome.storage.local.remove('ontgrendeldTot'));
  await popup.screenshot({ path: join(uitvoer, 'popup.png') });
  await popup.close();

  // Teacher mode and lesson code, through the test panel: this unpacked copy is a test installation.
  // A fresh sentence per run: a sentence printed anywhere is refused, like a school's copy of the guide's example.
  const GEHEIM = `testzin ${crypto.randomUUID()}`;
  const regelsAan = async () => (await werker.evaluate(() => chrome.declarativeNetRequest.getEnabledRulesets())).length === 2;
  const paneel = await context.newPage();
  await paneel.goto(`chrome-extension://${id}/test.html`);
  await paneel.locator('#status').filter({ hasText: /./ }).waitFor({ timeout: 5000 });
  meld('test panel opens and can be used in a test installation', await paneel.locator('#formulier button[type=submit]').isEnabled());

  await werker.evaluate((geheim) => chrome.storage.local.set({ testbeleid: { rol: 'leraar', lescode: geheim, lesduur: 120, lescodeAltijd: true } }), GEHEIM);
  meld('teacher: AI is on', await wachtOp(async () => !(await regelsAan())));
  await paneel.goto(`chrome-extension://${id}/popup.html`);
  const lescodePatroon = /^\d{3} \d{3} \d{3}$/;
  await paneel.locator('#code').filter({ hasText: lescodePatroon }).waitFor({ timeout: 5000 });
  meld('teacher pop-up: AI always on, with a nine-digit lesson code', /altijd aan/.test(await paneel.locator('#kop').innerText()));
  const lesduurOpties = (pagina) => pagina.locator('#lesduur option').evaluateAll(opties => opties.map(optie => optie.value));
  meld('teacher can choose 30, 60, 90 or 120 minutes', (await lesduurOpties(paneel)).join(',') === '30,60,90,120');
  antwoord = await ga('https://www.google.nl/search?q=schrijf+een+spreekbeurt&udm=50');
  meld('teacher: AI Mode stays open', udm(antwoord.url).includes('50'), antwoord.url);

  // Check a school's lower maximum and choose a duration in the teacher's normal UI.
  await werker.evaluate((geheim) => chrome.storage.local.set({
    testbeleid: { rol: 'leraar', lescode: geheim, lesduur: 60, lescodeAltijd: true },
  }), GEHEIM);
  const knop = await context.newPage();
  await knop.goto(`chrome-extension://${id}/popup.html`);
  await knop.locator('#code').filter({ hasText: lescodePatroon }).waitFor({ timeout: 5000 });
  meld('teacher options respect a 60-minute school limit', (await lesduurOpties(knop)).join(',') === '30,60');
  const codeVoorKeuze = await knop.locator('#code').innerText();
  await knop.locator('#lesduur').selectOption('30');
  await wachtOp(async () => (await knop.locator('#code').innerText()) !== codeVoorKeuze);
  const inPopup = await knop.locator('#code').innerText();
  meld('teacher choice updates the nine-digit lesson code', lescodePatroon.test(inPopup) && inPopup !== codeVoorKeuze);

  const [bord] = await Promise.all([context.waitForEvent('page'), knop.click('#bord')]);
  await bord.waitForLoadState();
  const bordAdres = new URL(bord.url());
  meld('teacher pop-up: the button opens the board page with the selected duration',
    bordAdres.pathname === '/bord.html' && bordAdres.hash === '#duur=30');
  await bord.locator('#code-c').filter({ hasText: /^\d{3}$/ }).waitFor({ timeout: 5000 });
  const cijfers = await bord.locator('#code > span').allTextContents();
  const opBord = cijfers.join(' ');
  meld('board page: the same lesson code as in the teacher pop-up', opBord === inPopup);
  meld('board page: shows the selected lesson length', (await bord.locator('#duur').innerText()) === '30 minuten');
  await bord.screenshot({ path: join(uitvoer, 'bord.png') });

  await werker.evaluate((geheim) => chrome.storage.local.set({ testbeleid: { stand: 'uit', lescode: geheim, lesduur: 60, lescodeAltijd: true } }), GEHEIM);
  meld('pupil: AI is off', await wachtOp(regelsAan));
  await bord.reload();
  await bord.locator('#anders').waitFor({ state: 'visible', timeout: 5000 });
  meld('board page: a pupil sees no code', (await bord.locator('#code').innerText()).trim() === '' && (await bord.locator('#leraar').isHidden()));
  await bord.close();
  if (!knop.isClosed()) await knop.close();
  await paneel.reload();
  await paneel.locator('#invoer').waitFor({ state: 'visible', timeout: 5000 });
  await paneel.fill('#veld', '000 000 000');
  await paneel.click('#invoer button');
  await paneel.locator('#melding').filter({ hasText: /./ }).waitFor({ timeout: 5000 });
  meld('pupil: a wrong code is refused', /klopt niet/.test(await paneel.locator('#melding').innerText()) && (await regelsAan()));
  await paneel.fill('#veld', opBord);
  const voorLes = Date.now();
  await paneel.click('#invoer button');
  meld('pupil: the code from the board opens AI', await wachtOp(async () => !(await regelsAan())));
  const { ontgrendeldTot } = await werker.evaluate(() => chrome.storage.local.get('ontgrendeldTot'));
  const dertigMinuten = 30 * 60 * 1000;
  meld('pupil: AI is available for the selected 30 minutes',
    ontgrendeldTot >= voorLes + dertigMinuten && ontgrendeldTot <= Date.now() + dertigMinuten);
  await paneel.locator('#stoppen').waitFor({ state: 'visible', timeout: 5000 });
  meld('pupil pop-up says until when', /AI staat aan tot \d\d:\d\d/.test(await paneel.locator('#kop').innerText()), await paneel.locator('#kop').innerText());
  antwoord = await ga('https://www.google.nl/search?q=schrijf+een+spreekbeurt&udm=50');
  meld('pupil during the lesson: AI Mode is open', udm(antwoord.url).includes('50'), antwoord.url);
  await paneel.click('#stoppen button');
  meld('pupil: ending the lesson closes AI at once', await wachtOp(regelsAan));
  antwoord = await ga('https://www.google.nl/search?q=schrijf+een+spreekbeurt&udm=50');
  meld('pupil after the lesson: AI Mode goes to Web again', udm(antwoord.url).join() === '14', antwoord.url);
  await werker.evaluate(() => chrome.storage.local.remove(['testbeleid', 'ontgrendeldTot', 'fouten']));
  await paneel.close();

  // Control run: switch the rules off, as stand 'aan' does, and look again.
  // Through the stand 'aan' itself, so the check every minute keeps the rules off instead of switching them back on.
  await werker.evaluate(() => chrome.storage.local.set({ testbeleid: { stand: 'aan' } }));
  meld('control: stand aan switches the rules off', await wachtOp(async () => (await werker.evaluate(async () => (await chrome.declarativeNetRequest.getEnabledRulesets()).length === 0
    && (await chrome.scripting.getRegisteredContentScripts()).length === 0))));
  await pagina.goto('https://www.google.nl/search?q=vulkanen', { waitUntil: 'load' });
  meld('control: without the rules the search is left alone', udm(gevraagd.at(-1)).length === 0, gevraagd.at(-1));
  meld('control: without the rules the AI Mode link shows', await zichtbaar('#ai'));
  await context.unroute(/^https:\/\/www\.google\.nl\/search/);
  antwoord = await ga('https://www.google.nl/search?q=schrijf+een+spreekbeurt+over+vulkanen&udm=50');
  meld('control: without the rules real AI Mode stays AI Mode', udm(antwoord.url).includes('50'), antwoord.url);
  antwoord = await ga('https://www.google.com/ai');
  info(`without the rules google.com/ai leads to ${antwoord.url || pagina.url()}`);
} catch (fout) {
  meld('run finished', false, fout.message);
} finally {
  await context.close();
  rmSync(profiel, { recursive: true, force: true });
}

const fouten = resultaten.filter((resultaat) => !resultaat.ok).length;
console.log(`\n${resultaten.length - fouten} of ${resultaten.length} checks passed. Screenshots: ${uitvoer}`);
process.exit(fouten ? 1 : 0);
