const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const root = path.join(__dirname, '..');

function worker(scope = 'https://example.test/math/') {
  const handlers = {};
  const stores = new Map();
  let online = true;
  let claimed = false;
  async function network(request) {
    if (!online) throw new Error('offline');
    const relative = new URL(request.url).pathname.slice(new URL(scope).pathname.length);
    return new Response(readFileSync(path.join(root, relative || 'index.html')));
  }
  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const entries = stores.get(name);
      return {
        async addAll(requests) {
          const responses = await Promise.all(requests.map(network));
          requests.forEach((request, index) => entries.set(request.url, responses[index]));
        },
        async match(request) { return entries.get(typeof request === 'string' ? request : request.url)?.clone(); }
      };
    },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); }
  };
  vm.runInNewContext(readFileSync(path.join(root, 'sw.js'), 'utf8'), {
    URL, Request, caches, fetch: network,
    self: { registration: { scope }, clients: { async claim() { claimed = true; } }, addEventListener(type, callback) { handlers[type] = callback; } }
  });
  return {
    stores, setOffline() { online = false; }, get claimed() { return claimed; },
    async lifecycle(type) {
      let pending;
      handlers[type]({ waitUntil(promise) { pending = promise; } });
      await pending;
    },
    async request(url, mode = 'navigate', method = 'GET') {
      let response;
      handlers.fetch({ request: { url, mode, method }, respondWith(promise) { response = promise; } });
      return response;
    }
  };
}

test('manifest works in a subfolder and all declared PNG icons have the right dimensions', () => {
  const manifest = JSON.parse(readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  for (const field of ['id', 'scope', 'start_url']) assert.equal(new URL(manifest[field], 'https://example.test/math/').pathname, '/math/');
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'maskable'));
  for (const icon of [...manifest.icons, { src: 'icons/apple-touch-icon.png', sizes: '180x180' }]) {
    const png = readFileSync(path.join(root, icon.src));
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes);
  }
});

test('installed shell reopens offline, including query URLs and every required asset', async () => {
  const app = worker();
  await app.lifecycle('install');
  await app.lifecycle('activate');
  assert.equal(app.claimed, true);
  app.setOffline();
  for (const url of ['https://example.test/math/', 'https://example.test/math/index.html?from=home']) {
    assert.match(await (await app.request(url)).text(), /<title>Mala tablica/);
  }
  for (const asset of ['pwa.js', 'analytics.js', 'analytics-config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png']) {
    assert.ok((await (await app.request(`https://example.test/math/${asset}`, 'cors')).arrayBuffer()).byteLength > 0);
  }
});

test('worker leaves external requests, backups, unrelated pages and non-GET requests alone', async () => {
  const app = worker();
  await app.lifecycle('install');
  for (const [url, mode, method] of [
    ['https://other.test/math/', 'navigate', 'GET'],
    ['https://example.test/other/', 'navigate', 'GET'],
    ['https://example.test/math/private-backup.json', 'cors', 'GET'],
    ['https://example.test/math/missing.html', 'navigate', 'GET'],
    ['https://example.test/math/', 'navigate', 'POST']
  ]) assert.equal(await app.request(url, mode, method), undefined);
});

test('activation removes only old caches for this app scope', async () => {
  const app = worker();
  const old = 'mala-tablica-shell-https://example.test/math/-old';
  const other = 'mala-tablica-shell-https://example.test/other/-v1';
  app.stores.set(old, new Map());
  app.stores.set(other, new Map());
  app.stores.set('unrelated-app', new Map());
  await app.lifecycle('install');
  await app.lifecycle('activate');
  assert.equal(app.stores.has(old), false);
  assert.equal(app.stores.has(other), true);
  assert.equal(app.stores.has('unrelated-app'), true);
});

test('a failed offline first install rejects rather than reporting a complete shell', async () => {
  const app = worker();
  app.setOffline();
  await assert.rejects(app.lifecycle('install'), /offline/);
});
