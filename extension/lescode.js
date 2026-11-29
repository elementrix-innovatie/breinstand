// A six-digit lesson code that changes every ten minutes. Teacher and pupil compute the same code from the same secret
// sentence (set by the admin in both organisational units) and the clock: HOTP (RFC 4226) with HMAC-SHA-256.
// No server and no network are involved.

export const STAP_MS = 10 * 60 * 1000;

async function sleutel(geheim) {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(geheim), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

export async function codeVoorStap(geheim, stap) {
  const teller = new ArrayBuffer(8);
  new DataView(teller).setBigUint64(0, BigInt(stap));
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', await sleutel(geheim), teller));
  const plek = mac[mac.length - 1] & 0x0f;
  const getal = ((mac[plek] & 0x7f) << 24) | (mac[plek + 1] << 16) | (mac[plek + 2] << 8) | mac[plek + 3];
  return String(getal % 1_000_000).padStart(6, '0');
}

export async function huidigeCode(geheim, nu) {
  const stap = Math.floor(nu.getTime() / STAP_MS);
  return { code: await codeVoorStap(geheim, stap), wisselt: new Date((stap + 1) * STAP_MS) };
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
