const { core, numbers, toCyrillic, origin, routes } = require('./site.cjs');
const { spawnSync } = require('node:child_process');

const scripts = { latn: 'latinica', cyrl: 'cirilica' };
const items = [
  { id: 'tablica-mnozenja-1-10', title: 'Tablica množenja u boji', category: 'color', description: 'Obojeni redovi i dijagonala pomažu da pronađeš proizvod.' },
  { id: 'tablica-mnozenja-crno-bela', title: 'Crno-bela tablica množenja', category: 'mono', description: 'Pregled svih 100 proizvoda za štampanje uz malo mastila.' },
  { id: 'prazna-tablica-mnozenja', title: 'Prazna tablica množenja', category: 'blank', description: 'Upiši proizvode u mrežu, pa ih proveri pomoću pune tablice.' }
].map(item => ({ ...item, page: 'charts', operation: 'multiply' }));
for (const [operation, slug, name, page] of [
  ['multiply', 'mnozenje', 'Množenje', 'products'],
  ['divide', 'deljenje', 'Deljenje', 'quotients'],
  ['mixed', 'mesoviti', 'Množenje i deljenje', 'quotients']
]) {
  if (operation !== 'mixed') for (const number of numbers) {
    items.push({ operation, page, number, count: 20, id: `${slug}-brojem-${number}-zadaci`,
      category: 'single', title: `${name} brojem ${number}`,
      description: operation === 'multiply' ? `Dva kruga od po 10 zadataka. Broj ${number} menja mesto.` : `Dva kruga sa deliocem ${number}. Količnici su od 1 do 10.` });
  }
  for (const count of [20, 30, 50]) {
    const description = operation === 'mixed' ? `Po ${count / 2} zadataka iz množenja i deljenja.` :
      operation === 'multiply' ? 'Činioci od 1 do 10 u različitim kombinacijama.' : 'Deljenje bez ostatka sa svih deset delilaca.';
    items.push({ operation, page, count, id: `${slug}-${count}-zadataka`, category: 'varied',
      title: `${name} · ${count} zadataka`, description: description + (count === 20 ? ' Predlog za pet minuta vežbe.' : '') });
  }
}

function exercises(item, seed = 20261214) {
  // Seed each sheet independently so inserting another resource never changes it.
  for (const ch of item.id) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  function shuffled(values) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor(seed / 4294967296 * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  const { number, operation, count } = item;
  if (!count) return [];
  if (number) {
    const rounds = [shuffled(numbers), shuffled(numbers)];
    if (rounds[0].at(-1) === rounds[1][0]) rounds[1].reverse();
    return rounds.flatMap((round, i) => round.map(n => core.problemFromId(
      operation === 'divide' ? `d:${number}:${n}` : i ? `m:${n}:${number}` : `m:${number}:${n}`)));
  }
  // Each full block uses each table and each factor once, with no repeated pairs.
  const offsets = shuffled(numbers);
  const factors = shuffled(numbers);
  const problems = [];
  for (let i = 0; problems.length < count; i++) {
    for (const n of shuffled(numbers)) {
      const prefix = operation === 'divide' || (operation === 'mixed' && problems.length % 2) ? 'd' : 'm';
      problems.push(core.problemFromId(`${prefix}:${n}:${factors[(n + offsets[i]) % 10]}`));
    }
  }
  return shuffled(problems);
}

function filename(item, script, answers = false) {
  return `${item.id}${answers ? '-resenja' : ''}-${scripts[script]}`;
}

function documents() {
  const result = [];
  for (const item of items) {
    const tasks = exercises(item);
    for (const script of Object.keys(scripts)) {
      const t = script === 'latn' ? text => text : toCyrillic;
      const instruction = item.category === 'blank' ? 'Pomnoži brojeve iz reda i kolone. Upiši proizvod na preseku.' :
        item.count ? 'Izračunaj i upiši rezultate na linije.' : 'Pronađi red i kolonu. Na njihovom preseku je proizvod.';
      const text = {
        title: item.title, instruction, name: 'Ime', date: 'Datum', score: 'Broj tačnih odgovora',
        kind: item.count ? 'Radni list' : 'Brojevi od 1 do 10', key: 'Rešenja',
        check: 'Proveri odgovore po rednim brojevima.',
        tip: item.category === 'varied' && item.count === 20 ? 'Ako želiš, probaj da vežbaš pet minuta. Ne moraš da žuriš.' : '',
        pattern: 'Obrati pažnju na dijagonalu', example: 'Isti činioci daju kvadrat broja.',
        permission: 'Materijali su besplatni za ličnu upotrebu i korišćenje u nastavi.'
      };
      result.push({ file: filename(item, script), keyFile: tasks.length ? filename(item, script, true) : null,
        category: item.category, tasks, url: origin + routes[item.page === 'charts' ? 'multiply' : item.page],
        text: Object.fromEntries(Object.entries(text).map(([k,v]) => [k,t(v)])) });
    }
  }
  return result;
}

module.exports = { items, scripts, exercises, filename, documents };
if (require.main === module) {
  const input = JSON.stringify({ documents: documents(), matrix: numbers.map(a => numbers.map(b => core.problemFromId(`m:${a}:${b}`).answer)) });
  const child = spawnSync('python3', ['scripts/render.py', ...process.argv.slice(2)], { input, stdio: ['pipe','inherit','inherit'] });
  if (child.error) throw child.error;
  process.exitCode = child.status ?? 1;
}
