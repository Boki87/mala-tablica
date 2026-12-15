const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const root = join(__dirname, '..');
const src = join(root, 'materijali');
const manifest = join(src, 'izdanje.json');
// The Python exporter uses site.cjs for transliteration before the first release.
const release = existsSync(manifest) ? require(manifest) : {};
const { records, checks, files, documents, kinds, bundle } = release;
const grades = [1, 2, 3, 4];
const gradeKey = g => 'grade-' + g;
const gradePath = g => '/matematika/' + g + '-razred';
const areaPath = t => gradePath(t.grade) + '/' + t.slug;
const topics = g => checks.filter(t => t.grade === g);
const lessons = g => records.filter(r => r.grade === g);
const summaries = [
  'Brojanje, sabiranje i oduzimanje do 100, oblici, novac i merenje',
  'Računanje do 100, tablica množenja i deljenja, delovi celine, vreme i dužina',
  'Računanje do 1 000, nejednačine, razlomci, geometrija i mere',
  'Višecifreni brojevi, razlomci, decimalni zapis, površina i zapremina'
];
function register(routes, pages) {
  routes.generator = '/generator-vezbi';
  pages.generator = ['Generator vežbi iz matematike za 1–4. razred', 'Sastavite radni list ili pripremnu kontrolnu za do četiri grupe. Sačuvajte zadatke, postupke i ključ kao zasebne PDF dokumente.', 'Generator vežbi'];
  for (const g of grades) {
    routes[gradeKey(g)] = gradePath(g);
    pages[gradeKey(g)] = [`Matematika za ${g}. razred – Zadaci sa rešenjima`, summaries[g-1] + '. Besplatni radni listovi i kontrolne za štampu.', `Matematika za ${g}. razred`];
  }
  for (const t of checks || []) {
    routes[t.id] = areaPath(t);
    pages[t.id] = [`${t.lat[0]} za ${t.grade}. razred – Zadaci i kontrolna`,
      `${t.lat[1].replace(/\.$/, '')}. Preuzmite radne listove sa rešenjima ili napravite novu vežbu za ${t.grade}. razred.`, t.lat[0]];
  }
}
function parents(key) {
  const area = checks?.find(t => t.id === key);
  if (area) return ['library',gradeKey(area.grade)];
  return key.startsWith('grade-') || key === 'generator' ? ['library'] : [];
}
function assets(contents, textScript) {
  assert.ok(records && checks, 'Run npm run prepare:school first');
  assert.equal(records.length, 172);
  assert.equal(checks.length, 45);
  assert.equal(new Set(checks.map(areaPath)).size, checks.length);
  const names = Object.fromEntries(records.map(r => [r.id, r.lat[0]]));
  assert.deepEqual(new Set(checks.flatMap(t => t.pages.map(n => t.grade+'-'+n))), new Set(Object.keys(names)));
  const expected = ['00-vodic', ...grades.flatMap(g=>kinds.map(k=>g+'-razred/'+k))];
  for (const r of records) {
    assert.equal(r.id, r.grade+'-'+r.page);
    assert.deepEqual(r.docs,kinds.map(k=>r.grade+'-razred/listovi/'+r.id+'-'+k));
    expected.push(...r.docs);
  }
  for (const t of checks) {
    assert.equal(t.id, 'oblast-'+t.grade+'-'+t.slug);
    assert.match(t.slug,/^[a-z0-9-]+$/);
    assert.deepEqual(t.docs,['kontrolna','resenja'].map(k=>t.grade+'-razred/oblasti/'+t.id.slice(7)+'-'+k));
    expected.push(...t.docs);
  }
  const paths = [bundle];
  assert.equal(bundle,'knjizice-i-kontrolne.zip');
  for (const key of expected) {
    assert.deepEqual(documents[key], { latn:'latinica/'+key+'.pdf', cyrl:'cirilica/'+key+'.pdf' });
    paths.push(...Object.values(documents[key]));
  }
  assert.equal(new Set(paths).size, 1943);
  assert.deepEqual(new Set(paths), new Set(Object.keys(files)));
  for (const path of paths) {
    assert.match(path,/^[a-z0-9/-]+\.(pdf|zip)$/);
    const url = 'printables/matematika/'+path;
    const data = readFileSync(join(root,url));
    assert.equal(files[path].bytes,data.length,url);
    assert.equal(files[path].sha256,createHash('sha256').update(data).digest('hex'),url);
    contents.set(url,data);
  }
  const put = (path, value) => contents.set(path, Buffer.from(value));
  const book = { names, topics:checks.map(({id,grade,pages,lat,slug})=>({id,grade,pages,name:lat[0],slug})) };
  const prefix = 'assets/generator/';
  put(prefix+'book.js','globalThis.SchoolBook='+JSON.stringify(book)+';');
  put(prefix+'text.js',textScript.replace('(?:PostHog|','(?:[IVXLCDM]+|(?<=[0-9_] )a|mm|cm|dm|km|m|kg|g|ml|dl|l|ha|h|min|s|PostHog|'));
  for (const file of ['style.css','app.js','curriculum.js','engine.js','language.js','lessons.js','originals.js','pdf.js','variations.js',
    'vendor/fonts.js','vendor/jspdf.umd.min.js','vendor/NotoSans-OFL.txt','vendor/jspdf-LICENSE.txt']) {
    contents.set(prefix+file,readFileSync(join(src,'generator',file)));
  }
  const index = [...checks,...records].map(r=>({
    grade:r.grade, title:r.lat[0], keywords:[r.lat[0],r.aliases||'',r.lat[1]],
    area:!!r.pages, href:r.pages?areaPath(r):gradePath(r.grade)+'#'+r.id
  }));
  put('assets/library.js', '(() => {\n'+readFileSync(join(src,'search.js'),'utf8')+
    '\nconst entries='+JSON.stringify(index)+';\n'+readFileSync(join(__dirname,'library.js'),'utf8')+'\n})();');
}
module.exports = {register, parents, assets, grades, gradePath, areaPath, topics, lessons, release, summaries};
