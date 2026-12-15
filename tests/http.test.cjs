const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cpSync, mkdtempSync, rmSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const preview = require('../scripts/preview.cjs');
const { routes, origin } = require('../scripts/site.cjs');

test('crawl built sitemap, internal links, anchors, files, redirects and errors', async context => {
  const tmp = mkdtempSync(join(tmpdir(), 'mala-tablica-crawl-'));
  context.after(() => rmSync(tmp, { recursive: true, force: true }));
  for (const file of ['index.html','pwa.js','analytics.js','analytics-config.js','sw.js','manifest.webmanifest','icons','scripts','materijali','learn.css','learn.js','printables']) {
    cpSync(join(__dirname, '..', file), join(tmp, file), { recursive:true });
  }
  execFileSync(process.execPath, ['scripts/build.cjs'], { cwd: tmp, env: { NODE_ENV: 'production' } });
  const server = preview(join(tmp, 'dist'));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  context.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const fetched = new Map();
  async function get(path) {
    if (fetched.has(path)) return fetched.get(path);
    const response = await fetch(base + path, { redirect:'manual' });
    assert.equal(response.status, 200, path);
    const type = response.headers.get('content-type');
    if (path.endsWith('.pdf')) assert.equal(type, 'application/pdf');
    if (path.endsWith('.zip')) assert.equal(type,'application/zip');
    const text = /\.(zip|pdf|webp)$/.test(path) ? (await response.arrayBuffer(), '') : await response.text();
    fetched.set(path, text);
    return text;
  }
  assert.equal(await get('/robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  const sitemap = await get('/sitemap.xml');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(urls, Object.values(routes).map(route => origin + route));
  for (const url of urls) {
    const html = await get(new URL(url).pathname);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
    assert.ok(html.includes('<h1>'));
    const image = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
    assert.equal(image.origin, origin);
    await get(image.pathname);
    for (const [, raw] of html.matchAll(/<(?:a|link|img|script) [^>]*?(?:href|src)="([^"]+)"/g)) {
      const link = new URL(raw.replaceAll('&amp;', '&'), url);
      if (link.origin !== origin) continue;
      const target = await get(link.pathname + link.search);
      if (link.hash) assert.ok(target.includes(`id="${link.hash.slice(1)}"`), link.href);
    }
  }
  assert.equal([...fetched.keys()].filter(file => file.endsWith('.pdf')).length, 122 + 1942);
  for (const path of ['/unknown', '/printables/missing.pdf', '/.env.local', '/docs/product.md']) {
    assert.equal((await fetch(base+path)).status, 404, path);
  }
  for (const suffix of ['.html','/']) {
    const response = await fetch(base + routes.divide + suffix + '?x=1', { redirect:'manual' });
    assert.equal(response.status, 308);
    assert.equal(response.headers.get('location'), routes.divide + '?x=1');
  }
});
