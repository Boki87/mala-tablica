const { items, scripts, filename } = require('./printables.cjs');
const { routes } = require('./site.cjs');

const sections = {
  charts: ['Tablice množenja', item => item.category === 'color' || item.category === 'mono'],
  blank: ['Prazna tablica', item => item.category === 'blank'],
  multiply: ['Množenje iz više tablica', item => item.category === 'varied' && item.operation === 'multiply'],
  products: ['Množenje jednim brojem', item => item.number && item.operation === 'multiply'],
  divide: ['Deljenje različitim brojevima', item => item.category === 'varied' && item.operation === 'divide'],
  quotients: ['Deljenje jednim brojem', item => item.number && item.operation === 'divide'],
  mixed: ['Mešoviti zadaci', item => item.operation === 'mixed']
};

function downloads(item, script) {
  function download(key) {
    const label = key ? 'Rešenja' : item.count ? 'Zadaci' : 'Tablica';
    return `<a download data-script="${script}" data-file="${key ? 'key' : 'sheet'}"
      aria-label="Preuzmi PDF · ${item.title} · ${label} · ${scripts[script]}"
      href="/printables/${filename(item, script, key)}.pdf">${label} ↓</a>`;
  }
  const latin = script === 'latn';
  return `<div class="downloads"><b data-script-fixed lang="${latin ? 'sr-Latn' : 'sr-Cyrl'}">${latin ? 'Latinica' : 'Ћирилица'}</b>${download(false)}${item.count ? download(true) : ''}</div>`;
}

function cards(group, page, practice) {
  const [name, filter] = sections[group];
  return `<section id="${group}"><h2>${name}</h2>
    <div class="resources">${items.filter(filter).map(item => {
      const title = item.page === page ? item.title : `<a href="${routes[item.page]}#${item.id}">${item.title}</a>`;
      const number = item.number || null;
      return `<article class="card sheet" id="${item.id}" data-resource="${item.id}" data-category="${item.category}"
        data-operation="${item.operation}" data-count="${item.count || 0}">
        <div class="sheet-head"><a class="preview" href="/printables/${filename(item, 'latn')}.webp" aria-label="Uvećaj prikaz · ${item.title}">
          <img width="601" height="850" loading="lazy" alt="${item.title}" src="/printables/${filename(item, 'latn')}.webp">
          <span>Uvećaj</span></a>
          <div><p class="format">PDF · A4 · 1 strana</p><h3>${title}</h3><p>${item.description}</p></div>
        </div>
        ${downloads(item, 'latn') + downloads(item, 'cyrl')}
        ${item.count ? practice(item.operation, number, 'sheet', !number && item.count === 20) : ''}
      </article>`;
    }).join('')}</div></section>`;
}

function catalogue(key, { practice, link }) {
  const mul = key === 'products';
  const op = mul ? 'multiply' : 'divide';
  const groups = {
    library: ['charts','blank','multiply','divide','mixed','products','quotients'],
    charts: ['charts','blank'], products: ['multiply','products'], quotients: ['divide','quotients','mixed']
  }[key];
  let intro, guide;
  if (key === 'charts') {
    intro = 'Za zid izaberite tablicu u boji, a za razred crno-belu. Prazna mreža služi za samostalno popunjavanje. Sve tri verzije su besplatne.';
    guide = `<h2>Kako koristiti praznu tablicu</h2>
      <p>Prvo popuni redove za 1, 2, 5 i 10. Zatim iskoristi ono što već znaš. Ako si upisao 5 · 8 = 40, možeš odmah upisati i 8 · 5 = 40. Preostala polja popuni u nekoliko kraćih pokušaja.</p>
      <p>U podešavanjima štampe izaberite papir A4, uspravno, jednu stranu po listu i veličinu 100%. Ako štampač odseca ivice, izaberite uklapanje u stranu.</p>
      <p>Pogledajte ${link('multiply','tablicu množenja')} za proveru ili preuzmite ${link('products','zadatke za množenje')}.</p>`;
  } else if (key === 'library') {
    intro = 'Besplatno preuzmite tablice i radne listove za kuću ili učionicu. Izaberite pismo u redu za preuzimanje. Rešenja su u posebnom PDF dokumentu koji možete sačuvati samo za sebe.';
    guide = `<h2>Šta prvo odštampati?</h2>
      <p>Za prvi susret sa tablicom uzmite obojeni primerak i praznu mrežu. Kad dete razume kako se dobija proizvod, izaberite list sa jednim brojem. Za ponavljanje više tablica dovoljna je i jedna kolona mešovitih zadataka.</p>
      <p>Pre štampe pogledajte ${link('multiply','primere množenja')} i ${link('divide','primere deljenja')}.</p>`;
  } else {
    intro = `Preuzmite besplatne zadatke za ${mul ? 'množenje' : 'deljenje bez ostatka'} i odvojena rešenja. Za pet minuta vežbe probajte list sa 20 zadataka. Vreme je samo predlog, dete može da nastavi svojim tempom.`;
    guide = mul ? `<h2>Po jedan broj ili više tablica?</h2>
      <p>Počnite jednim brojem. Dete neka uradi prvu kolonu, pa drugu kasnije, kad se redosled promeni. Kratko, redovno vežbanje može pomoći detetu da stekne sigurnost. Tek onda pomešajte tablice.</p>
      <p>U razredu neka parovi zamene listove i uz rešenja provere prvi krug. Za zadatak koji im je bio težak neka nacrtaju jednake grupe. Tu su i ${link('multiply','tablica množenja')}, ${link('charts','prazna mreža')} i ${link('quotients','zadaci za deljenje')}.</p>` :
      `<h2>Prvo proverite množenjem</h2><p>Ako je 42 : 6 teško, pitajte dete koliko puta treba uzeti po 6 da dobije 42. Zapišite 7 · 6 = 42, pa zajedno pročitajte 42 : 6 = 7. Proverite u ${link('divide','tablici deljenja')}.</p>
      <p>U paru jedno dete može pročitati zadatak, a drugo izgovoriti množenje kojim ga proverava. Zamenite uloge posle pet zadataka. Za dodatnu vežbu uzmite ${link('products','zadatke za množenje')}.</p>`;
  }
  const jump = groups.map(id => `<a href="#${id}">${sections[id][0]}</a>`).join('');
  return `<p class="lead">${intro}</p><div class="jump">${jump}</div>
    ${groups.map(id => cards(id, key, practice)).join('')}
    <section class="guide card">${guide}<div class="actions">
      ${key === 'library' ? practice('mixed', null, 'intro') : practice(key === 'charts' ? 'multiply' : op, null, 'intro', key !== 'charts') + link('library')}
    </div></section>
    <dialog aria-label="Pregled za štampu"><form method="dialog"><button class="btn">Zatvori</button></form><img alt=""></dialog>`;
}
module.exports = { catalogue };
