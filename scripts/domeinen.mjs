// Writes the host permissions in extension/manifest.json from scripts/google-domeinen.txt (Google's own list of
// search domains), plus DuckDuckGo for the redirect to its no-AI search. Only www.google.<tld> and google.<tld>, so
// Gmail, Docs and Drive stay out of reach. Run after updating the list: node scripts/domeinen.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const pad = new URL('../extension/manifest.json', import.meta.url);
const domeinen = readFileSync(new URL('./google-domeinen.txt', import.meta.url), 'utf8')
  .split('\n')
  .map((regel) => regel.trim())
  .filter((regel) => regel && !regel.startsWith('#'));

const manifest = JSON.parse(readFileSync(pad, 'utf8'));
manifest.host_permissions = [
  ...domeinen.flatMap((domein) => [`https://${domein}/*`, `https://www.${domein}/*`]),
  'https://duckduckgo.com/*',
  'https://www.duckduckgo.com/*',
];
writeFileSync(pad, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${domeinen.length} Google domains, ${manifest.host_permissions.length} host permissions`);
