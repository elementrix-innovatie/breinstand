import { aiUit, klokTijd, leesInstelling, lescodeWerktNu, LESCODE_VENSTER, ontgrendeld, uitleg } from './stand.js';
import { huidigeCode } from './lescode.js';
import { leesBeleid, testinstallatie } from './toepassen.js';

const element = (id) => document.getElementById(id);

async function lees() {
  const config = await leesBeleid(chrome);
  let lokaal = {};
  try {
    lokaal = (await chrome.storage.local.get('ontgrendeldTot')) ?? {};
  } catch {
    lokaal = {};
  }
  return { config, ontgrendeldTot: lokaal.ontgrendeldTot ?? 0 };
}

async function toon() {
  const { config, ontgrendeldTot } = await lees();
  const nu = new Date();
  const instelling = leesInstelling(config);
  const { kop, tekst } = uitleg(config, nu, ontgrendeldTot);
  element('kop').textContent = kop;
  element('tekst').textContent = tekst;

  const leraar = instelling.rol === 'leraar' && Boolean(instelling.lescode);
  element('leraar').hidden = !leraar;
  if (leraar) {
    const { code, wisselt } = await huidigeCode(instelling.lescode, nu);
    element('code').textContent = `${code.slice(0, 3)} ${code.slice(3)}`;
    element('wisselt').textContent = lescodeWerktNu(instelling, nu)
      ? `Nieuwe code om ${klokTijd(wisselt, instelling.tijdzone)}. AI staat daarna ${instelling.lesduur} minuten aan op de Chromebook van elke leerling die de code typt.`
      : `De lescode werkt alleen ${LESCODE_VENSTER.tekst}.`;
  }

  const leerling = instelling.rol === 'leerling';
  element('invoer').hidden = !(leerling && instelling.lescode && lescodeWerktNu(instelling, nu) && aiUit(config, nu, ontgrendeldTot));
  element('stoppen').hidden = !(leerling && ontgrendeld(instelling, nu, ontgrendeldTot));
}

element('invoer').addEventListener('submit', async (gebeurtenis) => {
  gebeurtenis.preventDefault();
  const veld = element('veld');
  const antwoord = await chrome.runtime.sendMessage({ soort: 'lescode', code: veld.value });
  element('melding').textContent = antwoord?.ok ? '' : antwoord?.melding ?? 'Er ging iets mis. Probeer het opnieuw.';
  if (antwoord?.ok) veld.value = '';
  await toon();
});

// The lesson code, large, on its own page for the digital board.
element('bord').addEventListener('click', async () => {
  await chrome.tabs.create({ url: chrome.runtime.getURL('bord.html') });
  window.close();
});

// Only in a test installation: a link to the test settings.
if (await testinstallatie(chrome)) {
  element('test').hidden = false;
  element('test').querySelector('button').addEventListener('click', () => chrome.tabs.create({ url: chrome.runtime.getURL('test.html') }));
}

element('stoppen').addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ soort: 'uitzetten' });
  await toon();
});

await toon();
// The teacher's code changes every ten minutes; keep the pop-up current while it is open.
setInterval(toon, 5000);
