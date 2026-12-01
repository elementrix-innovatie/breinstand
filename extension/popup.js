import { aiUit, klokTijd, leesInstelling, lescodeWerktNu, LESCODE_VENSTER, LESDUUR_KEUZES, STANDAARD_LESDUUR, ontgrendeld, uitleg } from './stand.js';
import { codeTekst, huidigeCode } from './lescode.js';
import { leesBeleid, testinstallatie } from './toepassen.js';

const element = (id) => document.getElementById(id);
const duurveld = element('lesduur');
let laatsteWeergave = 0;

function stelDuurkeuzesIn(instelling) {
  if (duurveld.dataset.maximum === String(instelling.lesduur)) return;
  duurveld.dataset.maximum = instelling.lesduur;
  const vorigeKeuze = Number(duurveld.value);
  const toegelaten = LESDUUR_KEUZES.filter(duur => duur <= instelling.lesduur);
  const opties = toegelaten.length ? toegelaten : [instelling.standaardLesduur];
  const voorkeur = opties.includes(STANDAARD_LESDUUR) ? STANDAARD_LESDUUR : opties.at(-1);
  duurveld.replaceChildren(...opties.map(duur => new Option(`${duur} minuten`, duur)));
  duurveld.value = opties.includes(vorigeKeuze) ? vorigeKeuze : voorkeur;
  duurveld.disabled = opties.length === 1;
  element('lesduur-grens').textContent = `Je school staat maximaal ${instelling.lesduur} minuten toe.`;
}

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
  const weergave = ++laatsteWeergave;
  const { config, ontgrendeldTot } = await lees();
  if (weergave !== laatsteWeergave) return;
  const nu = new Date();
  const instelling = leesInstelling(config);
  const { kop, tekst } = uitleg(config, nu, ontgrendeldTot);
  element('kop').textContent = kop;
  element('tekst').textContent = tekst;

  const leraar = instelling.rol === 'leraar' && Boolean(instelling.lescode);
  element('leraar').hidden = !leraar;
  if (leraar) {
    stelDuurkeuzesIn(instelling);
    const duur = Number(duurveld.value);
    const { code, wisselt } = await huidigeCode(instelling.lescode, nu, LESDUUR_KEUZES.includes(duur) ? duur : null);
    if (weergave !== laatsteWeergave) return;
    element('code').textContent = codeTekst(code);
    element('wisselt').textContent = lescodeWerktNu(instelling, nu)
      ? `Nieuwe code om ${klokTijd(wisselt, instelling.tijdzone)}. De tijd gaat in zodra een leerling de code invoert.`
      : `De lescode werkt alleen ${LESCODE_VENSTER.tekst}.`;
  } else {
    element('code').textContent = '';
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

duurveld.addEventListener('change', toon);

// The board receives the chosen duration only. It reads the role and secret from school policy again.
element('bord').addEventListener('click', async () => {
  if (!duurveld.value) return;
  const duur = Number(duurveld.value);
  const adres = new URL(chrome.runtime.getURL('bord.html'));
  if (LESDUUR_KEUZES.includes(duur)) adres.hash = `duur=${duur}`;
  await chrome.tabs.create({ url: adres.href });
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
