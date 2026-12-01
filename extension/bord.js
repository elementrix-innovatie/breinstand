// The lesson code on the digital board: the same code as in the teacher's pop-up, large enough for the back of the class.
// Only a teacher sees a code. A pupil's policy holds the same secret sentence, and a pupil can open this page by its
// address, so the check on the role is what keeps the code away from pupils.
import { klokTijd, leesInstelling, lescodeWerktNu, LESCODE_VENSTER, LESDUUR_KEUZES } from './stand.js';
import { huidigeCode, STAP_MS } from './lescode.js';
import { leesBeleid } from './toepassen.js';

const element = (id) => document.getElementById(id);
let instelling = leesInstelling({});
const gevraagdeDuur = Number(new URLSearchParams(location.hash.slice(1)).get('duur'));


async function laad() {
  try {
    instelling = leesInstelling(await leesBeleid(chrome));
  } catch {
    instelling = leesInstelling({});
  }
}

async function toon() {
  const nu = new Date();
  const leraar = instelling.rol === 'leraar' && Boolean(instelling.lescode);
  element('leraar').hidden = !leraar;
  element('beeld').hidden = !leraar;
  element('anders').hidden = leraar;
  if (!leraar) {
    element('code-a').textContent = '';
    element('code-b').textContent = '';
    element('code-c').textContent = '';
    element('code-c').hidden = true;
    return;
  }
  const keuze = LESDUUR_KEUZES.includes(gevraagdeDuur)
    ? LESDUUR_KEUZES.findLast(duur => duur <= gevraagdeDuur && duur <= instelling.lesduur)
    : undefined;
  const duur = keuze ?? instelling.standaardLesduur;
  const { code, wisselt } = await huidigeCode(instelling.lescode, nu, keuze ?? null);
  if (element('code-a').textContent + element('code-b').textContent + element('code-c').textContent !== code) {
    element('code-a').textContent = code.slice(0, 3);
    element('code-b').textContent = code.slice(3, 6);
    element('code-c').textContent = code.slice(6);
    element('code-c').hidden = code.length === 6;
  }
  element('duur').textContent = `${duur} minuten`;
  element('wisselt').textContent = lescodeWerktNu(instelling, nu)
    ? `Nieuwe code om ${klokTijd(wisselt, instelling.tijdzone)}`
    : `Let op: de lescode werkt alleen ${LESCODE_VENSTER.tekst}.`;
  const rest = Math.min(Math.max((wisselt - nu) / STAP_MS, 0), 1);
  element('balk').style.transform = `scaleX(${rest})`;
}

// Full screen for the digital board; Esc or the same button ends it.
const knop = element('volledig');
knop.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}));
document.addEventListener('fullscreenchange', () => {
  knop.textContent = document.fullscreenElement ? 'Volledig scherm uit' : 'Volledig scherm';
});

// Keep the screen on while the code is on the board.
async function houWakker() {
  try {
    if (document.visibilityState === 'visible' && 'wakeLock' in navigator) await navigator.wakeLock.request('screen');
  } catch {
    // Not allowed or not supported: the page still works, the screen may dim.
  }
}
document.addEventListener('visibilitychange', houWakker);
houWakker();

await laad();
await toon();
setInterval(toon, 1000);
setInterval(async () => {
  await laad();
  await toon();
}, 5000);
