const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const html = readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script id="tablica-core">([\s\S]*?)<\/script>/)[1];
const context = vm.createContext({});
vm.runInContext(source, context);
const Core = context.TablicaCore;
const now = 1800000000000;
const plain = value => JSON.parse(JSON.stringify(value));

test('svih 200 računa ima tačan odgovor i jedinstven identitet', () => {
  const pool = Core.makePool(Core.DEFAULT_SETTINGS);
  assert.equal(pool.length, 200);
  assert.equal(new Set(pool).size, 200);
  for (const id of pool) {
    const problem = Core.problemFromId(id);
    assert.equal(problem.operation === 'multiply' ? problem.left * problem.right : problem.left / problem.right, problem.answer);
    assert.ok(Number.isInteger(problem.answer));
    assert.ok(problem.table >= 1 && problem.table <= 10);
  }
  assert.notEqual(Core.problemFromId('m:7:8').id, Core.problemFromId('m:8:7').id);
  assert.deepEqual(plain(Core.makePool({ operation: 'mixed', tables: [] })), []);
});

test('izbor brojeva kod množenja ograničava oba činioca', () => {
  const pool = Core.makePool({ operation: 'multiply', tables: [7, 8] });
  assert.deepEqual(plain(pool), ['m:7:7', 'm:7:8', 'm:8:7', 'm:8:8']);
  assert.ok(!pool.includes('m:1:7'));
  assert.ok(!pool.includes('m:7:1'));
  assert.deepEqual(plain(Core.makePool({ operation: 'multiply', tables: [7] })), ['m:7:7']);
});

test('izbor brojeva kod deljenja ograničava delilac i rezultat', () => {
  const pool = Core.makePool({ operation: 'divide', tables: [7, 8] });
  assert.deepEqual(plain(pool), ['d:7:7', 'd:7:8', 'd:8:7', 'd:8:8']);
  assert.ok(pool.every(id => {
    const problem = Core.problemFromId(id);
    return [7, 8].includes(problem.right) && [7, 8].includes(problem.answer);
  }));
  assert.deepEqual(plain(Core.makePool({ operation: 'divide', tables: [7] })), ['d:7:7']);
  assert.equal(Core.problemFromId('d:7:8').expression, '56 ÷ 7');
  assert.equal(Core.problemFromId('d:7:8').answer, 8);
  for (const invalid of ['m:0:2', 'd:11:3', 'm:2:100', '__proto__', null]) assert.equal(Core.problemFromId(invalid), null);
});

test('svaki mogući izbor brojeva ograničava oba činioca u svim operacijama', () => {
  for (let mask = 0; mask < 1024; mask += 1) {
    const tables = Array.from({ length: 10 }, (_, index) => index + 1).filter(table => mask & (1 << (table - 1)));
    const selected = new Set(tables);
    for (const operation of ['multiply', 'divide', 'mixed']) {
      const pool = Core.makePool({ operation, tables });
      assert.equal(pool.length, tables.length ** 2 * (operation === 'mixed' ? 2 : 1));
      assert.equal(new Set(pool).size, pool.length);
      for (const id of pool) {
        const problem = Core.problemFromId(id);
        assert.ok(selected.has(problem.table) && selected.has(problem.factor));
        assert.ok(operation === 'mixed' || problem.operation === operation);
      }
    }
  }
});

test('sačuvane greške ne vraćaju neizabrane činioce u redovnu vežbu', () => {
  const pool = Core.makePool({ operation: 'multiply', tables: [7, 8] });
  const records = {
    'm:1:7': Core.gradeRecord(null, 'wrong', now),
    'm:7:1': Core.gradeRecord(null, 'wrong', now),
    'm:7:6': Core.gradeRecord(null, 'wrong', now)
  };
  const history = [];
  for (let index = 0; index < 40; index += 1) {
    const id = Core.nextProblem(pool, records, history, now, () => .5);
    assert.ok(pool.includes(id));
    assert.ok(!Object.hasOwn(records, id));
    history.push({ id, outcome: 'correct' });
  }
});

test('greška zahteva tri uzastopna uspeha, uz rast razmaka između dana', () => {
  let record = Core.gradeRecord(null, 'wrong', now);
  assert.equal(Core.isWeak(record), true);
  const original = { ...record };
  record = Core.gradeRecord(record, 'correct', now);
  assert.equal(original.streak, 0);
  assert.equal(record.dueAt, now + Core.DAY);
  assert.equal(Core.isWeak(record), true);
  record = Core.gradeRecord(record, 'correct', now);
  assert.equal(record.dueAt, now + 3 * Core.DAY);
  assert.equal(Core.isWeak(record), true);
  record = Core.gradeRecord(record, 'correct', now);
  assert.equal(record.dueAt, now + 7 * Core.DAY);
  assert.equal(Core.isWeak(record), false);
  record = Core.gradeRecord(record, 'wrong', now);
  assert.equal(record.streak, 0);
  assert.equal(record.wrong, 2);
  assert.equal(Core.isWeak(record), true);
});

test('preskakanje ne dodaje grešku, ali prekida niz i traži ponavljanje', () => {
  const previous = Core.gradeRecord(null, 'correct', now);
  const record = Core.gradeRecord(previous, 'skip', now);
  assert.equal(record.correct, 1);
  assert.equal(record.wrong, 0);
  assert.equal(record.skipped, 1);
  assert.equal(record.streak, 0);
  assert.equal(Core.isWeak(record), true);
  assert.ok(Core.validRecord(record));
  const firstSuccess = Core.gradeRecord(record, 'correct', now);
  assert.equal(Core.isWeak(firstSuccess), true);
  const secondSuccess = Core.gradeRecord(firstSuccess, 'correct', now);
  assert.equal(Core.isWeak(secondSuccess), true);
  const thirdSuccess = Core.gradeRecord(secondSuccess, 'correct', now);
  assert.equal(Core.isWeak(thirdSuccess), false);
});

test('pogrešan zadatak se ne vraća dok ne prođu tri druga pitanja', () => {
  const pool = ['m:7:8', 'm:2:1', 'm:2:2', 'm:2:3', 'm:2:4', 'm:2:5'];
  const records = { 'm:7:8': Core.gradeRecord(null, 'wrong', now) };
  const history = [{ id: 'm:7:8', outcome: 'wrong' }];
  for (let index = 0; index < 3; index += 1) {
    const id = Core.nextProblem(pool, records, history, now, () => 0);
    assert.notEqual(id, 'm:7:8');
    history.push({ id, outcome: 'correct' });
    records[id] = Core.gradeRecord(records[id], 'correct', now);
  }
  assert.equal(Core.nextProblem(pool, records, history, now, () => 0), 'm:7:8');
});

test('uspešan ponovni pokušaj produžava razmak na bar pet drugih pitanja', () => {
  const pool = Core.makePool({ operation: 'multiply', tables: [2, 7, 8] });
  const id = 'm:7:8';
  const records = { [id]: Core.gradeRecord(Core.gradeRecord(null, 'wrong', now), 'correct', now) };
  const history = [{ id, outcome: 'correct' }];
  for (let index = 0; index < 5; index += 1) {
    const next = Core.nextProblem(pool, records, history, now, () => 0);
    assert.notEqual(next, id);
    history.push({ id: next, outcome: 'correct' });
    records[next] = Core.gradeRecord(records[next], 'correct', now);
  }
  assert.equal(Core.nextProblem(pool, records, history, now, () => 0), id);
});

test('u novoj sesiji dospeli slabi zadatak dobija prednost', () => {
  const pool = ['m:7:8', 'm:2:2', 'm:3:3'];
  const records = { 'm:7:8': Core.gradeRecord(null, 'wrong', now) };
  assert.equal(Core.nextProblem(pool, records, [], now, () => .99), 'm:7:8');
  assert.equal(Core.nextProblem([], records, [], now), null);
});

test('ciljana vežba nikad ne izlazi iz skupa i mali skup ne blokira ponavljanje', () => {
  const pool = ['m:7:8', 'd:7:8'];
  const records = {};
  const history = [];
  for (let index = 0; index < 50; index += 1) {
    const id = Core.nextProblem(pool, records, history, now, () => .5);
    assert.ok(pool.includes(id));
    if (history.length) assert.notEqual(id, history.at(-1).id);
    history.push({ id, outcome: 'wrong' });
    records[id] = Core.gradeRecord(records[id], 'wrong', now);
  }
  assert.equal(Core.nextProblem(['m:7:8'], records, history, now), 'm:7:8');
});

test('duža mešana sesija čuva minimalni razmak posle svake greške', () => {
  const pool = Core.makePool(Core.DEFAULT_SETTINGS);
  const records = {};
  const history = [];
  const lastIndices = new Map();
  let seed = 2197;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let index = 0; index < 1200; index += 1) {
    const id = Core.nextProblem(pool, records, history, now + index * 2000, random);
    if (lastIndices.has(id)) assert.ok(index - lastIndices.get(id) >= 4);
    const outcome = index % 3 === 0 ? 'wrong' : index % 5 === 0 ? 'skip' : 'correct';
    records[id] = Core.gradeRecord(records[id], outcome, now + index * 2000);
    assert.ok(Core.validRecord(records[id]));
    history.push({ id, outcome });
    lastIndices.set(id, index);
  }
});

test('kopija prolazi povratno učitavanje, uz odbacivanje neispravnih podataka', () => {
  const valid = { version: 1, settings: { operation: 'mixed', tables: [7, 3, 7] }, records: { 'm:7:8': Core.gradeRecord(null, 'wrong', now) } };
  const normalized = Core.normalizeData(JSON.parse(JSON.stringify(valid)));
  assert.deepEqual(plain(normalized.settings.tables), [3, 7]);
  assert.deepEqual(plain(normalized.records), plain(valid.records));
  for (const invalid of [
    { ...valid, version: 2 },
    { ...valid, records: [] },
    { ...valid, records: { '<script>': valid.records['m:7:8'] } },
    { ...valid, settings: { operation: 'multiply', tables: [11] } },
    { ...valid, records: { 'm:7:8': { ...valid.records['m:7:8'], wrong: -1 } } },
    { ...valid, records: { 'm:7:8': { ...valid.records['m:7:8'], streak: 12 } } },
    { ...valid, records: { 'm:7:8': { ...valid.records['m:7:8'], dueAt: Infinity } } }
  ]) assert.throws(() => Core.normalizeData(invalid));
});

test('sat koristi stvarno vreme, čuva pauzu i završava na nuli', () => {
  const running = { paused: false, deadline: now + Core.SESSION_MS };
  assert.equal(Core.remainingTime(running, now), 300000);
  assert.equal(Core.remainingTime(running, now + 125000), 175000);
  assert.equal(Core.remainingTime(running, now + 900000), 0);
  const paused = { paused: true, remainingMs: 175000 };
  assert.equal(Core.remainingTime(paused, now + 900000), 175000);
  assert.equal(Core.remainingTime({ paused: false, deadline: now + 900000 + paused.remainingMs }, now + 900001), 174999);
});

test('brojevi za pregled odvajaju preskakanja od ocenjivanih odgovora', () => {
  const counts = Core.sessionCounts([{ outcome: 'correct' }, { outcome: 'wrong' }, { outcome: 'correct' }, { outcome: 'skip' }]);
  assert.deepEqual(plain(counts), { correct: 2, wrong: 1, skip: 1, help: 0 });
  assert.equal(Math.round(counts.correct / (counts.correct + counts.wrong) * 100), 67);
});

test('dečji prvi tačan odgovor daje jedan rezultat, a ponovni klikovi ne dodaju ocene', () => {
  const problem = Core.problemFromId('m:7:8');
  const initial = Core.createChildQuestion();
  assert.equal(Core.canAdvanceChild(initial), false);
  const first = Core.submitChildAnswer(problem, initial, '56');
  assert.equal(first.outcome, 'correct');
  assert.equal(first.question.solved, true);
  assert.equal(Core.canAdvanceChild(first.question), true);
  const repeated = Core.submitChildAnswer(problem, first.question, '56');
  assert.equal(repeated.outcome, null);
  assert.equal(repeated.question.attempts, 1);
  const helpAfterSuccess = Core.requestChildHelp(repeated.question);
  assert.equal(helpAfterSuccess.outcome, null);
  assert.equal(helpAfterSuccess.question.helpLevel, 0);
});

test('ispravka pogrešnog prvog odgovora ne menja ocenu ni niz uspeha', () => {
  const problem = Core.problemFromId('m:7:8');
  const first = Core.submitChildAnswer(problem, Core.createChildQuestion(), '54');
  assert.equal(first.outcome, 'wrong');
  assert.equal(first.question.helpLevel, 1);
  assert.equal(Core.canAdvanceChild(first.question), false);
  const record = Core.gradeRecord(null, first.outcome, now);
  const correction = Core.submitChildAnswer(problem, first.question, '56');
  assert.equal(correction.outcome, null);
  assert.equal(correction.question.solved, true);
  assert.equal(correction.question.firstOutcome, 'wrong');
  assert.equal(Core.canAdvanceChild(correction.question), true);
  assert.equal(record.correct, 0);
  assert.equal(record.wrong, 1);
  assert.equal(record.streak, 0);
  assert.equal(Core.isWeak(record), true);
});

test('pomoć pre prvog odgovora ostaje pomoć i kad dete potom tačno odgovori', () => {
  const problem = Core.problemFromId('d:7:8');
  const firstHelp = Core.requestChildHelp(Core.createChildQuestion());
  assert.equal(firstHelp.outcome, 'help');
  assert.equal(firstHelp.question.helpLevel, 1);
  assert.equal(Core.canAdvanceChild(firstHelp.question), false);
  const record = Core.gradeRecord(null, firstHelp.outcome, now);
  const answer = Core.submitChildAnswer(problem, firstHelp.question, '8');
  assert.equal(answer.outcome, null);
  assert.equal(answer.question.firstOutcome, 'help');
  assert.equal(answer.question.solved, true);
  assert.equal(record.correct, 0);
  assert.equal(record.wrong, 0);
  assert.equal(record.skipped, 0);
  assert.equal(record.helped, 1);
  assert.equal(Core.isWeak(record), true);
  assert.ok(Core.validRecord(record));
});

test('dva pogrešna unosa daju objašnjenje i nastavak uz samo jednu ocenu', () => {
  const problem = Core.problemFromId('m:7:8');
  const first = Core.submitChildAnswer(problem, Core.createChildQuestion(), '54');
  const second = Core.submitChildAnswer(problem, first.question, '55');
  assert.equal(second.outcome, null);
  assert.equal(second.question.attempts, 2);
  assert.equal(second.question.helpLevel, 2);
  assert.equal(second.question.solved, false);
  assert.equal(Core.canAdvanceChild(second.question), true);
  const moreHelp = Core.requestChildHelp(second.question);
  assert.equal(moreHelp.outcome, null);
  assert.equal(moreHelp.question.helpLevel, 2);
  assert.equal(moreHelp.question.firstOutcome, 'wrong');
});

test('pomoć ide kroz dva koraka i omogućava nastavak bez proizvoljnog preskakanja', () => {
  const first = Core.requestChildHelp(Core.createChildQuestion());
  const second = Core.requestChildHelp(first.question);
  assert.equal(second.outcome, null);
  assert.equal(second.question.helpLevel, 2);
  assert.equal(Core.canAdvanceChild(second.question), true);
  assert.equal(second.question.attempts, 0);
});

test('prazni i neispravni unosi ne troše prvi pokušaj', () => {
  const problem = Core.problemFromId('m:7:8');
  const question = Core.createChildQuestion();
  for (const invalid of ['', ' ', 'abc', '5.6', '-1', '1e2', '1000', '56x', null]) {
    const result = Core.submitChildAnswer(problem, question, invalid);
    assert.ok(result.error);
    assert.equal(result.outcome, null);
    assert.equal(result.question, question);
    assert.equal(result.question.firstOutcome, null);
  }
  assert.equal(Core.submitChildAnswer(problem, question, ' 56 ').outcome, 'correct');
  assert.equal(Core.submitChildAnswer(problem, question, '0').outcome, 'wrong');
});

test('pomoć prekida niz i dobija isti razmak kao zadatak koji treba ponoviti', () => {
  const pool = ['m:7:8', 'm:2:2', 'm:2:7', 'm:2:8', 'm:7:2'];
  const previous = Core.gradeRecord(null, 'correct', now);
  const records = { 'm:7:8': Core.gradeRecord(previous, 'help', now) };
  assert.equal(records['m:7:8'].streak, 0);
  const history = [{ id: 'm:7:8', outcome: 'help' }];
  for (let index = 0; index < 3; index += 1) {
    const id = Core.nextProblem(pool, records, history, now, () => 0);
    assert.notEqual(id, 'm:7:8');
    history.push({ id, outcome: 'correct' });
  }
  assert.equal(Core.nextProblem(pool, records, history, now, () => 0), 'm:7:8');
});

test('stari rezultati i kopije bez dečjeg režima ostaju čitljivi', () => {
  const oldRecord = plain(Core.gradeRecord(null, 'wrong', now));
  delete oldRecord.helped;
  const loaded = Core.normalizeData({ version: 1, settings: { operation: 'multiply', tables: [7, 8] }, records: { 'm:7:8': oldRecord } });
  assert.equal(loaded.settings.mode, 'parent');
  assert.equal(loaded.records['m:7:8'].wrong, 1);
  assert.equal(loaded.records['m:7:8'].helped, 0);
  const childData = { ...plain(loaded), settings: { ...plain(loaded.settings), mode: 'child' }, records: { 'd:7:8': plain(Core.gradeRecord(null, 'help', now)) } };
  const restored = Core.normalizeData(JSON.parse(JSON.stringify(childData)));
  assert.deepEqual(plain(restored), childData);
  assert.throws(() => Core.normalizeData({ ...childData, settings: { ...childData.settings, mode: 'invalid' } }));
  assert.throws(() => Core.normalizeData({ ...childData, records: { 'd:7:8': { ...childData.records['d:7:8'], helped: -1 } } }));
  assert.throws(() => Core.normalizeData({ ...childData, records: { 'd:7:8': { ...childData.records['d:7:8'], helped: 0 } } }));
});

test('samostalna tačnost uključuje traženje pomoći, a preskakanja ostaju odvojena', () => {
  const counts = Core.sessionCounts([{ outcome: 'correct' }, { outcome: 'wrong' }, { outcome: 'help' }]);
  assert.deepEqual(plain(counts), { correct: 1, wrong: 1, skip: 0, help: 1 });
  assert.equal(Math.round(counts.correct / (counts.correct + counts.wrong + counts.help) * 100), 33);
});

test('tragovi i objašnjenja postoje za svih 200 računa, uključujući množenje jedinicom', () => {
  for (const id of Core.makePool(Core.DEFAULT_SETTINGS)) {
    const problem = Core.problemFromId(id);
    assert.equal(Core.childHint(problem, 0), '');
    assert.ok(Core.childHint(problem, 1).length > 10);
    assert.ok(Core.childHint(problem, 2).includes(`${problem.expression} =`));
  }
  assert.match(Core.childHint(Core.problemFromId('m:1:7'), 2), /1 × 7 = 7/);
  assert.match(Core.childHint(Core.problemFromId('m:7:1'), 2), /7 × 1 = 7/);
  assert.match(Core.childHint(Core.problemFromId('m:7:8'), 2), /35 \+ 21 = 56/);
  assert.match(Core.childHint(Core.problemFromId('d:7:8'), 2), /7 × 8 = 56/);
});
