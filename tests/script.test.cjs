const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const html = readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const context = vm.createContext({});
for (const id of ['tablica-core', 'tablica-text']) {
  vm.runInContext(html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)<\\/script>`))[1], context);
}
const { TablicaCore: Core, TablicaText: Text } = context;
const plain = value => JSON.parse(JSON.stringify(value));

test('Serbian script conversion handles the whole alphabet and digraph casing', () => {
  const latin = 'a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š';
  const cyrillic = 'а б в г д ђ е ж з и ј к л љ м н њ о п р с т ћ у ф х ц ч џ ш';
  assert.equal(Text.toCyrillic(latin), cyrillic);
  assert.equal(Text.toCyrillic(latin.toUpperCase()), cyrillic.toUpperCase());
  assert.equal(Text.toCyrillic('Ljiljana, Njegoš i Džin. MNOŽENJE I DELJENJE'), 'Љиљана, Његош и Џин. МНОЖЕЊЕ И ДЕЉЕЊЕ');
  assert.equal(Text.toCyrillic('Upiši odgovor, pa klikni „Proveri”.'), 'Упиши одговор, па кликни „Провери”.');
});

test('conversion preserves math, URLs, keyboard tokens and technical product names', () => {
  assert.equal(Text.toCyrillic('7 × 8 = 56; 56 ÷ 7 = 8 · 5:00 · 100%'), '7 × 8 = 56; 56 ÷ 7 = 8 · 5:00 · 100%');
  assert.equal(Text.toCyrillic('PIN i JSON · PWA preko HTTPS · PostHog · JavaScript'), 'PIN и JSON · PWA преко HTTPS · PostHog · JavaScript');
  assert.equal(Text.toCyrillic('Android: Chrome-u; iPhone / iPad: Safari-ju'), 'Android: Chrome-у; iPhone / iPad: Safari-ју');
  assert.equal(Text.toCyrillic('Adresa https://tablica.rs/pomoc?izbor=deljenje'), 'Адреса https://tablica.rs/pomoc?izbor=deljenje');
});

test('every math hint can render in Cyrillic without changing its equation', () => {
  for (const id of Core.makePool(Core.DEFAULT_SETTINGS)) {
    const problem = Core.problemFromId(id);
    for (const level of [1, 2]) {
      const converted = Text.toCyrillic(Core.childHint(problem, level));
      assert.doesNotMatch(converted, /[a-zčćđšž]/i);
      if (level === 2) assert.ok(converted.includes(`${problem.expression} =`));
    }
  }
});

test('script preference survives backups; old backups default to Latin and retain scores', () => {
  const original = { version: 1, settings: { operation: 'multiply', tables: [7, 8] }, records: { 'm:7:8': plain(Core.gradeRecord(null, 'wrong', 1800000000000)) } };
  assert.equal(Core.normalizeData(original).settings.script, 'latn');
  for (const script of ['latn', 'cyrl']) {
    const data = { ...original, settings: { ...original.settings, script } };
    const loaded = Core.normalizeData(JSON.parse(JSON.stringify(data)));
    assert.equal(loaded.settings.script, script);
    assert.deepEqual(plain(loaded.records), plain(Core.normalizeData(original).records));
    assert.deepEqual(plain(Core.makePool(loaded.settings)), ['m:7:7', 'm:7:8', 'm:8:7', 'm:8:8']);
  }
  for (const script of [null, '', 'sr-Cyrl', 'other', 1]) {
    assert.throws(() => Core.normalizeData({ ...original, settings: { ...original.settings, script } }));
  }
});
