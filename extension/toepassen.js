import { aiUit, leesInstelling, lescodeWerktNu, LESCODE_VENSTER, MAX_LESDUUR } from './stand.js';
import { duurVanLescode } from './lescode.js';

// zonder_ai: Google Search without AI Mode and AI Overviews. ai_diensten: AI websites and chatbots blocked, DuckDuckGo to its no-AI search.
export const REGELSETS = ['zonder_ai', 'ai_diensten'];
export const CSS_ID = 'verberg-ai-knoppen';
export const MAX_POGINGEN = 5;
export const WACHTTIJD_MS = 10 * 60 * 1000;

// The Google pages the style sheet runs on: the Google entries of the host permissions, so the two lists cannot drift apart.
export function googlePaginas(api) {
  return api.runtime.getManifest().host_permissions.filter((patroon) => /^https:\/\/(www\.)?google\./.test(patroon));
}

// True only for an unpacked copy loaded in developer mode. On a school Chromebook Breinstand is installed by the admin
// ('admin'), so a pupil can never reach the test settings.
export async function testinstallatie(api) {
  try {
    return (await api.management.getSelf()).installType === 'development';
  } catch {
    return false;
  }
}

// The school's policy. Only in a test installation without any school policy, the test panel (test.html) may stand in
// for it, so the teacher mode, the lesson code and the stands can be tried on a laptop.
export async function leesBeleid(api) {
  let beleid = {};
  try {
    // The test-only options never come from a school's policy, even if someone adds them by hand.
    const { _testinstallatie, lescodeAltijd, ...school } = (await api.storage.managed.get(null)) ?? {};
    beleid = school;
  } catch {
    beleid = {};
  }
  if (Object.keys(beleid).length === 0 && (await testinstallatie(api))) {
    try {
      // Marked as test, so a test-only option (lescodeAltijd) can work here and never in a school's policy.
      const test = (await api.storage.local.get('testbeleid')).testbeleid;
      beleid = test && typeof test === 'object' ? { ...test, _testinstallatie: true } : {};
    } catch {
      beleid = {};
    }
  }
  return beleid;
}

// Only the extension itself can write its local storage; a pupil cannot.
async function leesLokaal(api) {
  try {
    return (await api.storage.local.get(['ontgrendeldTot', 'fouten'])) ?? {};
  } catch {
    return {};
  }
}

// Brings the browser in line with the school's choice. `api` is the chrome namespace, passed in so tests can use a fake.
// Both rule sets are on by default in the manifest, so AI is off even before this has run once.
export async function pasToe(api, nu = new Date()) {
  const config = await leesBeleid(api);
  let { ontgrendeldTot = 0 } = await leesLokaal(api);
  if (Number(ontgrendeldTot) - nu.getTime() > MAX_LESDUUR * 60_000) {
    await api.storage.local.remove('ontgrendeldTot');
    ontgrendeldTot = 0;
  }
  const uit = aiUit(config, nu, ontgrendeldTot);

  const actief = await api.declarativeNetRequest.getEnabledRulesets();
  const aanzetten = uit ? REGELSETS.filter((id) => !actief.includes(id)) : [];
  const uitzetten = uit ? [] : REGELSETS.filter((id) => actief.includes(id));
  if (aanzetten.length || uitzetten.length) {
    await api.declarativeNetRequest.updateEnabledRulesets({ enableRulesetIds: aanzetten, disableRulesetIds: uitzetten });
  }

  // The style sheet only hides links to the AI Mode. It reads nothing on the page.
  const geregistreerd = await api.scripting.getRegisteredContentScripts({ ids: [CSS_ID] });
  if (uit && geregistreerd.length === 0) {
    await api.scripting.registerContentScripts([{ id: CSS_ID, css: ['verberg.css'], matches: googlePaginas(api), runAt: 'document_start', allFrames: true }]);
  } else if (!uit && geregistreerd.length > 0) {
    await api.scripting.unregisterContentScripts({ ids: [CSS_ID] });
  }
  return uit;
}

// A pupil uses the duration in the code, within the limit set by the school.
export async function ontgrendel(api, invoer, nu = new Date()) {
  const instelling = leesInstelling(await leesBeleid(api));
  if (instelling.rol === 'leraar' || !instelling.lescode) return { ok: false, melding: 'Je school heeft geen lescode ingesteld.' };
  // Outside the school day a code does nothing, and the attempt does not count as a wrong code.
  if (!lescodeWerktNu(instelling, nu)) return { ok: false, melding: `De lescode werkt alleen ${LESCODE_VENSTER.tekst}.` };

  const { fouten = [] } = await leesLokaal(api);
  const recent = (Array.isArray(fouten) ? fouten : []).filter((moment) => nu.getTime() - moment < WACHTTIJD_MS);
  if (recent.length >= MAX_POGINGEN) return { ok: false, melding: 'Te vaak een verkeerde code. Probeer het over 10 minuten opnieuw.' };

  const duur = await duurVanLescode(instelling.lescode, invoer, nu, instelling.lesduur, instelling.standaardLesduur);
  if (duur === null) {
    await api.storage.local.set({ fouten: [...recent, nu.getTime()] });
    return { ok: false, melding: 'Deze code klopt niet. Kijk nog eens op het bord.' };
  }
  await api.storage.local.set({ ontgrendeldTot: nu.getTime() + duur * 60 * 1000, fouten: [] });
  await pasToe(api, nu);
  return { ok: true };
}

// Ends the lesson early: AI off again on this Chromebook.
export async function vergrendel(api, nu = new Date()) {
  await api.storage.local.remove('ontgrendeldTot');
  await pasToe(api, nu);
  return { ok: true };
}
