import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pasToe, ontgrendel, vergrendel, REGELSETS, CSS_ID, MAX_POGINGEN, WACHTTIJD_MS } from '../extension/toepassen.js';
import { huidigeCode } from '../extension/lescode.js';

const manifest = JSON.parse(readFileSync(new URL('../extension/manifest.json', import.meta.url)));
const GEHEIM = 'proefzin alleen voor de unittests van breinstand';

// A small fake of the chrome APIs. The manifest enables both rule sets at install time.
function nepChrome(config, { managedFaalt = false, installType = 'admin', lokaal = {} } = {}) {
  const staat = { regelsets: [...REGELSETS], scripts: [], lokaal: structuredClone(lokaal) };
  return {
    staat,
    runtime: { getManifest: () => manifest },
    management: { getSelf: async () => ({ installType }) },
    storage: {
      managed: { get: async () => { if (managedFaalt) throw new Error('geen beleid'); return config; } },
      local: {
        get: async (sleutels) => Object.fromEntries([].concat(sleutels).filter((s) => s in staat.lokaal).map((s) => [s, staat.lokaal[s]])),
        set: async (waarden) => { Object.assign(staat.lokaal, structuredClone(waarden)); },
        remove: async (sleutel) => { delete staat.lokaal[sleutel]; },
      },
    },
    declarativeNetRequest: {
      getEnabledRulesets: async () => [...staat.regelsets],
      updateEnabledRulesets: async ({ enableRulesetIds = [], disableRulesetIds = [] }) => {
        staat.regelsets = [...new Set([...staat.regelsets.filter((id) => !disableRulesetIds.includes(id)), ...enableRulesetIds])];
      },
    },
    scripting: {
      getRegisteredContentScripts: async ({ ids }) => staat.scripts.filter((script) => ids.includes(script.id)),
      registerContentScripts: async (scripts) => {
        for (const script of scripts) {
          if (staat.scripts.some((bestaand) => bestaand.id === script.id)) throw new Error('dubbel');
          staat.scripts.push(script);
        }
      },
      unregisterContentScripts: async ({ ids }) => { staat.scripts = staat.scripts.filter((script) => !ids.includes(script.id)); },
    },
  };
}

// Tuesday 1 December 2026 in Amsterdam.
const dinsdag = (uur, minuut = 0) => new Date(Date.UTC(2026, 11, 1, uur - 1, minuut));
const blokkeert = (api) => api.staat.regelsets.length === REGELSETS.length && api.staat.scripts.length === 1;
const vrij = (api) => api.staat.regelsets.length === 0 && api.staat.scripts.length === 0;

test('default: rules on and AI Mode links hidden', async () => {
  const api = nepChrome({});
  assert.equal(await pasToe(api, dinsdag(10)), true);
  assert.deepEqual(api.staat.regelsets, REGELSETS);
  assert.deepEqual(api.staat.scripts.map((script) => script.id), [CSS_ID]);
});

test('no readable policy still means AI off', async () => {
  const api = nepChrome({ stand: 'aan' }, { managedFaalt: true });
  assert.equal(await pasToe(api, dinsdag(10)), true);
  assert.ok(blokkeert(api));
});

test('aan removes the rules and the style sheet', async () => {
  const api = nepChrome({ stand: 'aan' });
  await pasToe(api, dinsdag(10));
  assert.ok(vrij(api));
});

test('begeleid opens for the lesson and closes after, and repeated checks change nothing', async () => {
  const api = nepChrome({ stand: 'begeleid', lestijden: [{ dag: 'di', van: '10:00', tot: '11:00' }] });
  await pasToe(api, dinsdag(9));
  await pasToe(api, dinsdag(9));
  assert.ok(blokkeert(api));
  await pasToe(api, dinsdag(10));
  assert.ok(vrij(api));
  await pasToe(api, dinsdag(11));
  assert.ok(blokkeert(api));
});

test('the style sheet runs on Google search pages only, not on Gmail, Docs or DuckDuckGo', async () => {
  const api = nepChrome({});
  await pasToe(api, dinsdag(10));
  const paginas = api.staat.scripts[0].matches;
  assert.ok(paginas.includes('https://www.google.nl/*') && paginas.includes('https://www.google.de/*'));
  assert.ok(paginas.every((patroon) => /^https:\/\/(www\.)?google\.[a-z.]+\/\*$/.test(patroon)));
});

test("the teacher's code opens AI for the lesson length, then it closes by itself", async () => {
  const api = nepChrome({ lescode: GEHEIM, lesduur: 45 });
  await pasToe(api, dinsdag(10));
  const { code } = await huidigeCode(GEHEIM, dinsdag(10, 2));
  assert.deepEqual(await ontgrendel(api, code, dinsdag(10, 3)), { ok: true });
  assert.ok(vrij(api));
  await pasToe(api, dinsdag(10, 47));
  assert.ok(vrij(api), 'still inside 45 minutes');
  await pasToe(api, dinsdag(10, 48));
  assert.ok(blokkeert(api), 'closed after 45 minutes');
});

test('a teacher-selected duration determines when the restrictions return', async () => {
  const api = nepChrome({ lescode: GEHEIM, lesduur: 60 });
  const { code } = await huidigeCode(GEHEIM, dinsdag(10), 30);
  assert.match(code, /^\d{9}$/);
  assert.equal((await ontgrendel(api, code.match(/.{3}/g).join(' '), dinsdag(10, 1))).ok, true);
  await pasToe(api, dinsdag(10, 30));
  assert.ok(vrij(api));
  await pasToe(api, dinsdag(10, 31));
  assert.ok(blokkeert(api));
});

test('a signed duration respects the school maximum and the fixed half-hour choices', async () => {
  const api = nepChrome({ lescode: GEHEIM, lesduur: 60 });
  await pasToe(api, dinsdag(10));
  const { code } = await huidigeCode(GEHEIM, dinsdag(10), 30);
  assert.equal((await ontgrendel(api, `060${code.slice(3)}`, dinsdag(10))).ok, false);
  const { code: teLang } = await huidigeCode(GEHEIM, dinsdag(10), 90);
  assert.equal((await ontgrendel(api, teLang, dinsdag(10))).ok, false);
  const { code: geenKeuze } = await huidigeCode(GEHEIM, dinsdag(10), 45);
  assert.equal((await ontgrendel(api, geenKeuze, dinsdag(10))).ok, false);
  assert.equal((await ontgrendel(api, code, dinsdag(10, 21))).ok, false);
  assert.ok(blokkeert(api));
});

test('the previous code still defaults to one hour and a selected two-hour code is accepted', async () => {
  const api = nepChrome({ lescode: GEHEIM });
  const nu = dinsdag(10);
  const { code: oud } = await huidigeCode(GEHEIM, nu);
  assert.equal((await ontgrendel(api, oud, nu)).ok, true);
  assert.equal(api.staat.lokaal.ontgrendeldTot, dinsdag(11).getTime());
  const { code: nieuw } = await huidigeCode(GEHEIM, nu, 120);
  assert.equal((await ontgrendel(api, nieuw, nu)).ok, true);
  assert.equal(api.staat.lokaal.ontgrendeldTot, dinsdag(12).getTime());
});

test('an old session with over two hours left is cleared and does not reopen later', async () => {
  const api = nepChrome({ lescode: GEHEIM }, { lokaal: { ontgrendeldTot: dinsdag(13).getTime() } });
  await pasToe(api, dinsdag(10));
  assert.ok(blokkeert(api));
  await pasToe(api, dinsdag(11, 5));
  assert.ok(blokkeert(api));
});

test('a pupil can end the lesson early', async () => {
  const api = nepChrome({ lescode: GEHEIM });
  const { code } = await huidigeCode(GEHEIM, dinsdag(10));
  await ontgrendel(api, code, dinsdag(10));
  assert.ok(vrij(api));
  await vergrendel(api, dinsdag(10, 5));
  assert.ok(blokkeert(api));
});

test('an old code, a wrong code, or a school without a code does not open AI', async () => {
  const api = nepChrome({ lescode: GEHEIM });
  await pasToe(api, dinsdag(10));
  const { code } = await huidigeCode(GEHEIM, dinsdag(8));
  assert.equal((await ontgrendel(api, code, dinsdag(10))).ok, false, 'code from two hours ago');
  assert.ok(blokkeert(api));
  const zonder = nepChrome({});
  const { code: goed } = await huidigeCode(GEHEIM, dinsdag(10));
  assert.deepEqual(await ontgrendel(zonder, goed, dinsdag(10)), { ok: false, melding: 'Je school heeft geen lescode ingesteld.' });
});

test('guessing is stopped after five wrong codes for ten minutes', async () => {
  const api = nepChrome({ lescode: GEHEIM });
  const { code } = await huidigeCode(GEHEIM, dinsdag(10));
  const fout = code === '000000' ? '111111' : '000000';
  for (let poging = 0; poging < MAX_POGINGEN; poging += 1) assert.equal((await ontgrendel(api, fout, dinsdag(10))).ok, false);
  const geblokt = await ontgrendel(api, code, dinsdag(10, 1));
  assert.equal(geblokt.ok, false, 'even the right code waits');
  assert.match(geblokt.melding, /Te vaak/);
  const later = new Date(dinsdag(10).getTime() + WACHTTIJD_MS + 60_000);
  const { code: nieuw } = await huidigeCode(GEHEIM, later);
  assert.equal((await ontgrendel(api, nieuw, later)).ok, true, 'works again after the wait');
});

test('when the admin removes the lesson code, an open lesson closes at the next check', async () => {
  const config = { lescode: GEHEIM };
  const api = nepChrome(config);
  const { code } = await huidigeCode(GEHEIM, dinsdag(10));
  await ontgrendel(api, code, dinsdag(10));
  assert.ok(vrij(api));
  delete config.lescode;
  await pasToe(api, dinsdag(10, 1));
  assert.ok(blokkeert(api));
});

test('a teacher is never blocked and cannot unlock pupils from their own device', async () => {
  const api = nepChrome({ rol: 'leraar', lescode: GEHEIM });
  await pasToe(api, dinsdag(10));
  assert.ok(vrij(api));
  const { code } = await huidigeCode(GEHEIM, dinsdag(10));
  assert.equal((await ontgrendel(api, code, dinsdag(10))).ok, false);
});

test('teacher mode: AI stays on at every hour of the week, whatever the stand or lesson times', async () => {
  for (const config of [{ rol: 'leraar' }, { rol: 'leraar', stand: 'uit' }, { rol: 'leraar', stand: 'begeleid', lestijden: [{ dag: 'di', van: '10:00', tot: '11:00' }], lescode: GEHEIM, lesduur: 10 }]) {
    const api = nepChrome(config);
    for (let uur = 0; uur < 7 * 24; uur += 1) {
      const moment = new Date(Date.UTC(2026, 10, 30, uur));
      assert.equal(await pasToe(api, moment), false, `${JSON.stringify(config)} at hour ${uur}`);
      assert.ok(vrij(api));
    }
  }
});

test('test panel: only a test installation without school policy uses the test policy', async () => {
  const leraar = { testbeleid: { rol: 'leraar' } };
  const test = nepChrome({}, { installType: 'development', lokaal: leraar });
  assert.equal(await pasToe(test, dinsdag(10)), false, 'test installation follows the test panel');

  const school = nepChrome({}, { installType: 'admin', lokaal: leraar });
  assert.equal(await pasToe(school, dinsdag(10)), true, 'installed by the school: the test panel is ignored');

  const store = nepChrome({}, { installType: 'normal', lokaal: leraar });
  assert.equal(await pasToe(store, dinsdag(10)), true, 'installed from the Web Store: ignored too');

  const echtBeleid = nepChrome({ stand: 'uit' }, { installType: 'development', lokaal: leraar });
  assert.equal(await pasToe(echtBeleid, dinsdag(10)), true, 'a real school policy always wins');
});

test('test panel: the lesson code works there like at school', async () => {
  const api = nepChrome({}, { installType: 'development', lokaal: { testbeleid: { lescode: GEHEIM, lesduur: 30 } } });
  await pasToe(api, dinsdag(10));
  assert.ok(blokkeert(api));
  const { code } = await huidigeCode(GEHEIM, dinsdag(10));
  assert.equal((await ontgrendel(api, code, dinsdag(10))).ok, true);
  assert.ok(vrij(api));
  await pasToe(api, dinsdag(10, 31));
  assert.ok(blokkeert(api), 'closed after the 30-minute lesson');
});

test('outside the school day a right code does nothing and does not count as a wrong guess', async () => {
  const api = nepChrome({ lescode: GEHEIM });
  const avond = dinsdag(20);
  await pasToe(api, avond);
  const { code } = await huidigeCode(GEHEIM, avond);
  const antwoord = await ontgrendel(api, code, avond);
  assert.equal(antwoord.ok, false);
  assert.match(antwoord.melding, /schooldagen tussen 7\.00 en 18\.00 uur/);
  assert.ok(blokkeert(api));
  assert.equal(api.staat.lokaal.fouten, undefined, 'no wrong guess counted');
});

test('a sentence from the guide opens nothing, even with the right code for it', async () => {
  const voorbeeld = 'de vulkaan spuwt lava op dinsdag';
  const api = nepChrome({ lescode: voorbeeld });
  await pasToe(api, dinsdag(10));
  const { code } = await huidigeCode(voorbeeld, dinsdag(10));
  assert.deepEqual(await ontgrendel(api, code, dinsdag(10)), { ok: false, melding: 'Je school heeft geen lescode ingesteld.' });
  assert.ok(blokkeert(api));
});

test('the test panel may lift the school-day limit only in a test installation', async () => {
  const avond = dinsdag(20);
  const { code } = await huidigeCode(GEHEIM, avond);
  const test = nepChrome({}, { installType: 'development', lokaal: { testbeleid: { lescode: GEHEIM, lescodeAltijd: true } } });
  assert.equal((await ontgrendel(test, code, avond)).ok, true);
  for (const installType of ['admin', 'development']) {
    const school = nepChrome({ lescode: GEHEIM, lescodeAltijd: true, _testinstallatie: true }, { installType });
    assert.equal((await ontgrendel(school, code, avond)).ok, false, `a school policy cannot lift it (${installType})`);
  }
});
