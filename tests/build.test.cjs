const assert = require('node:assert/strict');
const { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

test('deployment contains only public app files and cache version follows app changes', context => {
  const root = path.join(__dirname, '..');
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'mala-tablica-build-'));
  context.after(() => rmSync(temporary, { recursive: true, force: true }));
  for (const file of ['index.html', 'pwa.js', 'analytics.js', 'analytics-config.js', 'sw.js', 'manifest.webmanifest', 'icons', 'scripts','materijali', 'learn.css', 'learn.js', 'printables']) {
    cpSync(path.join(root, file), path.join(temporary, file), { recursive: true });
  }
  writeFileSync(path.join(temporary, '.env'), 'PRIVATE=not-public');
  writeFileSync(path.join(temporary, '.env.local'), 'POSTHOG_PROJECT_TOKEN=phc_test_project\nPOSTHOG_HOST=https://eu.i.posthog.com\nPRIVATE=not-public');
  writeFileSync(path.join(temporary, 'mala-tablica-2026-12-12.json'), 'private results');
  mkdirSync(path.join(temporary, 'dist'));
  writeFileSync(path.join(temporary, 'dist', 'stale.txt'), 'old output');
  const build = () => {
    const env = { ...process.env };
    for (const key of ['POSTHOG_PROJECT_TOKEN', 'POSTHOG_HOST', 'POSTHOG_DEBUG']) delete env[key];
    const result = spawnSync(process.execPath, ['scripts/build.cjs'], { cwd: temporary, encoding: 'utf8', env });
    assert.equal(result.status, 0, result.stderr);
    return readFileSync(path.join(temporary, 'dist', 'sw.js'), 'utf8');
  };
  const firstWorker = build();
  assert.deepEqual(readdirSync(path.join(temporary, 'dist')).sort(), ['analytics-config.js', 'analytics.js', 'icons', 'index.html', 'manifest.webmanifest', 'pwa.js', 'sw.js',
    'assets','matematika','generator-vezbi.html','learn.js', 'learn.css', 'text.js', 'printables', 'robots.txt', 'sitemap.xml',
    'tablica-mnozenja.html', 'tablica-deljenja.html', 'tablica-mnozenja-za-stampanje.html',
    'zadaci-za-mnozenje.html', 'zadaci-za-deljenje.html', 'materijali-za-stampanje.html'].sort());
  assert.match(readFileSync(path.join(temporary, 'dist', 'analytics-config.js'), 'utf8'), /phc_test_project/);
  assert.doesNotMatch(readFileSync(path.join(temporary, 'dist', 'analytics-config.js'), 'utf8'), /PRIVATE|not-public/);
  assert.match(firstWorker, /const CACHE_NAME = `\$\{CACHE_PREFIX\}[0-9a-f]{20}`;/);
  assert.equal(build(), firstWorker);
  writeFileSync(path.join(temporary, '.env.local'), 'POSTHOG_PROJECT_TOKEN=phc_test_project\nPOSTHOG_HOST=https://other.i.posthog.com');
  assert.notEqual(build(), firstWorker);
  rmSync(path.join(temporary, '.env.local'));
  const noAnalyticsWorker = build();
  assert.match(readFileSync(path.join(temporary, 'dist', 'analytics-config.js'), 'utf8'), /= null;/);
  assert.notEqual(noAnalyticsWorker, firstWorker);
  const source = readFileSync(path.join(temporary, 'index.html'), 'utf8');
  writeFileSync(path.join(temporary, 'index.html'), source.replace('Malo vežbe.', 'Malo vežbe!'));
  assert.notEqual(build(), firstWorker);
  assert.equal(readFileSync(path.join(temporary, 'sw.js'), 'utf8'), readFileSync(path.join(root, 'sw.js'), 'utf8'));
});
