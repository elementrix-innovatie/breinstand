import test from 'node:test';
import assert from 'node:assert/strict';
import { STAP_MS, codeVoorStap, huidigeCode, klopt } from '../extension/lescode.js';

const GEHEIM = 'proefzin alleen voor de unittests van breinstand';
const moment = new Date(Date.UTC(2026, 11, 1, 9, 4)); // 10:04 in Amsterdam

test('the code is six digits and the same for teacher and pupil', async () => {
  const { code } = await huidigeCode(GEHEIM, moment);
  assert.match(code, /^\d{6}$/);
  assert.equal((await huidigeCode(GEHEIM, new Date(moment.getTime() + 60_000))).code, code, 'same ten minutes, same code');
});

test('the code follows HOTP with HMAC-SHA-256 (RFC 4226 truncation)', async () => {
  // Reference values computed independently with Python's hmac module for the RFC test key.
  assert.equal(await codeVoorStap('12345678901234567890', 0), '875740');
  assert.equal(await codeVoorStap('12345678901234567890', 1), '247374');
});

test('the code changes every ten minutes and says when', async () => {
  const nu = await huidigeCode(GEHEIM, moment);
  const straks = await huidigeCode(GEHEIM, new Date(moment.getTime() + STAP_MS));
  assert.notEqual(nu.code, straks.code);
  assert.equal(nu.wisselt.getTime() % STAP_MS, 0);
  assert.ok(nu.wisselt > moment && nu.wisselt.getTime() - moment.getTime() <= STAP_MS);
});

test('the current and the previous code work, older codes do not', async () => {
  const { code } = await huidigeCode(GEHEIM, moment);
  assert.equal(await klopt(GEHEIM, code, moment), true);
  assert.equal(await klopt(GEHEIM, `${code.slice(0, 3)} ${code.slice(3)}`, moment), true, 'a space as on the board is fine');
  assert.equal(await klopt(GEHEIM, code, new Date(moment.getTime() + STAP_MS)), true, 'still valid in the next ten minutes');
  assert.equal(await klopt(GEHEIM, code, new Date(moment.getTime() + 2 * STAP_MS)), false, "yesterday's or last hour's code does not work");
});

test('another secret, a wrong code or rubbish does not work', async () => {
  const { code } = await huidigeCode(GEHEIM, moment);
  assert.equal(await klopt('een heel andere geheime zin', code, moment), false);
  for (const invoer of ['000000', '12345', '1234567', 'abcdef', '', null, undefined]) {
    if (invoer === code) continue;
    assert.equal(await klopt(GEHEIM, invoer, moment), false, String(invoer));
  }
});
