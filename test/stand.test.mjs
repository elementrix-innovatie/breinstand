import test from 'node:test';
import assert from 'node:assert/strict';
import { aiUit, leesInstelling, lescodeOpen, lescodeWerktNu, schoolTijd, uitleg } from '../extension/stand.js';

// Tuesday 1 December 2026 in Amsterdam (CET, UTC+1), whatever the time zone of the machine running the tests.
const dinsdag = (uur, minuut = 0) => new Date(Date.UTC(2026, 11, 1, uur - 1, minuut));
const les = { stand: 'begeleid', lestijden: [{ dag: 'di', van: '10:00', tot: '11:00' }] };
const GEHEIM = 'proefzin alleen voor de unittests van breinstand';

test('without any policy, AI is off', () => {
  assert.equal(aiUit({}, dinsdag(10)), true);
  assert.equal(aiUit(undefined, dinsdag(10)), true);
});

test('an unknown or misspelled stand fails closed', () => {
  for (const stand of ['Aan', 'on', 'volledig', '', 1, null]) assert.equal(aiUit({ stand }, dinsdag(10)), true, String(stand));
});

test('aan switches AI on all the time', () => {
  assert.equal(aiUit({ stand: 'aan' }, dinsdag(3)), false);
});

test('begeleid opens only inside a lesson, end time excluded', () => {
  assert.equal(aiUit(les, dinsdag(9, 59)), true);
  assert.equal(aiUit(les, dinsdag(10, 0)), false);
  assert.equal(aiUit(les, dinsdag(10, 59)), false);
  assert.equal(aiUit(les, dinsdag(11, 0)), true);
  assert.equal(aiUit(les, new Date(Date.UTC(2026, 11, 2, 9, 30))), true, 'Wednesday is not a lesson day');
});

test('lesson times follow the school time zone, not the Chromebook', () => {
  // 10:30 in Amsterdam is 18:30 in Tokyo and 04:30 in New York; the device's zone plays no part.
  assert.deepEqual(schoolTijd(dinsdag(10, 30)), { dag: 'di', minuut: 630 });
  assert.equal(aiUit(les, dinsdag(10, 30)), false);
  assert.equal(aiUit({ ...les, tijdzone: 'Asia/Tokyo' }, dinsdag(10, 30)), true, 'an admin may choose another zone');
  assert.equal(leesInstelling({ tijdzone: 'Mars/Olympus' }).tijdzone, 'Europe/Amsterdam');
  // Summer time: 1 June 2027 10:30 in Amsterdam is 08:30 UTC.
  assert.deepEqual(schoolTijd(new Date(Date.UTC(2027, 5, 1, 8, 30))), { dag: 'di', minuut: 630 });
});

test('begeleid without valid lesson times stays off', () => {
  assert.equal(aiUit({ stand: 'begeleid' }, dinsdag(10)), true);
  const fout = [{ dag: 'dinsdag', van: '10:00', tot: '11:00' }, { dag: 'di', van: '11:00', tot: '10:00' }, { dag: 'di', van: '25:00', tot: '26:00' }, { dag: 'di', van: '10', tot: '11' }, null];
  assert.deepEqual(leesInstelling({ stand: 'begeleid', lestijden: fout }).lestijden, []);
  assert.equal(aiUit({ stand: 'begeleid', lestijden: fout }, dinsdag(10, 30)), true);
});

test('a lesson code opens AI until the end time, and only while the school has a code', () => {
  const tot = dinsdag(11).getTime();
  assert.equal(aiUit({ lescode: GEHEIM }, dinsdag(10, 30), tot), false);
  assert.equal(aiUit({ lescode: GEHEIM }, dinsdag(11), tot), true, 'ends on time');
  assert.equal(aiUit({}, dinsdag(10, 30), tot), true, 'admin removed the code');
  assert.equal(aiUit({ lescode: 'te kort' }, dinsdag(10, 30), tot), true, 'a short secret does not count');
  assert.equal(aiUit({ lescode: GEHEIM }, dinsdag(10, 30), dinsdag(23).getTime()), true, 'longer than 240 minutes is not accepted');
  assert.equal(aiUit({ lescode: GEHEIM }, dinsdag(10, 30), 'morgen'), true);
});

test('an existing school limit is capped at 120 minutes', () => {
  assert.equal(leesInstelling({}).lesduur, 120);
  assert.equal(leesInstelling({}).standaardLesduur, 60);
  assert.equal(leesInstelling({ lesduur: 5 }).lesduur, 10);
  assert.equal(leesInstelling({ lesduur: 600 }).lesduur, 120);
  assert.equal(leesInstelling({ lesduur: '90' }).lesduur, 120);
});

test('a teacher is never blocked', () => {
  assert.equal(aiUit({ rol: 'leraar' }, dinsdag(10)), false);
  assert.equal(leesInstelling({ rol: 'Leraar' }).rol, 'leerling', 'misspelled roles fail closed');
});

test('the pop-up text says what is going on', () => {
  assert.match(uitleg({}, dinsdag(10)).kop, /staat uit/);
  assert.match(uitleg(les, dinsdag(10, 30)).kop, /staat nu aan/);
  assert.match(uitleg(les, dinsdag(12)).tekst, /dinsdag 10:00–11:00/);
  assert.match(uitleg({ stand: 'begeleid' }, dinsdag(12)).tekst, /nog geen lestijden/);
  assert.equal(uitleg({ lescode: GEHEIM }, dinsdag(10, 30), dinsdag(11, 30).getTime()).kop, 'AI staat aan tot 11:30.');
  assert.equal(uitleg({ rol: 'leraar', lescode: GEHEIM }, dinsdag(10)).kop, 'Je bent leraar. AI staat altijd aan.');
  assert.match(uitleg({ rol: 'leraar', lescode: GEHEIM }, dinsdag(10)).tekst, /lescode hieronder/);
  assert.match(uitleg({ rol: 'leraar' }, dinsdag(10)).tekst, /nog geen lescode voor leerlingen/);
});

// Pentest of 29 November 2026: a sentence from the guide is a secret everybody knows.
test('a sentence from the guide or the store images never works as a lesson code', () => {
  for (const zin of ['de vulkaan spuwt lava op dinsdag', 'De  Vulkaan spuwt lava op DINSDAG ', 'VERVANG DIT DOOR JULLIE EIGEN GEHEIME ZIN', 'een voorbeeldzin voor de afbeeldingen in de web store']) {
    const instelling = leesInstelling({ lescode: zin });
    assert.equal(instelling.lescode, null, zin);
    assert.equal(instelling.lescodeFout, 'voorbeeld', zin);
  }
  assert.equal(leesInstelling({ lescode: 'te kort' }).lescodeFout, 'kort');
  assert.equal(leesInstelling({}).lescodeFout, null);
  assert.match(uitleg({ rol: 'leraar', lescode: 'de vulkaan spuwt lava op dinsdag' }, dinsdag(10)).tekst, /voorbeeldzin uit de handleiding/);
  assert.match(uitleg({ rol: 'leraar', lescode: 'te kort' }, dinsdag(10)).tekst, /korter dan 16 tekens/);
});

test('the lesson code only works on school days between 7.00 and 18.00, in the school time zone', () => {
  const zaterdag = (uur) => new Date(Date.UTC(2026, 11, 5, uur - 1));
  assert.equal(lescodeOpen(dinsdag(7)), true);
  assert.equal(lescodeOpen(dinsdag(17, 59)), true);
  assert.equal(lescodeOpen(dinsdag(6, 59)), false, 'too early');
  assert.equal(lescodeOpen(dinsdag(18)), false, 'evening: homework time');
  assert.equal(lescodeOpen(zaterdag(11)), false, 'weekend');
  assert.equal(lescodeOpen(dinsdag(18, 30)), false);
  assert.equal(lescodeOpen(dinsdag(18, 30), 'Europe/London'), true, 'the school time zone counts, not the device');
});

test('only the test panel of a test installation can lift the school-day limit', () => {
  const avond = dinsdag(21);
  assert.equal(lescodeWerktNu(leesInstelling({ lescode: GEHEIM, lescodeAltijd: true }), avond), false, 'a school policy cannot');
  assert.equal(lescodeWerktNu(leesInstelling({ lescode: GEHEIM, lescodeAltijd: true, _testinstallatie: true }), avond), true);
  assert.equal(lescodeWerktNu(leesInstelling({ lescode: GEHEIM, _testinstallatie: true }), avond), false);
});
