// Google Translate can show any website under its own address: www.example.com becomes www-example-com.translate.goog.
// That would carry a pupil past the domain blocks, so this script adds the translated addresses of every blocked AI
// service to extension/ai-diensten.json: rule 2 for the domains of rule 1, and rules 30 and up for the blocked paths.
// Run after a change to the list of AI services: node scripts/vertaalproxy.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const pad = new URL('../extension/ai-diensten.json', import.meta.url);
const regels = JSON.parse(readFileSync(pad, 'utf8')).filter((regel) => regel.id !== 2 && regel.id < 30);
// The address Google Translate uses: a dash in the name becomes two dashes, a dot becomes a dash.
const proxy = (domein) => `${domein.replace(/-/g, '--').replace(/\./g, '-')}.translate.goog`;
const varianten = (domein) => [proxy(domein), proxy(`www.${domein}`)];
const blokkeer = (id, conditie) => ({ id, priority: 1, action: { type: 'block' }, condition: { ...conditie, resourceTypes: ['main_frame', 'sub_frame'] } });

const domeinen = regels.find((regel) => regel.id === 1).condition.requestDomains;
const nieuw = [blokkeer(2, { requestDomains: [...new Set(domeinen.flatMap(varianten))] })];
let id = 30;
for (const regel of regels.filter((r) => r.condition.urlFilter?.startsWith('||'))) {
  const [, host, rest] = /^\|\|([^/]+)(\/.*)$/.exec(regel.condition.urlFilter);
  if (host.includes('*')) continue;
  for (const variant of varianten(host)) nieuw.push(blokkeer(id++, { urlFilter: `||${variant}${rest}` }));
}
const alles = [...regels, ...nieuw].sort((a, b) => a.id - b.id);
writeFileSync(pad, `${JSON.stringify(alles, null, 2)}\n`);
console.log(`${nieuw[0].condition.requestDomains.length} translated domains, ${nieuw.length - 1} translated paths`);
