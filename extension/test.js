// The test panel: plays the school's policy in a test installation only. toepassen.js ignores what is saved here as soon
// as the extension is installed by an admin, or as soon as a real school policy exists.
import { leesBeleid, testinstallatie, REGELSETS } from './toepassen.js';
import { aiUit } from './stand.js';

const element = (id) => document.getElementById(id);
const formulier = element('formulier');
const DAGEN = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
const tijd = (moment) => moment.toTimeString().slice(0, 5);

async function toonStatus() {
  const beleid = await leesBeleid(chrome);
  const actief = await chrome.declarativeNetRequest.getEnabledRulesets();
  const { ontgrendeldTot = 0 } = await chrome.storage.local.get('ontgrendeldTot');
  const blokkeert = REGELSETS.every((id) => actief.includes(id));
  const verwacht = aiUit(beleid, new Date(), ontgrendeldTot);
  element('status').textContent = blokkeert
    ? 'Nu: AI staat uit op deze browser.'
    : 'Nu: AI staat aan op deze browser.';
  if (blokkeert !== verwacht) element('status').textContent += ' (wordt binnen een paar seconden bijgewerkt)';
}

function vulIn(beleid) {
  formulier.elements.rol.value = beleid.rol ?? 'leerling';
  formulier.elements.stand.value = beleid.stand ?? 'uit';
  if (typeof beleid.lescode === 'string') element('lescode').value = beleid.lescode;
  if (Number.isInteger(beleid.lesduur)) element('lesduur').value = beleid.lesduur;
  element('lescodeAltijd').checked = beleid.lescodeAltijd === true;
  const les = beleid.lestijden?.[0];
  const nu = new Date();
  element('dag').value = les?.dag ?? DAGEN[nu.getDay()];
  element('van').value = les?.van ?? tijd(nu);
  element('tot').value = les?.tot ?? tijd(new Date(nu.getTime() + 60 * 60 * 1000));
}

if (!(await testinstallatie(chrome))) {
  element('uitleg').textContent = 'Deze Breinstand is niet als testinstallatie geladen. De instelling komt dan van de school, en deze pagina doet niets.';
  formulier.querySelectorAll('input, select, button').forEach((veld) => { veld.disabled = true; });
} else {
  const { testbeleid = {} } = await chrome.storage.local.get('testbeleid');
  vulIn(testbeleid);

  formulier.addEventListener('submit', async (gebeurtenis) => {
    gebeurtenis.preventDefault();
    const beleid = {
      rol: formulier.elements.rol.value,
      stand: formulier.elements.stand.value,
      lesduur: Number(element('lesduur').value) || 60,
      lescodeAltijd: element('lescodeAltijd').checked,
      lestijden: [{ dag: element('dag').value, van: element('van').value, tot: element('tot').value }],
    };
    const zin = element('lescode').value.trim();
    if (zin) beleid.lescode = zin;
    await chrome.storage.local.set({ testbeleid: beleid });
    setTimeout(toonStatus, 600);
  });

  element('wissen').addEventListener('click', async () => {
    await chrome.storage.local.remove(['testbeleid', 'ontgrendeldTot', 'fouten']);
    vulIn({});
    setTimeout(toonStatus, 600);
  });
}

await toonStatus();
setInterval(toonStatus, 3000);
