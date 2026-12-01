// The school's choice, read from the managed policy the admin sets per organisational unit.
// Everything here is pure, so it runs the same in the extension and in the tests.
// Anything missing or invalid falls back to 'uit': the extension fails closed.

export const STANDEN = ['uit', 'begeleid', 'aan'];
export const STANDAARD_TIJDZONE = 'Europe/Amsterdam';
export const MIN_LESDUUR = 10;
export const LESDUUR_KEUZES = Object.freeze([30, 60, 90, 120]);
export const MAX_LESDUUR = LESDUUR_KEUZES.at(-1);
export const STANDAARD_LESDUUR = 60;

const DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const ENGELSE_DAG = { Mon: 'ma', Tue: 'di', Wed: 'wo', Thu: 'do', Fri: 'vr', Sat: 'za', Sun: 'zo' };
const DAGNAMEN = { ma: 'maandag', di: 'dinsdag', wo: 'woensdag', do: 'donderdag', vr: 'vrijdag', za: 'zaterdag', zo: 'zondag' };

function minuten(tekst) {
  const deel = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(typeof tekst === 'string' ? tekst.trim() : '');
  return deel ? Number(deel[1]) * 60 + Number(deel[2]) : null;
}

function geldigeTijdzone(tijdzone) {
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: tijdzone });
    return true;
  } catch {
    return false;
  }
}

// Day and minute in the school's time zone, never the device's: a pupil who changes the Chromebook's time zone must
// not be able to move into a lesson window.
export function schoolTijd(nu, tijdzone = STANDAARD_TIJDZONE) {
  const delen = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: tijdzone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(nu)
      .map((deel) => [deel.type, deel.value]),
  );
  return { dag: ENGELSE_DAG[delen.weekday], minuut: Number(delen.hour) * 60 + Number(delen.minute) };
}

export function klokTijd(moment, tijdzone = STANDAARD_TIJDZONE) {
  return new Intl.DateTimeFormat('nl-NL', { timeZone: tijdzone, hour: '2-digit', minute: '2-digit' }).format(moment);
}

// Sentences that are printed in the guide, the test panel or the store images. A school that pastes one of them has a
// secret everybody knows, so Breinstand refuses them and the lesson code stays off until the admin picks an own sentence.
const VOORBEELDZINNEN = [
  'de vulkaan spuwt lava op dinsdag',
  'vervang dit door jullie eigen geheime zin',
  'een voorbeeldzin voor de afbeeldingen in de web store',
];
const gewoon = (zin) => zin.trim().toLowerCase().replace(/\s+/g, ' ');

// The lesson code only works on school days during the school day, in the school's time zone. A pupil who has found the
// secret sentence can then not switch AI on at home in the evening or at the weekend, when most homework is done.
export const LESCODE_VENSTER = { dagen: ['ma', 'di', 'wo', 'do', 'vr'], van: 7 * 60, tot: 18 * 60, tekst: 'op schooldagen tussen 7.00 en 18.00 uur' };

export function lescodeOpen(nu, tijdzone = STANDAARD_TIJDZONE) {
  const { dag, minuut } = schoolTijd(nu, tijdzone);
  return LESCODE_VENSTER.dagen.includes(dag) && minuut >= LESCODE_VENSTER.van && minuut < LESCODE_VENSTER.tot;
}

// Whether a lesson code can switch AI on right now. Only the test panel of a test installation can lift the school-day
// limit (lescodeAltijd), so the lesson code can be tried at the weekend; a school's policy cannot.
export function lescodeWerktNu(instelling, nu) {
  return instelling.lescodeAltijd || lescodeOpen(nu, instelling.tijdzone);
}

export function leesInstelling(config) {
  const stand = STANDEN.includes(config?.stand) ? config.stand : 'uit';
  const rol = config?.rol === 'leraar' ? 'leraar' : 'leerling';
  const tijdzone = typeof config?.tijdzone === 'string' && geldigeTijdzone(config.tijdzone) ? config.tijdzone : STANDAARD_TIJDZONE;
  // A short secret is easy to guess, so the lesson code only works with a sentence of at least 16 characters, and never
  // with a sentence from the guide.
  const zin = typeof config?.lescode === 'string' ? config.lescode.trim() : '';
  const lescodeFout = !zin ? null : zin.length < 16 ? 'kort' : VOORBEELDZINNEN.includes(gewoon(zin)) ? 'voorbeeld' : null;
  const lescode = zin && !lescodeFout ? zin : null;
  const lescodeAltijd = config?._testinstallatie === true && config?.lescodeAltijd === true;
  const ingesteldeLesduur = Number.isInteger(config?.lesduur)
    ? Math.min(Math.max(config.lesduur, MIN_LESDUUR), MAX_LESDUUR)
    : null;
  const lesduur = ingesteldeLesduur ?? MAX_LESDUUR;
  const standaardLesduur = ingesteldeLesduur ?? STANDAARD_LESDUUR;
  const lestijden = (Array.isArray(config?.lestijden) ? config.lestijden : [])
    .map((les) => ({ dag: les?.dag, van: minuten(les?.van), tot: minuten(les?.tot), tekst: `${les?.van}–${les?.tot}` }))
    .filter((les) => DAGEN.includes(les.dag) && les.van !== null && les.tot !== null && les.van < les.tot);
  return { stand, rol, tijdzone, lescode, lescodeFout, lescodeAltijd, lesduur, standaardLesduur, lestijden };
}

export function binnenLestijd(lestijden, nu, tijdzone = STANDAARD_TIJDZONE) {
  const { dag, minuut } = schoolTijd(nu, tijdzone);
  return lestijden.some((les) => les.dag === dag && minuut >= les.van && minuut < les.tot);
}

// AI opened with a teacher's lesson code, until `ontgrendeldTot` (ms since 1970). Only while the school has a lesson
// code set, and never for longer than the longest allowed lesson.
export function ontgrendeld(instelling, nu, ontgrendeldTot) {
  const rest = Number(ontgrendeldTot) - nu.getTime();
  return Boolean(instelling.lescode) && rest > 0 && rest <= MAX_LESDUUR * 60 * 1000;
}

// True when AI must be off right now.
export function aiUit(config, nu, ontgrendeldTot = 0) {
  const instelling = leesInstelling(config);
  if (instelling.rol === 'leraar' || instelling.stand === 'aan') return false;
  if (ontgrendeld(instelling, nu, ontgrendeldTot)) return false;
  if (instelling.stand === 'begeleid') return !binnenLestijd(instelling.lestijden, nu, instelling.tijdzone);
  return true;
}

// One or two plain sentences for the pop-up, so a pupil or teacher sees why AI is missing or present.
export function uitleg(config, nu, ontgrendeldTot = 0) {
  const instelling = leesInstelling(config);
  const { stand, lestijden, tijdzone } = instelling;
  // Teacher mode: never blocked, no time limit. The lesson code is only for pupils.
  if (instelling.rol === 'leraar') {
    return {
      kop: 'Je bent leraar. AI staat altijd aan.',
      tekst: instelling.lescode
        ? 'Voor jou blokkeert Breinstand niets. Wil je AI in je les gebruiken? Zet de lescode hieronder op het bord.'
        : instelling.lescodeFout === 'voorbeeld'
          ? 'Voor jou blokkeert Breinstand niets. De lescode werkt niet: je school gebruikt de voorbeeldzin uit de handleiding. Vraag de beheerder om een eigen zin.'
          : instelling.lescodeFout === 'kort'
            ? 'Voor jou blokkeert Breinstand niets. De lescode werkt niet: de geheime zin van je school is korter dan 16 tekens. Vraag de beheerder om een langere zin.'
            : 'Voor jou blokkeert Breinstand niets. Je school heeft nog geen lescode voor leerlingen ingesteld.',
    };
  }
  if (stand === 'aan') return { kop: 'AI staat aan.', tekst: 'Je school heeft AI in Google Zoeken en AI-chatbots aangezet.' };
  if (ontgrendeld(instelling, nu, ontgrendeldTot)) {
    return { kop: `AI staat aan tot ${klokTijd(new Date(Number(ontgrendeldTot)), tijdzone)}.`, tekst: 'Je leraar heeft AI aangezet voor deze les. Daarna gaat AI vanzelf weer uit.' };
  }
  if (stand === 'begeleid') {
    const tijden = lestijden.map((les) => `${DAGNAMEN[les.dag]} ${les.tekst}`).join(', ');
    if (binnenLestijd(lestijden, nu, tijdzone)) return { kop: 'AI staat nu aan.', tekst: `Dit is een les met AI. Daarna gaat AI weer uit. Lestijden: ${tijden}.` };
    return {
      kop: 'AI staat nu uit.',
      tekst: tijden ? `AI staat alleen aan tijdens deze lessen: ${tijden}.` : 'Je school heeft nog geen lestijden voor AI ingesteld.',
    };
  }
  return { kop: 'AI staat uit.', tekst: 'Je school heeft AI in Google Zoeken en AI-chatbots uitgezet. Je krijgt gewone zoekresultaten met links.' };
}
