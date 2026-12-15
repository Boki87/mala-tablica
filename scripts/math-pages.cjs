const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { grades, gradePath, areaPath, topics, lessons, release, summaries } = require('./school.cjs');
const guidance = require('./topics.cjs');
const { checks, documents, files, kinds, bundle } = release;
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const arrow = '<span aria-hidden="true">→</span>';
const labels = ['Rešeni primeri','Radni listovi','Rešenja radnih listova','Pripremne kontrolne','Rešenja kontrolnih vežbi'];

const filePath = '/printables/matematika/';
function size(path) {
  const {pages,bytes} = files[path];
  const unit = pages%10===1 && pages%100!==11 || pages%10>4 || pages%10===0 || (pages%100>=11 && pages%100<=14) ? 'strana' : 'strane';
  return `${pages} ${unit} · ${bytes<1e6 ? Math.ceil(bytes/1000)+' KB' : (bytes/1e6).toFixed(1).replace('.',',')+' MB'}`;
}
function pdf(key, label, type, style='') {
  return `<div class="pdf-pair">${Object.entries(documents[key]).map(([script,path])=>`<a download class="pdf-link ${style}" data-file="${type}" data-script="${script}" href="${filePath+path}"><strong>${label}</strong><small>PDF · ${script==='latn'?'Latinica':'Ћирилица'} · ${size(path)}</small></a>`).join('')}</div>`;
}
function books(g) {
  return `<div class="book-list" data-grade="${g}">${kinds.map((k,i)=>pdf(g+'-razred/'+k,labels[i],'book')).join('')}${pdf('00-vodic','Vodič za roditelje i učitelje','guide')}</div>`;
}
function search(g) {
  return `<div class="finder" hidden>
    <div class="filters"><label class="lookup"><svg width="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input id="find" type="search" autocomplete="off" maxlength="90" placeholder="Potraži temu, npr. nejednačine" aria-label="Pretraži oblasti i lekcije"></label>
    <select aria-label="Razred" id="school-grade" ${g?'hidden':''}><option value="">Svi razredi</option>${grades.map(n=>`<option value="${n}" ${n===g?'selected':''}>${n}. razred</option>`).join('')}</select>
    <select aria-label="Vrsta materijala" id="material"><option value="">Svi materijali</option><option value="area">Kontrolne po oblastima</option><option value="sheet">Radni listovi</option><option value="test">Kontrolne po lekcijama</option><option value="example">Rešeni primeri</option></select>
    </div>
    <div id="matches" hidden><div class="results-head"><strong role="status"></strong><button type="button" id="clear">Obriši filtere</button></div>
    <div id="results"></div><button class="btn" id="more" type="button">Prikaži još</button></div>
  </div>`;
}
function generatorLink(target, topic, label) {
  return `<a class="btn create" data-generator href="/generator-vezbi?lekcija=${target}${topic?'&amp;oblast='+topic:''}&amp;pismo=lat">${label} ${arrow}</a>`;
}
function banner(g) {
  return `<aside class="maker">
    <svg width="78" height="78" viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-10 35 40)"><rect x="10" y="7" width="48" height="62" rx="6" fill="#fff"/><path d="M19 19h16m-16 20h28M19 49h18M19 58h22" stroke="#9ccac0" stroke-width="3"/>
      <path d="M20 29h8m-4-4v8m10-4h5m5-2h6m-6 4h6" stroke="#155e58" stroke-width="2.5"/></g>
      <g transform="rotate(32 60 38)"><rect x="54" y="7" width="12" height="50" rx="3" fill="#ffc463"/><path d="M54 55h12l-6 14Z" fill="#ffefd5"/><path d="M58 64h4l-2 6Z" fill="#163b37"/><path d="M54 15h12" stroke="#f18a61" stroke-width="5"/></g>
    </svg><div><h2>Generator vežbi</h2><p>Izaberi lekcije i napravi zadatke za do četiri grupe. Rešenja preuzmi posebno.</p></div>
    <a class="btn" href="/generator-vezbi${g?'?razred='+g:''}">Napravi vežbu ${arrow}</a></aside>`;
}
function hub() {
  return `<p class="lead">Besplatni radni listovi, rešeni primeri i pripremne kontrolne za štampanje.</p>
    ${search()}<div class="grades">${grades.map(g=>`<a class="grade-card card" href="${gradePath(g)}"><span class="number">${g}.</span><span>razred<small>${topics(g).length} oblasti · ${lessons(g).length} lekcij${g===2?'e':'a'}</small></span>${arrow}</a>`).join('')}</div>
    ${banner()}<div class="jump"><a href="#tablice">Tablice i listovi za množenje i deljenje ↓</a><a href="#knjizice">Knjižice i vodiči ↓</a></div>
    <section id="knjizice"><h2>Knjižice i vodiči</h2>
      <p>Izaberi razred za cele zbirke ili preuzmi komplet za sva četiri razreda na oba pisma.</p>
      <div class="units">${grades.map(g=>`<details class="unit card"><summary>${g}. razred</summary>${books(g)}</details>`).join('')}</div>
      <a download data-file="bundle" class="bundle" href="${filePath+bundle}">Preuzmi sve knjižice i kontrolne po oblastima (ZIP · ${size(bundle)})</a>
    </section>`;
}
function example(r) {
  const diagram = r.id==='3-9' ? '<svg class="grid-example" role="img" aria-label="Dve vodoravne prave koje seku jednu uspravnu pravu na kvadratnoj mreži" viewBox="0 0 140 80"><path d="M10 20h120M10 60h120M70 0v80" stroke="#155e58" stroke-width="2.5"/></svg>' : '';
  return `<div class="worked"><strong>Primer</strong><p>${esc(r.lat[3])}</p>${diagram}<details><summary>Prikaži postupak</summary><p>${esc(r.lat[4])}</p></details></div>`;
}
function lesson(r,t) {
  const [a,b,c,d,e] = r.docs;
  const linked = topics(r.grade).filter(o=>o.pages.includes(r.page));
  return `<details class="unit card" id="${r.id}" data-lesson="${r.id}" data-grade="${r.grade}">
    <summary>${esc(r.lat[0])}</summary><div class="unit-body">
    <p>${esc(r.lat[1])}</p><p>${esc(r.lat[2])}</p>${example(r)}
    <div class="choices">${pdf(b,'Preuzmi radni list','sheet','important')}${pdf(d,'Kratka kontrolna','test')}${pdf(a,'Primer za štampu','example')}</div>
    <div class="actions">${generatorLink(r.id,t?.id,'Napravi sličnu vežbu')}
    ${linked.some(x=>x.slug==='tablica')?'<a href="/">Vežbaj tablicu u aplikaciji</a>':''}
    <a href="${gradePath(r.grade)}#${r.id}" data-permalink>Veza do lekcije</a></div>
    <details class="answers"><summary>Za roditelje i učitelje</summary><p>${esc(r.tip)}</p>
    <div class="choices">${pdf(c,'Rešenja radnog lista','solution')}${pdf(e,'Rešenja kontrolne','key')}</div></details>
    ${t?'':`<div class="related">Kontrolne po oblastima · ${linked.map(o=>`<a href="${areaPath(o)}">${esc(o.lat[0])}</a>`).join(' · ')}</div>`}
    </div></details>`;
}
function grade(g) {
  const ordered = lessons(g);
  if(g===1) {
    const sequence=[17,18,5,9,12,10,23,33,2,11,24,25,4,26,27,28,1,19,20,21,22,29,30,3,7,8,31,34,14,15,16,13,6,32];
    ordered.sort((a,b)=>sequence.indexOf(a.page)-sequence.indexOf(b.page));
  }
  return `<p class="lead">${summaries[g-1]}.</p>${search(g)}
  <div class="jump"><a href="#oblasti">Kontrolne po oblastima</a><a href="#lekcije">Sve lekcije</a><a href="#knjizice">Knjižice</a></div>
  <section id="oblasti"><h2>Kontrolne po oblastima</h2><p>Svaka oblast sadrži primer, pripremnu kontrolnu i lekcije za ponavljanje.</p>
  <div class="areas">${topics(g).map(t=>`<a class="card area-link" href="${areaPath(t)}">${esc(t.lat[0])}${arrow}</a>`).join('')}</div></section>
  ${banner(g)}
  <section id="lekcije"><h2>Sve lekcije</h2><div class="units">${ordered.map(r=>lesson(r)).join('')}</div></section>
  <section id="knjizice"><h2>Knjižice za ${g}. razred</h2>${books(g)}</section>`;
}
function area(t) {
  const [n,tip] = guidance[t.id.slice(7)];
  const items=t.pages.map(n=>lessons(t.grade).find(r=>r.page===n));
  const sample=items.find(r=>r.page===n);
  return `<p class="lead">${esc(t.lat[1])}</p>
    <div class="teaching"><div class="explain"><p>${esc(sample.lat[2])}</p>${example(sample)}
    <p class="tip"><b>Obrati pažnju</b> · ${esc(tip)}</p></div>
    <div class="test-card card" data-grade="${t.grade}" data-area="${t.id}"><h2>Pripremna kontrolna</h2>
    <p>Cela oblast · 8 zadataka · 16 bodova</p>
    ${pdf(t.docs[0],'Preuzmi kontrolnu','area_test','important')}
    ${generatorLink(t.id,null,'Napravi novu varijantu')}
    <details class="answers"><summary>Za roditelje i učitelje</summary>${pdf(t.docs[1],'Rešenja sa postupkom i bodovanjem','area_key')}</details></div></div>
    <section><h2>Vežbaj po lekcijama</h2><div class="units">${items.map(r=>lesson(r,t)).join('')}</div></section>
    <div class="jump"><a href="${gradePath(t.grade)}">Sve oblasti za ${t.grade}. razred</a><a href="${gradePath(t.grade)}#knjizice">Knjižice za štampu</a></div>`;
}
function content(key) {
  if(key==='library')return hub();
  return key.startsWith('grade-')?grade(Number(key.slice(-1))):area(checks.find(t=>t.id===key));
}

function generator(head,notice) {
  return readFileSync(join(__dirname,'../materijali/generator/index.html'),'utf8')
    .replaceAll('<script defer src="','<script defer src="/assets/generator/')
    .replace(/<title>.*?<\/title>/,()=> head+`
      <meta name="referrer" content="no-referrer">
      <script defer src="/analytics-config.js"></script><script defer src="/analytics.js"></script>`)
    .replace('href="style.css"','href="/assets/generator/style.css"')
    .replace('../index.html#oblasti','/').replace('../index.html#oblast-3-nejednacine','/materijali-za-stampanje')
    .replace('<body>','<body data-page="generator">')
    .replace('  <div class="layout">',`<noscript>Za generator uključi JavaScript ili <a href="/materijali-za-stampanje">otvori gotove vežbe</a>.</noscript>
      <section id="start" hidden>
        <p>Izaberi razred i gradivo. Zadatke, postupke i ključ možeš preuzeti odvojeno.</p>
        <div id="pick-grade" class="actions">${grades.map(g=>`<button data-grade="${g}">${g}. razred</button>`).join('')}</div>
        <div id="pick-subject" hidden><label>Oblast ili kombinacija lekcija<select id="pick-area"></select></label>
          <label id="pick-label" hidden>Početna lekcija<select id="pick-unit"></select></label>
          <p class="note">U podešavanjima možeš promeniti izbor lekcija, težinu i broj grupa.</p>
          <button class="primary" id="begin">Napravi vežbu</button></div>
        <details><summary>Otvori sačuvanu vežbu</summary>
          <label>Oznaka ili veza<input id="saved-code" spellcheck="false"></label><button id="load-code">Otvori vežbu</button>
        </details>
      </section><div class="layout" hidden>`)
    .replace('3. razred &nbsp; / &nbsp; Nejednačine','Matematika za 1–4. razred')
    .replace('</main>',`</main><footer>${notice}</footer>`);
}
module.exports = {content,generator};
