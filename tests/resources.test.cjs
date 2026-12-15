const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync, readdirSync } = require('node:fs');
const path = require('node:path');
const { core, routes, origin, pages, metadata, numbers } = require('../scripts/site.cjs');
const { items, exercises, filename, scripts, documents } = require('../scripts/printables.cjs');
const { render } = require('../scripts/pages.cjs');

test('one-off practice covers each matching fact and validates every option', () => {
  for (const n of numbers) {
    const mul = core.lessonFromSearch('?vezba=mnozenje&broj=' + n);
    const div = core.lessonFromSearch('?vezba=deljenje&broj=' + n);
    assert.equal(mul.pool.length, 19);
    assert.equal(div.pool.length, 10);
    for (const b of numbers) {
      assert.ok(mul.pool.includes(`m:${n}:${b}`) && mul.pool.includes(`m:${b}:${n}`));
      assert.ok(div.pool.includes(`d:${n}:${b}`));
      assert.equal(core.problemFromId(`m:${n}:${b}`).answer, n*b);
      const { left, right, answer } = core.problemFromId(`d:${n}:${b}`);
      assert.equal(left/right, b);
      assert.equal(right, n);
      assert.equal(answer, b);
    }
  }
  const all = core.lessonFromSearch('?vezba=mesano&minuta=5');
  assert.equal(all.minutes, 5);
  assert.equal(all.pool.length, 200);
  for (const param of ['deljenje&broj=0','deljenje&broj=11','mnozenje&broj=1.5','mesano&broj=1','deljenje&broj=1&broj=2','mnozenje&vezba=mesano','mesano&minuta=0','x','']) {
    assert.equal(core.lessonFromSearch('?vezba=' + param), null);
  }
});

test('worksheets are deterministic, balanced, integer-only and follow the exercise manifest', () => {
  assert.equal(items.length, 32);
  for (const item of items.filter(i => i.count)) {
    const tasks = exercises(item);
    assert.deepEqual(tasks, exercises(item));
    assert.notDeepEqual(tasks, exercises(item, 103));
    assert.equal(tasks.length, item.count);
    for (const task of tasks) {
      assert.ok(numbers.includes(task.table) && numbers.includes(task.factor));
      if (item.operation !== 'mixed') assert.equal(task.operation, item.operation);
      const { operation, left, right, answer } = task;
      assert.ok(Number.isInteger(answer) && right > 0);
      if (operation === 'divide') {
        assert.ok(numbers.includes(answer));
        assert.equal(answer * right, left);
      } else assert.equal(answer, left * right);
    }
    if (item.number) {
      for (const block of [tasks.slice(0,10), tasks.slice(10)]) {
        const factors = block.map(t => t.operation === 'multiply' ? t.answer/item.number : t.answer);
        assert.deepEqual(factors.sort((a,b) => a-b), numbers);
        assert.ok(block.every(t => t.table === item.number || (t.operation === 'multiply' && t.factor === item.number)));
      }
    } else {
      assert.equal(new Set(tasks.map(t => t.id)).size, tasks.length);
      for (const n of numbers) {
        assert.equal(tasks.filter(t => t.table === n).length, item.count/10);
        assert.equal(tasks.filter(t => t.factor === n).length, item.count/10);
      }
    }
    if (item.operation === 'mixed') assert.equal(tasks.filter(t => t.operation === 'divide').length, item.count/2);
  }
});

test('all configured PDFs and previews are present, linked and named by script', () => {
  const directory = path.join(__dirname, '../printables');
  const library = render('library');
  const files = new Set();
  for (const item of items) {
    for (const script of Object.keys(scripts)) {
      const base = filename(item, script);
      files.add(base + '.webp');
      const preview = readFileSync(path.join(directory, base + '.webp'));
      assert.equal(preview.toString('ascii', 8, 12), 'WEBP');
      for (const key of item.count ? [false, true] : [false]) {
        const file = filename(item, script, key) + '.pdf';
        files.add(file);
        assert.match(file, /^[a-z0-9-]+-(latinica|cirilica)\.pdf$/);
        assert.ok(library.includes(`href="/printables/${file}"`));
        assert.ok(render(item.page).includes(`href="/printables/${file}"`));
        const content = readFileSync(path.join(directory, file));
        assert.equal(content.toString('ascii',0,5), '%PDF-');
        assert.ok(content.includes('%%EOF') && content.includes('/FontFile2'));
      }
    }
  }
  assert.equal(files.size, 122 + 64);
  assert.deepEqual(new Set(readdirSync(directory)), new Set([...files,'matematika']));
  const docs = documents();
  for (let i=0; i<docs.length; i+=2) {
    assert.equal(docs[i].tasks, docs[i+1].tasks);
    assert.match(docs[i+1].text.title, /[а-я]/i);
    assert.ok(Object.values(routes).includes(new URL(docs[i].url).pathname));
  }
});

test('Latin initial HTML, canonical URLs, matching JSON-LD and indexable math', () => {
  assert.equal(new Set(Object.values(pages).map(p => p[0])).size, 57);
  assert.equal(new Set(Object.values(pages).map(p => p[1])).size, 57);
  assert.match(metadata('home', 'abc_123'), /google-site-verification" content="abc_123"/);
  assert.throws(() => metadata('home', 'bad" token'));
  for (const [key, route] of Object.entries(routes)) {
    const head = metadata(key);
    assert.ok(head.includes(`rel="canonical" href="${origin + route}"`));
    assert.ok(head.includes('property="og:image"'));
    assert.ok(!head.includes('google-site-verification'));
    const schema = JSON.parse(head.match(/application\/ld\+json">(.+)<\/script>/)[1]);
    assert.equal(schema['@graph'][0].url, origin + route);
    if (key === 'home') continue;
    const page = render(key);
    assert.ok(page.includes(`<h1>${pages[key][2]}</h1>`));
    assert.ok(page.includes('lang="sr-Latn"'));
    assert.equal(schema['@graph'][1].itemListElement.at(-1).item['@id'], origin + route);
    for (const match of page.matchAll(/href="(\/\?vezba=[^"]+)"/g)) {
      assert.ok(core.lessonFromSearch(match[1].slice(1).replaceAll('&amp;', '&')));
    }
  }
  for (const key of ['multiply','divide']) {
    const html = render(key);
    assert.equal((html.match(/<td[ >]/g) || []).length, 100);
    assert.equal((html.match(/<caption>/g) || []).length, key === 'multiply' ? 1 : 10);
    assert.equal((html.match(/data-placement="numbers"/g) || []).length, 10);
  }
});
