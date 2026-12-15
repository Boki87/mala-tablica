const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const origin = 'https://tablica.rs';
const source = readFileSync(path.join(__dirname, '../index.html'), 'utf8');
// Share the standalone app's pure functions without shipping its UI to readers.
const script = id => source.split(`<script id="${id}">`)[1].split('</script>')[0];
const textScript = script('tablica-text');
const context = vm.createContext({ URLSearchParams });
vm.runInContext(script('tablica-core') + textScript, context);
const { TablicaCore: core, TablicaText: { toCyrillic } } = context;
const numbers = Array.from(core.DEFAULT_SETTINGS.tables);
const routes = {
  home: '/',
  multiply: '/tablica-mnozenja',
  divide: '/tablica-deljenja',
  charts: '/tablica-mnozenja-za-stampanje',
  products: '/zadaci-za-mnozenje',
  quotients: '/zadaci-za-deljenje',
  library: '/materijali-za-stampanje'
};
const pages = {
  home: ['Mala tablica — množenje i deljenje', 'Besplatna aplikacija za vežbanje tablice množenja i deljenja. Vežbajte zajedno ili samostalno, uz ponavljanje težih zadataka i bez registracije.', 'Vežbanje'],
  multiply: ['Tablica množenja od 1 do 10 – Učenje i vežbanje', 'Naučite kako da čitate tablicu množenja od 1 do 10. Izaberite broj za vežbu ili preuzmite tablicu i zadatke za štampanje.', 'Tablica množenja od 1 do 10'],
  divide: ['Tablica deljenja do 100 – Učenje i vežbanje', 'Naučite tablicu deljenja do 100 uz pregledne primere, besplatne zadatke i interaktivno vežbanje. Proverite količnik množenjem.', 'Tablica deljenja do 100'],
  charts: ['Tablica množenja za štampanje – Besplatan PDF', 'Preuzmite tablicu množenja od 1 do 10 za štampanje. Izaberite tablicu u boji, crno-belu ili praznu, na latinici ili ćirilici.', 'Tablica množenja za štampanje'],
  products: ['Zadaci za vežbanje množenja – Besplatni PDF radni listovi', 'Odštampajte zadatke za množenje jednim brojem ili izaberite 20, 30 ili 50 zadataka iz više tablica. Rešenja preuzmite odvojeno.', 'Zadaci za vežbanje množenja'],
  quotients: ['Zadaci za vežbanje deljenja – Besplatni PDF radni listovi', 'Vežbajte deljenje bez ostatka do 100. Preuzmite zadatke po deliocu, listove sa više delilaca i mešovite zadatke sa zasebnim rešenjima.', 'Zadaci za vežbanje deljenja'],
  library: ['Matematika za 1–4. razred – Besplatni materijali za štampanje', 'Pronađite lekcije, radne listove i pripremne kontrolne sa rešenjima za prva četiri razreda. Preuzmite PDF na latinici ili ćirilici.', 'Matematika za 1–4. razred']
};

const school = require('./school.cjs');
school.register(routes, pages);

function metadata(key, verification) {
  const [title, description, name] = pages[key];
  const home = key === 'home';
  const url = origin + routes[key];
  const label = home ? title : title + ' | Mala tablica';
  const common = { url, description, inLanguage: 'sr-Latn', isAccessibleForFree: true };
  const parents = school.parents(key);
  const graph = home ? [
    { '@type': 'WebSite', name: 'Mala tablica', ...common },
    { '@type': 'WebApplication', name: 'Mala tablica', ...common, applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web', offers: { '@type': 'Offer', price: 0, priceCurrency: 'RSD' } }
  ] : [
    { '@type': 'LearningResource', name, ...common },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Početna', item: { '@type': 'WebPage', '@id': origin + '/' } },
      ...parents.map((k,i)=>({ '@type':'ListItem', position:2+i, name:pages[k][2], item:{ '@type':'WebPage', '@id':origin+routes[k] } })),
      { '@type': 'ListItem', position: 2+parents.length, name, item: { '@type': 'WebPage', '@id': url } }
    ] }
  ];
  if (verification && !/^[a-zA-Z0-9_-]+$/.test(verification)) throw Error('Invalid Google site verification token');
  return `<title>${label}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  ${home && verification ? `<meta name="google-site-verification" content="${verification}">` : ''}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Mala tablica">
  <meta property="og:locale" content="sr_RS">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${label}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${origin}/icons/share.png">
  <meta property="og:image:alt" content="Mala tablica · Množenje i deljenje">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
}

function addSite(contents, env) {
  const put = (file, html) => contents.set(file, Buffer.from(html));
  put('index.html', source.replace(/<meta name="description".*\n.*<title>.*<\/title>/, () => metadata('home', env.GOOGLE_SITE_VERIFICATION?.trim())));
  put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.values(routes).map(route => `  <url><loc>${origin}${route}</loc></url>`).join('\n')}
</urlset>\n`);
  const style = source.split('<style>')[1].split('</style>')[0];
  const shared = style.slice(0, style.indexOf('.setup {')) + style.slice(style.indexOf('.btn {'), style.indexOf('.start {')) + style.split('/* Resource links */')[1];
  put('learn.css', shared + contents.get('learn.css').toString());
  put('text.js', textScript.replace('(?:PostHog|','(?:[IVXLCDM]{2,}|[ABCDVXLM]|AB|(?<=[0-9_] )a|mm|cm|dm|km|m|kg|g|t|ml|dl|hl|cl|l|ha|h|min|s|x|ZIP|MB|KB|PostHog|'));
  school.assets(contents, textScript);
  const { render } = require('./pages.cjs');
  for (const [key, route] of Object.entries(routes)) {
    if (key !== 'home') put(route.slice(1) + '.html', render(key));
  }
}

module.exports = { addSite, metadata, source, pages, routes, origin, core, numbers, toCyrillic, textScript };
