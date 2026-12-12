const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const html = readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const context = vm.createContext({ TextEncoder });
vm.runInContext(html.match(/<script id="tablica-core">([\s\S]*?)<\/script>/)[1], context);
const Core = context.TablicaCore;
const now = 1800000000000;
const plain = value => JSON.parse(JSON.stringify(value));

test('roditeljske kontrole su slobodne bez PIN-a, a postavljen ili nečitljiv PIN zadržava zaštitu', () => {
  const guards = html.match(/function settingsLocked\(\) \{[^\n]+\}/)[0]
    + '\n' + html.match(/function requireParent\(action, description\) \{[\s\S]*?\n      \}/)[0];
  for (const mode of [null, 'parent', 'child']) {
    for (const hasPin of [false, true]) {
      for (const parentUnlocked of [false, true]) {
        for (const securityCorrupt of [false, true]) {
          let executed = 0;
          let prompted = 0;
          const sandbox = {
            security: { credential: hasPin ? {} : null }, securityCorrupt, parentUnlocked,
            session: mode ? { mode } : null,
            openPin(type, action) { assert.equal(type, 'verify'); assert.equal(typeof action, 'function'); prompted += 1; }
          };
          vm.runInNewContext(guards, sandbox);
          sandbox.requireParent(() => { executed += 1; });
          const needsPin = securityCorrupt || (hasPin && (!parentUnlocked || mode === 'child'));
          assert.equal(executed, needsPin ? 0 : 1);
          assert.equal(prompted, needsPin ? 1 : 0);
        }
      }
    }
  }
});

function childSession() {
  return {
    version: 1, mode: 'child', pool: ['m:7:8', 'm:8:7'], currentId: 'm:7:8', history: [],
    childQuestion: plain(Core.createChildQuestion()), deadline: now + Core.SESSION_MS,
    remainingMs: Core.SESSION_MS, paused: false, answerText: '', replaceAnswer: false,
    reminder: { count: 0, progressRemaining: Core.SESSION_MS }
  };
}

test('PIN zahteva 4–6 cifara i zadržava početne nule', () => {
  for (const valid of ['0123', '12345', '000001']) assert.equal(Core.validPin(valid), true);
  for (const invalid of ['', '123', '1234567', '12ab', ' 1234', 1234, null]) assert.equal(Core.validPin(invalid), false);
});

test('PIN se proverava izvedenim ključem sa nasumičnom soli', async () => {
  const first = await Core.createPinCredential('02468', webcrypto);
  const second = await Core.createPinCredential('02468', webcrypto);
  assert.notEqual(first.salt, second.salt);
  assert.notEqual(first.hash, second.hash);
  assert.deepEqual(Object.keys(first).sort(), ['hash', 'iterations', 'salt', 'version']);
  assert.equal(first.hash.length, 64);
  assert.equal(first.salt.length, 32);
  assert.equal(await Core.verifyPin('02468', first, webcrypto), true);
  assert.equal(await Core.verifyPin('02469', first, webcrypto), false);
  assert.equal(await Core.verifyPin('2468', first, webcrypto), false);
  assert.equal(await Core.verifyPin('invalid', first, webcrypto), false);
  await assert.rejects(() => Core.createPinCredential('123', webcrypto));
  await assert.rejects(() => Core.createPinCredential('1234', {}));
  for (const corrupted of [{ ...first, iterations: 1 }, { ...first, salt: 'abc' }, { ...first, salt: [first.salt] }, { ...first, hash: null }]) {
    assert.throws(() => Core.normalizePinCredential(corrupted));
  }
});

test('pet pogrešnih PIN-ova uvodi pauzu od 30 sekundi', () => {
  let security = { credential: {}, failures: 0, lockedUntil: 0 };
  for (let index = 0; index < 4; index += 1) security = Core.failedPinAttempt(security, now);
  assert.equal(security.failures, 4);
  assert.equal(security.lockedUntil, 0);
  security = Core.failedPinAttempt(security, now);
  assert.equal(security.lockedUntil, now + 30000);
  assert.equal(security.failures, 0);
  assert.equal(Core.failedPinAttempt(security, now + 1000), security);
  const next = Core.failedPinAttempt(security, now + 30001);
  assert.equal(next.failures, 1);
  assert.equal(next.lockedUntil, 0);
});

test('HTML tastatura unosi cifre, briše i ograničava dužinu odgovora', () => {
  let value = '';
  for (const key of ['1', '0', '0', '9']) value = Core.editDigits(value, key);
  assert.equal(value, '100');
  assert.equal(Core.editDigits(value, 'x'), '100');
  assert.equal(Core.editDigits(value, 'backspace'), '10');
  assert.equal(Core.editDigits(value, 'clear'), '');
  assert.equal(Core.editDigits('', 'backspace'), '');
  assert.equal(Core.editDigits('0', '7'), '07');
  assert.equal(Core.editDigits('1234', '5', 6), '12345');
});

test('podsetnik poštuje prag i ne menja pokušaj', () => {
  const session = childSession();
  const before = JSON.stringify(session);
  assert.equal(Core.shouldNudge(session, 255001, 45, true, false), false);
  assert.equal(Core.shouldNudge(session, 255000, 45, true, false), true);
  assert.equal(JSON.stringify(session), before);
  assert.equal(Core.shouldNudge(session, 250000, 0, true, false), false);
  assert.equal(Core.shouldNudge(session, 0, 45, true, false), false);
});

test('nema podsetnika u pauzi, skrivenom prozoru, PIN dijalogu ili posle rešenja', () => {
  const session = childSession();
  assert.equal(Core.shouldNudge({ ...session, paused: true }, 250000, 45, true, false), false);
  assert.equal(Core.shouldNudge(session, 250000, 45, false, false), false);
  assert.equal(Core.shouldNudge(session, 250000, 45, true, true), false);
  assert.equal(Core.shouldNudge({ ...session, mode: 'parent' }, 250000, 45, true, false), false);
  assert.equal(Core.shouldNudge({ ...session, childQuestion: { ...session.childQuestion, solved: true } }, 250000, 45, true, false), false);
  assert.equal(Core.shouldNudge({ ...session, childQuestion: { ...session.childQuestion, helpLevel: 2 } }, 250000, 45, true, false), false);
  assert.equal(Core.shouldNudge({ ...session, reminder: { count: 2, progressRemaining: 300000 } }, 250000, 45, true, false), false);
  assert.equal(Core.shouldNudge({ ...session, reminder: { count: 1, progressRemaining: 255000 } }, 220000, 45, true, false), false);
});

test('obnovljena dečja sesija čuva zadatak, unos i prvobitni rok', () => {
  const session = childSession(); session.answerText = '5';
  const restored = Core.normalizeChildSession(JSON.parse(JSON.stringify(session)));
  assert.equal(restored.currentId, 'm:7:8');
  assert.equal(restored.answerText, '5');
  assert.equal(restored.questionNumber, 1);
  assert.equal(Core.remainingTime(restored, now + 5000), 295000);
  assert.equal(Core.remainingTime(restored, now + 400000), 0);
  const paused = Core.normalizeChildSession({ ...session, paused: true, remainingMs: 200000 });
  assert.equal(Core.remainingTime(paused, now + 400000), 200000);
});

test('obnovljena ispravka ne pretvara prvi pogrešan pokušaj u tačan', () => {
  const session = childSession();
  const problem = Core.problemFromId(session.currentId);
  const wrong = Core.submitChildAnswer(problem, session.childQuestion, '54');
  const corrected = Core.submitChildAnswer(problem, wrong.question, '56');
  session.childQuestion = corrected.question;
  session.history = [{ id: session.currentId, outcome: 'wrong' }];
  session.answerText = '56';
  const restored = Core.normalizeChildSession(JSON.parse(JSON.stringify(session)));
  assert.equal(restored.questionNumber, 1);
  assert.equal(restored.childQuestion.firstOutcome, 'wrong');
  assert.equal(restored.childQuestion.solved, true);
  assert.equal(Core.submitChildAnswer(problem, restored.childQuestion, '56').outcome, null);
  assert.deepEqual(plain(Core.sessionCounts(restored.history)), { correct: 0, wrong: 1, skip: 0, help: 0 });
});

test('obnova odbacuje neispravnu sesiju i neslaganje prvog rezultata', () => {
  const valid = childSession();
  const wrong = Core.submitChildAnswer(Core.problemFromId(valid.currentId), valid.childQuestion, '54');
  for (const invalid of [
    { ...valid, mode: 'parent' }, { ...valid, pool: [] }, { ...valid, currentId: 'm:1:1' },
    { ...valid, answerText: '<script>' }, { ...valid, remainingMs: -1 },
    { ...valid, childQuestion: wrong.question },
    { ...valid, history: [{ id: valid.currentId, outcome: 'skip' }] },
    { ...valid, reminder: { count: 3, progressRemaining: 300000 } }
  ]) assert.throws(() => Core.normalizeChildSession(invalid));
});

test('vidljivi podsetnik ostaje vidljiv posle obnove, a potvrđen ostaje sakriven', () => {
  const session = childSession();
  session.reminder = { count: 1, progressRemaining: 270000, visible: true };
  const restored = Core.normalizeChildSession(JSON.parse(JSON.stringify(session)));
  assert.equal(restored.reminder.visible, true);
  assert.equal(restored.reminder.count, 1);
  session.reminder.visible = false;
  assert.equal(Core.normalizeChildSession(session).reminder.visible, false);
});

test('kopije rezultata ne mogu da uvezu PIN ili aktivnu dečju sesiju', () => {
  const imported = Core.normalizeData({ version: 1, settings: { mode: 'parent', operation: 'multiply', tables: [7], nudgeSeconds: 30, nudgeSound: true }, records: {}, credential: 'injected', activeChildSession: childSession() });
  assert.equal(Object.hasOwn(imported, 'credential'), false);
  assert.equal(Object.hasOwn(imported, 'activeChildSession'), false);
  assert.equal(imported.settings.nudgeSeconds, 30);
  assert.equal(imported.settings.nudgeSound, true);
  assert.throws(() => Core.normalizeData({ ...plain(imported), settings: { ...plain(imported.settings), nudgeSeconds: -1 } }));
});
