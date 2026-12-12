const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const html = readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const context = vm.createContext({});
vm.runInContext(html.match(/<script id="tablica-core">([\s\S]*?)<\/script>/)[1], context);
const Core = context.TablicaCore;
const now = 1800000000000;
const data = { version: 1, settings: { operation: 'mixed', tables: [7, 8] }, records: {} };

function childSession(durationMs) {
  return {
    version: 1, mode: 'child', pool: ['m:7:8'], currentId: 'm:7:8', history: [],
    childQuestion: Core.createChildQuestion(), durationMs, deadline: now + durationMs,
    remainingMs: durationMs, paused: false, answerText: '',
    reminder: { count: 0, progressRemaining: durationMs, visible: false }
  };
}

test('stari podaci podrazumevaju pet minuta; nova trajanja preživljavaju izvoz i uvoz', () => {
  assert.equal(Core.normalizeData(data).settings.durationMinutes, 5);
  for (let minutes = 1; minutes <= 30; minutes += 1) {
    const saved = Core.normalizeData({ ...data, settings: { ...data.settings, durationMinutes: minutes } });
    assert.equal(Core.normalizeData(JSON.parse(JSON.stringify(saved))).settings.durationMinutes, minutes);
  }
  for (const durationMinutes of [0, -1, 31, 1.5, '5', null, NaN, Infinity]) {
    assert.throws(() => Core.normalizeData({ ...data, settings: { ...data.settings, durationMinutes } }));
  }
});

test('kratka i duga vežba koriste sopstveni rok, pauzu i granicu preostalog vremena', () => {
  for (const durationMs of [60000, 600000, 1800000]) {
    const session = childSession(durationMs);
    assert.equal(Core.remainingTime(session, now), durationMs);
    assert.equal(Core.remainingTime(session, now + 10000), durationMs - 10000);
    assert.equal(Core.remainingTime(session, now - 10000), durationMs);
    assert.equal(Core.remainingTime(session, now + durationMs), 0);
    assert.equal(Core.remainingTime({ ...session, paused: true, remainingMs: durationMs - 10000 }, now + durationMs), durationMs - 10000);
  }
});

test('obnova čuva dužinu, prvi pokušaj i rok duge dečje vežbe', () => {
  const session = childSession(600000);
  session.childQuestion = Core.submitChildAnswer(Core.problemFromId(session.currentId), session.childQuestion, '54').question;
  session.history = [{ id: session.currentId, outcome: 'wrong' }];
  session.answerText = '54';
  const restored = Core.normalizeChildSession(JSON.parse(JSON.stringify(session)));
  assert.equal(restored.durationMs, 600000);
  assert.equal(restored.deadline, session.deadline);
  assert.equal(restored.childQuestion.firstOutcome, 'wrong');
  assert.equal(Core.remainingTime(restored, now + 10000), 590000);
  assert.equal(Core.shouldNudge(restored, 555000, 45, true, false), true);
});

test('obnova stare vežbe koristi pet minuta i odbacuje vreme van izabranog trajanja', () => {
  const legacy = childSession(300000);
  delete legacy.durationMs;
  assert.equal(Core.normalizeChildSession(legacy).durationMs, 300000);
  const short = childSession(60000);
  for (const invalid of [
    ...[null, 0, 30000, 60001, 1860000, '60000'].map(durationMs => ({ ...short, durationMs })),
    { ...short, remainingMs: 60001 },
    { ...short, reminder: { ...short.reminder, progressRemaining: 60001 } }
  ]) assert.throws(() => Core.normalizeChildSession(invalid));
});
