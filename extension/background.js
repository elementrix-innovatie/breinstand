import { pasToe, ontgrendel, vergrendel } from './toepassen.js';

// Runs one task at a time, so two events never change the rules or the style sheet at the same moment.
let rij = Promise.resolve();
function inRij(taak) {
  const resultaat = rij.then(taak);
  rij = resultaat.catch((fout) => console.error('Breinstand:', fout));
  return resultaat;
}
// The error is already logged by inRij; listeners do not handle a returned promise.
const controleer = () => inRij(() => pasToe(chrome)).catch(() => {});

chrome.runtime.onInstalled.addListener(controleer);
chrome.runtime.onStartup.addListener(controleer);
chrome.storage.onChanged.addListener((wijzigingen, gebied) => {
  if (gebied === 'managed' || (gebied === 'local' && 'testbeleid' in wijzigingen)) controleer();
});

// Every minute, so lesson times and lesson codes open and close on time.
chrome.alarms.onAlarm.addListener(controleer);
chrome.alarms.get('controle').then((alarm) => alarm || chrome.alarms.create('controle', { periodInMinutes: 1 }));

// Only the extension's own pop-up may ask for a lesson code or end a lesson.
chrome.runtime.onMessage.addListener((bericht, afzender, antwoord) => {
  if (afzender.id !== chrome.runtime.id || !afzender.url?.startsWith(chrome.runtime.getURL(''))) return false;
  const taken = { lescode: () => ontgrendel(chrome, bericht.code), uitzetten: () => vergrendel(chrome) };
  const taak = taken[bericht?.soort];
  if (!taak) return false;
  inRij(taak).then(antwoord, () => antwoord({ ok: false, melding: 'Er ging iets mis. Probeer het opnieuw.' }));
  return true;
});

controleer();
