const { pages, routes, metadata, source, core, numbers } = require('./site.cjs');
const { catalogue } = require('./cards.cjs');

const join = (items, fn) => items.map(fn).join('');
const link = (key, label = pages[key][2]) => `<a href="${routes[key]}">${label}</a>`;
const labels = { multiply: 'množenje', divide: 'deljenje', mixed: 'mešovite zadatke' };
function practice(op, number, placement, five = false) {
  const label = `Vežbaj ${labels[op]}${number ? ' brojem ' + number : ''}${five ? ' 5 minuta' : ''}`;
  const url = '/?vezba=' + { multiply: 'mnozenje', divide: 'deljenje', mixed: 'mesano' }[op]
    + (number ? '&amp;broj=' + number : '') + (five ? '&amp;minuta=5' : '');
  const short = placement === 'numbers';
  return `<a class="btn${placement === 'intro' ? ' primary' : ''}" data-operation="${op}" data-placement="${placement}" href="${url}" aria-label="${label}">${short ? number : label}</a>`;
}

function reference(op) {
  const mul = op === 'multiply';
  const intro = mul
    ? 'Nađi prvi činilac u levoj koloni, a drugi u gornjem redu. Na mestu gde se red i kolona ukrštaju stoji njihov proizvod.'
    : 'Rasporedi 24 kockice podjednako u 6 kutija. Koliko kockica ima u svakoj? U tabeli za deljenje brojem 6 pronađi 24 : 6 = 4.';
  const matrix = `<div class="card matrix"><div class="scroll" tabindex="0" role="region" aria-label="Tablica množenja">
    <table><caption>Proizvodi brojeva od 1 do 10</caption>
    <thead><tr><th scope="col" aria-label="Množenje">·</th>${join(numbers, n => `<th scope="col">${n}</th>`)}</tr></thead>
    <tbody>${join(numbers, a => `<tr><th scope="row">${a}</th>${join(numbers, b => `<td${a === b ? ' class="square"' : ''}>${core.problemFromId(`m:${a}:${b}`).answer}</td>`)}</tr>`)}</tbody></table></div>
    <p>Na dijagonali su podebljani kvadrati brojeva. Tu su oba činioca ista, kao u primeru 6 · 6 = 36.</p></div>`;
  const division = `<div class="divisors">${join(numbers, d => `<table class="card"><caption>Deljenje brojem ${d}</caption>
    <thead><tr><th scope="col">Zadatak</th><th scope="col">Količnik</th></tr></thead>
    <tbody>${join(numbers, n => `<tr><th scope="row">${core.problemFromId(`d:${d}:${n}`).left} : ${d} =</th><td>${n}</td></tr>`)}</tbody></table>`)}</div>`;
  return `<p class="lead">${intro}</p>
  <div class="actions">${practice(op, null, 'intro')}
    ${mul ? '<a class="btn" data-resource="tablica-mnozenja-1-10" data-script="latn" data-preferred href="/printables/tablica-mnozenja-1-10-latinica.pdf" download>Preuzmi tablicu u boji (PDF)</a>' : link('quotients', 'Zadaci za deljenje za štampanje')}</div>
  ${mul ? matrix : ''}
  <section><h2>Vežbaj ${labels[op]} po brojevima</h2>
    <p>${mul ? 'Izaberi jedan činilac. Drugi će se menjati od 1 do 10.' : 'Izaberi delilac. U svim zadacima količnik je ceo broj od 1 do 10.'}</p>
    <div class="numbers">${join(numbers, n => practice(op, n, 'numbers'))}</div>
  </section>
  ${mul ? `<div class="guides">
    <section class="card"><h2>Šta znači množenje?</h2>
    <p>Nacrtaj 3 reda sa po 4 kružića. Kad ih sabereš po redovima, dobijaš 4 + 4 + 4 = 12. Kraće to pišemo 3 · 4 = 12.</p>
    <p>Okreni papir. Sada vidiš 4 reda sa po 3 kružića. Broj kružića se nije promenio. Zato je 3 · 4 isto što i 4 · 3.</p></section>
    <section class="card"><h2>Tri prečice za računanje</h2>
    <ul><li><b>Sa 2</b> udvostruči broj. Za 2 · 7 saberi 7 + 7.</li>
    <li><b>Sa 10</b> broju dopiši nulu. Sedam desetica je 70.</li>
    <li><b>Sa 5</b> uzmi polovinu tog rezultata. Pola od 70 je 35, pa je 5 · 7 = 35.</li></ul></section></div>
    <section><h2>Kako vežbati kod kuće</h2><p>Pre učenja napamet, neka dete složi jednake grupe predmeta i objasni šta broji. Tako može samo da izvede rezultat kad ga zaboravi. Svakog dana odvojite nekoliko minuta za dva poznata primera i jedan teži. Sutradan prvo pitajte za taj teži primer.</p>
    <p>Za rad na papiru tu su ${link('charts', 'puna i prazna tablica')} i ${link('products', 'radni listovi')}. Za proveru proizvoda otvorite ${link('divide', 'tablicu deljenja')}.</p></section>` :
    `<section><h2>Deljenje bez ostatka</h2>${division}</section>
    <section class="card guide"><h2>Kako da proveriš rezultat?</h2>
    <p>Sedam kesica sa po osam klikera ima ukupno 56 klikera. Od jednog proizvoda dobijaš dva zadatka deljenja.</p>
    <div class="facts"><b>7 · 8 = 56</b><b>56 : 7 = 8</b><b>56 : 8 = 7</b></div>
    <p>Ako znaš broj kesica, tražiš koliko je klikera u svakoj. Ako znaš koliko ide u kesicu, tražiš broj kesica. Pomnoži količnik deliocem i treba da dobiješ deljenik. Proveri u ${link('multiply', 'tablici množenja')}.</p></section>`}`;
}

const school = require('./school.cjs');
const math = require('./math-pages.cjs');
function render(key) {
  const title = pages[key][2];
  const ref = ['multiply','divide'].includes(key);
  const brand = source.match(/<div class="brand">.*<\/div>/)[0];
  const menu = source.match(/<details class="learn-menu">.*?<\/details>/)[0];
  const footer = source.match(/<div class="resource-links">.*?<\/div>/)[0];
  const notice = source.match(/<details id="analytics-notice".*?<\/details>/)[0];
  if (key === 'generator') return math.generator(metadata(key), notice);
  const special = key === 'library' || school.parents(key).length;
  const body = special ? math.content(key) : '';
  const existing = key === 'library' ? '<section id="tablice"><h2>Tablice i listovi za množenje i deljenje</h2>'+catalogue(key, { practice, link })+'</section>'
    : special ? '' : (ref ? reference(key) : catalogue(key, { practice, link })) +
      '<div class="jump"><a href="/matematika/2-razred/tablica">Tablica za 2. razred · Lekcije i kontrolna</a></div>';
  return `<!doctype html>
<html lang="sr-Latn"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#155e58">
  <link rel="icon" href="/icons/icon-192.png">
  ${metadata(key)}
  <link rel="stylesheet" href="/learn.css">
  <script defer src="/text.js"></script>
  <script defer src="/analytics-config.js"></script>
  <script defer src="/analytics.js"></script>
  <script defer src="/learn.js"></script>
  ${key === 'library' || key.startsWith('grade-') ? '<script defer src="/assets/library.js"></script>' : ''}
</head><body data-page="${key}">
  <header class="topbar"><div class="shell topbar-inner">
    <a href="/" class="home">${brand}</a>
    <label hidden id="reader">Pismo <select data-script-fixed><option value="latn" lang="sr-Latn">Latinica</option><option value="cyrl" lang="sr-Cyrl">Ћирилица</option></select></label>
    <nav aria-label="Glavna navigacija"><a class="tab" href="/">Vežbanje</a>${menu}</nav>
  </div></header>
  <main class="shell">
    <div class="crumb"><a href="/">Početna</a> / ${school.parents(key).map(k=>link(k,k==='library'?'Matematika':pages[k][2])+' / ').join('')}${title}</div>
    <h1>${title}</h1>
    ${body}${existing}
  </main>
  <footer class="shell">${footer}
    <p>Materijali su besplatni za ličnu upotrebu i korišćenje u nastavi.</p>
    ${notice}
  </footer>
</body></html>`;
}
module.exports = { render };
