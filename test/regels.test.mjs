import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// A small model of how Chrome picks a declarativeNetRequest rule across the extension's rule sets: the highest
// priority wins, and on a tie allow beats block beats redirect. Chrome evaluates a redirected request again, so we
// follow redirects. Query changes work on the raw query, as Chrome does, so %75dm is not treated as udm.
// The browser test (test/browser.mjs) checks the same tricks in a real Chromium.
const lees = (naam) => JSON.parse(readFileSync(new URL(`../extension/${naam}`, import.meta.url)));
const regels = [...lees('regels.json'), ...lees('ai-diensten.json')];
const manifest = lees('manifest.json');
const VOLGORDE = { allow: 3, block: 2, redirect: 1 };

// urlFilter syntax: '||' anchors at a domain, '*' is any text, '^' is a separator, '|' anchors start or end.
function urlFilterNaarRegex(filter, hoofdlettergevoelig) {
  let bron = filter.replace(/[.+?${}()[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\^/g, '([^\\w\\-.%]|$)');
  if (bron.startsWith('||')) bron = `^[a-z]+://([^/]*\\.)?${bron.slice(2)}`;
  else if (bron.startsWith('|')) bron = `^${bron.slice(1)}`;
  if (bron.endsWith('|')) bron = `${bron.slice(0, -1)}$`;
  return new RegExp(bron, hoofdlettergevoelig ? '' : 'i');
}

function past(regel, url, type) {
  const c = regel.condition;
  if (!c.resourceTypes.includes(type)) return false;
  if (c.requestDomains) {
    const host = new URL(url).hostname;
    if (!c.requestDomains.some((domein) => host === domein || host.endsWith(`.${domein}`))) return false;
  }
  if (c.regexFilter && !new RegExp(c.regexFilter, c.isUrlFilterCaseSensitive ? '' : 'i').test(url)) return false;
  if (c.urlFilter && !urlFilterNaarRegex(c.urlFilter, c.isUrlFilterCaseSensitive).test(url)) return false;
  return true;
}

function kies(url, type) {
  return regels.filter((regel) => past(regel, url, type)).sort((a, b) => b.priority - a.priority || VOLGORDE[b.action.type] - VOLGORDE[a.action.type])[0];
}

function verander(url, { removeParams = [], addOrReplaceParams = [] }) {
  const [basis, query = ''] = url.split('?');
  let delen = query ? query.split('&') : [];
  delen = delen.filter((deel) => !removeParams.includes(deel.split('=')[0]));
  for (const { key, value } of addOrReplaceParams) {
    const plek = delen.findIndex((deel) => deel.split('=')[0] === key);
    if (plek >= 0) delen[plek] = `${key}=${value}`;
    else delen.push(`${key}=${value}`);
  }
  return delen.length ? `${basis}?${delen.join('&')}` : basis;
}

function volg(url, type = 'main_frame') {
  for (let stap = 0; stap < 6; stap += 1) {
    const regel = kies(url, type);
    if (!regel || regel.action.type === 'allow') return url;
    if (regel.action.type === 'block') return 'geblokkeerd';
    const { redirect } = regel.action;
    const nieuw = redirect.regexSubstitution
      ? url.replace(new RegExp(regel.condition.regexFilter), redirect.regexSubstitution.replace(/\\(\d)/g, '$$$1'))
      : verander(url, redirect.transform.queryTransform);
    if (nieuw === url) return 'lus';
    url = nieuw;
  }
  return 'lus';
}

const udm = (url) => new URL(url).searchParams.getAll('udm');

test('every Google search domain is covered by the rules and the host permissions', () => {
  const domeinen = readFileSync(new URL('../scripts/google-domeinen.txt', import.meta.url), 'utf8').split('\n').filter((regel) => regel && !regel.startsWith('#'));
  assert.equal(domeinen.length, 187);
  for (const domein of domeinen) {
    for (const host of [domein, `www.${domein}`]) {
      assert.ok(manifest.host_permissions.includes(`https://${host}/*`), host);
      assert.deepEqual(udm(volg(`https://${host}/search?q=vulkanen&udm=50`)), ['14'], host);
    }
  }
});

test('a normal search goes to the Web results, without AI Overviews', () => {
  for (const host of ['www.google.com', 'google.com', 'www.google.nl', 'www.google.be', 'www.google.de', 'www.google.co.uk', 'www.google.com.au']) {
    assert.deepEqual(udm(volg(`https://${host}/search?q=vulkanen`)), ['14'], host);
  }
});

test('AI Mode goes to the Web results, also behind a second udm or a tab', () => {
  for (const url of [
    'https://www.google.nl/search?q=spreekbeurt+vulkanen&udm=50',
    'https://www.google.nl/search?udm=50&q=spreekbeurt',
    'https://www.google.com/search?q=x&udm=14&udm=50',
    'https://www.google.com/search?q=x&udm=50&udm=14',
    'https://www.google.com/search?q=x&udm=2&udm=50',
  ]) {
    assert.deepEqual(udm(volg(url)), ['14'], url);
  }
  assert.equal(volg('https://www.google.nl/search?q=x&tbm=nws&udm=50'), 'https://www.google.nl/search?q=x&tbm=nws');
});

test('a disguised AI Mode value is removed', () => {
  for (const waarde of ['%35%30', '5%30', '050', '50%20', '+50', '50x', '', '1', '3', '140', '144', '366', '22', '77', '%31%34']) {
    const uit = volg(`https://www.google.nl/search?q=x&udm=${waarde}`);
    assert.equal(new URL(uit).search, '?q=x&udm=14', waarde);
  }
  assert.equal(new URL(volg('https://www.google.nl/search?q=x&tbm=nws&udm=%35%30')).search, '?q=x&tbm=nws');
});

test('a disguised udm key is blocked', () => {
  for (const sleutel of ['UDM', 'Udm', 'uDm', 'udM', '%75dm', '%55dm', 'u%64m', 'u%44m', 'ud%6d', 'ud%6D', 'ud%4d', '%75%64%6d']) {
    assert.equal(volg(`https://www.google.nl/search?q=x&${sleutel}=50`), 'geblokkeerd', sleutel);
  }
  assert.equal(volg('https://www.google.nl/search?q=x&UDM=50', 'xmlhttprequest'), 'geblokkeerd');
});

test('an unknown tab or tbm value goes to Web', () => {
  assert.deepEqual(udm(volg('https://www.google.nl/search?q=maan&udm=51')), ['14']);
  assert.deepEqual(udm(volg('https://www.google.nl/search?q=maan&tbm=foo')), ['14']);
  assert.deepEqual(udm(volg('https://www.google.nl/search?q=maan&tbm=')), ['14']);
});

test('Images, Videos, Books, News and Web stay where they are', () => {
  for (const tab of ['2', '7', '14', '36']) assert.deepEqual(udm(volg(`https://www.google.nl/search?q=maan&udm=${tab}`)), [tab]);
  for (const tbm of ['nws', 'isch', 'vid', 'bks']) {
    const url = `https://www.google.nl/search?q=maan&tbm=${tbm}`;
    assert.equal(volg(url), url);
  }
});

test('AI Mode on other Google pages opens them without AI Mode', () => {
  assert.equal(volg('https://www.google.com/webhp?aep=11&udm=50'), 'https://www.google.com/webhp?aep=11');
  assert.equal(volg('https://www.google.de/?udm=50'), 'https://www.google.de/');
});

test('requests behind the page that ask for AI Mode are blocked', () => {
  assert.equal(volg('https://www.google.com/async/folwr?udm=50&q=x', 'xmlhttprequest'), 'geblokkeerd');
  assert.equal(volg('https://www.google.de/async/folwr?q=x&%75dm=50', 'xmlhttprequest'), 'geblokkeerd');
  assert.equal(volg('https://www.google.com/async/folwr?q=x&udm=14', 'xmlhttprequest'), 'https://www.google.com/async/folwr?q=x&udm=14');
});

test('well-known AI chatbots are blocked, including their subdomains', () => {
  for (const url of ['https://chatgpt.com/', 'https://chat.openai.com/', 'https://gemini.google.com/app', 'https://copilot.microsoft.com/',
    'https://claude.ai/new', 'https://www.perplexity.ai/', 'https://duck.ai/', 'https://quillbot.com/paraphrasing-tool',
    'https://www.bing.com/chat', 'https://www.bing.com/copilotsearch?q=x', 'https://huggingface.co/chat/', 'https://x.com/i/grok',
    'https://notebooklm.google.com/', 'https://aistudio.google.com/', 'https://labs.google/fx/tools/whisk', 'https://labs.google.com/search',
    'https://lens.google.com/search?p=x', 'https://illuminate.google.com/', 'https://opal.withgoogle.com/',
    'https://learning.google.com/experiments/learn-about', 'https://scholar.google.com/scholar_labs?q=x']) {
    assert.equal(volg(url), 'geblokkeerd', url);
  }
});

test('DuckDuckGo searches go to its no-AI search', () => {
  assert.equal(volg('https://duckduckgo.com/?q=vulkanen'), 'https://noai.duckduckgo.com/?q=vulkanen');
  assert.equal(volg('https://duckduckgo.com/?q=vulkanen&ia=chat'), 'https://noai.duckduckgo.com/?q=vulkanen&ia=chat');
  assert.equal(volg('https://duckduckgo.com/'), 'https://noai.duckduckgo.com/');
  assert.equal(volg('https://noai.duckduckgo.com/?q=vulkanen'), 'https://noai.duckduckgo.com/?q=vulkanen');
});

test('other sites and other Google services are left alone', () => {
  for (const url of ['https://www.google.nl/maps?q=x', 'https://docs.google.com/document/d/1', 'https://mail.google.com/mail/u/0/',
    'https://classroom.google.com/', 'https://www.bing.com/images/search?q=x', 'https://www.wikipedia.org/', 'https://openai.com/',
    'https://www-nu-nl.translate.goog/?_x_tr_sl=nl&_x_tr_tl=en', 'https://www.google.com.au/search?q=x&udm=14', 'https://ipv4.wikipedia.org/',
    'https://nl.wikipedia.org/w/index.php?search=x&udm=50', 'https://notgoogle.com/search?q=x&udm=50',
    'https://scholar.google.com/scholar?q=vulkanen', 'https://translate.google.com/', 'https://www.youtube.com/watch?v=x', 'https://sites.google.com/view/x']) {
    assert.equal(volg(url), url, url);
  }
});

// The bypasses found in the pentest of 29 November 2026. Each one reached Google or an AI service before the fix.
test('pentest: other Google search hosts, the Translate proxy and a trailing dot are blocked', () => {
  for (const url of [
    'https://ipv4.google.com/search?q=x&udm=50', 'https://ipv6.google.com/search?q=x&udm=50', 'https://ipv4.google.com/',
    'https://www-google-com.translate.goog/search?q=x&udm=50&_x_tr_sl=auto&_x_tr_tl=nl',
    'https://www-google-nl.translate.goog/search?q=x', 'https://www-google-co-uk.translate.goog/search?q=x',
    'https://www.google.com./search?q=x&udm=50', 'https://google.com./search?q=x&udm=50', 'https://www.google.co.uk./search?q=x',
  ]) {
    assert.equal(volg(url), 'geblokkeerd', url);
    assert.equal(volg(url, 'sub_frame'), 'geblokkeerd', `${url} in a frame`);
  }
  assert.equal(volg('https://www-google-com.translate.goog/async/folsrch?udm=50', 'xmlhttprequest'), 'geblokkeerd');
});

test('pentest: AI services through the Translate proxy are blocked too', () => {
  for (const url of [
    'https://chatgpt-com.translate.goog/', 'https://www-chatgpt-com.translate.goog/?_x_tr_sl=en', 'https://gemini-google-com.translate.goog/app',
    'https://claude-ai.translate.goog/new', 'https://www-perplexity-ai.translate.goog/', 'https://chat-mistral-ai.translate.goog/chat',
    'https://www-bing-com.translate.goog/chat', 'https://huggingface-co.translate.goog/chat/', 'https://lmarena-ai.translate.goog/',
  ]) assert.equal(volg(url), 'geblokkeerd', url);
});

test('pentest: AI chat sites that were missing, and search engines with AI answers that cannot be switched off', () => {
  for (const url of [
    'https://lmarena.ai/', 'https://openrouter.ai/chat', 'https://chat.z.ai/', 'https://t3.chat/', 'https://www.blackbox.ai/',
    'https://chat.lmsys.org/', 'https://m365.cloud.microsoft/chat', 'https://search.brave.com/search?q=x',
    'https://www.bing.com/search?q=x', 'https://www.bing.com/search?q=x&showconv=1', 'https://bing.com/search?q=x',
  ]) assert.equal(volg(url), 'geblokkeerd', url);
});

test('every translated AI address follows the list of AI services', () => {
  const ai = lees('ai-diensten.json');
  const vertaald = new Set(ai.find((regel) => regel.id === 2).condition.requestDomains);
  for (const domein of ai.find((regel) => regel.id === 1).condition.requestDomains) {
    const proxy = `${domein.replace(/-/g, '--').replace(/\./g, '-')}.translate.goog`;
    assert.ok(vertaald.has(proxy), `${proxy}: run node scripts/vertaalproxy.mjs`);
  }
});
