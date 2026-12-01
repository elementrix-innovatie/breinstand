// A six-digit lesson code that changes every ten minutes. Teacher and pupil compute the same code from the same secret
// sentence (set by the admin in both organisational units) and the clock: HOTP (RFC 4226) with HMAC-SHA-256.
// A teacher-selected duration adds three digits and is authenticated along with the time step.
// No server and no network are involved.

import { LESDUUR_KEUZES } from './stand.js';

export const STAP_MS = 10 * 60 * 1000;

async function sleutel(geheim) {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(geheim), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

async function handtekening(geheim, bericht) {
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', await sleutel(geheim), bericht));
  const plek = mac[mac.length - 1] & 0x0f;
  const getal = ((mac[plek] & 0x7f) << 24) | (mac[plek + 1] << 16) | (mac[plek + 2] << 8) | mac[plek + 3];
  return String(getal % 1_000_000).padStart(6, '0');
}

export async function codeVoorStap(geheim, stap) {
  const teller = new ArrayBuffer(8);
  new DataView(teller).setBigUint64(0, BigInt(stap));
  return handtekening(geheim, teller);
}

async function codeMetDuur(geheim, stap, duur) {
  const bericht = new TextEncoder().encode(`breinstand:lesduur:v1:${stap}:${duur}`);
  const controle = await handtekening(geheim, bericht);
  return String(duur).padStart(3, '0') + controle;
}

export async function huidigeCode(geheim, nu, duur = null) {
  const stap = Math.floor(nu.getTime() / STAP_MS);
  const code = duur === null ? await codeVoorStap(geheim, stap) : await codeMetDuur(geheim, stap, duur);
  return { code, wisselt: new Date((stap + 1) * STAP_MS) };
}

// Accepts the current code and the one before it, so a code read from the board at 10:09 still works at 10:11.
export async function klopt(geheim, invoer, nu) {
  const schoon = String(invoer ?? '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(schoon)) return false;
  const stap = Math.floor(nu.getTime() / STAP_MS);
  for (const kandidaat of [stap, stap - 1]) {
    if ((await codeVoorStap(geheim, kandidaat)) === schoon) return true;
  }
  return false;
}

// A six-digit code uses the existing school duration. A nine-digit code proves the selected duration.
export async function duurVanLescode(geheim, invoer, nu, maximum, standaard) {
  const schoon = String(invoer ?? '').replace(/\s/g, '');
  if (/^\d{6}$/.test(schoon)) return (await klopt(geheim, schoon, nu)) ? standaard : null;
  if (!/^\d{9}$/.test(schoon)) return null;

  const duur = Number(schoon.slice(0, 3));
  if (!LESDUUR_KEUZES.includes(duur) || duur > maximum) return null;
  const stap = Math.floor(nu.getTime() / STAP_MS);
  for (const kandidaat of [stap, stap - 1]) {
    if ((await codeMetDuur(geheim, kandidaat, duur)) === schoon) return duur;
  }
  return null;
}

export function codeTekst(code) {
  return code.match(/.{3}/g)?.join(' ') ?? '';
}
