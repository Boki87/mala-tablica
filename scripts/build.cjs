const { createHash } = require('node:crypto');
const { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { parseEnv } = require('node:util');
const path = require('node:path');

const root = path.join(__dirname, '..');
const output = path.join(root, 'dist');
const files = [
  'index.html', 'pwa.js', 'analytics.js', 'analytics-config.js', 'manifest.webmanifest', 'sw.js',
  'icons/share.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'icons/maskable-512.png', 'icons/apple-touch-icon.png'
];
const { items, scripts, filename } = require('./printables.cjs');
files.push('learn.css', 'learn.js');
for (const item of items) {
  for (const script of Object.keys(scripts)) {
    const base = 'printables/' + filename(item, script);
    files.push(base + '.pdf', base + '.webp');
    if (item.count) files.push('printables/' + filename(item, script, true) + '.pdf');
  }
}
const contents = new Map(files.map(file => [file, readFileSync(path.join(root, file))]));
const envFile = path.join(root, '.env.local');
const env = { ...(existsSync(envFile) ? parseEnv(readFileSync(envFile, 'utf8')) : {}), ...process.env };
const token = env.POSTHOG_PROJECT_TOKEN?.trim();
const host = env.POSTHOG_HOST?.trim();
let analyticsConfig = null;
if (token && host) {
  const endpoint = new URL(host);
  if (!token.startsWith('phc_') || endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.search || endpoint.hash || endpoint.pathname !== '/') throw new Error('Use a public PostHog project token (phc_...) and an HTTPS ingestion origin.');
  analyticsConfig = { token, host: endpoint.origin, debug: env.POSTHOG_DEBUG === 'true' };
} else if (env.NODE_ENV !== 'production') {
  console.warn('PostHog is disabled: configure POSTHOG_PROJECT_TOKEN and POSTHOG_HOST to enable tracking.');
}
contents.set('analytics-config.js', Buffer.from(`window.TablicaAnalyticsConfig = ${JSON.stringify(analyticsConfig)};\n`));
require('./site.cjs').addSite(contents, env);
const hash = createHash('sha256');
// Library changes must not evict the offline practice shell.
const shell = new Set(['index.html','pwa.js','analytics.js','analytics-config.js','sw.js','manifest.webmanifest']);
for (const [file, content] of contents) {
  if (!shell.has(file) && !file.startsWith('icons/')) continue;
  hash.update(file).update('\0').update(String(content.length)).update('\0').update(content);
}
const version = hash.digest('hex').slice(0, 20);
const worker = contents.get('sw.js').toString();
const declaration = /^const CACHE_NAME = .*;$/m;
if (!declaration.test(worker)) throw new Error('Service worker cache declaration not found');
contents.set('sw.js', Buffer.from(worker.replace(declaration, `const CACHE_NAME = \`${'${CACHE_PREFIX}'}${version}\`;`)));

rmSync(output, { recursive: true, force: true });
for (const [file, content] of contents) {
  const destination = path.join(output, file);
  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, content);
}
process.stdout.write(`Built ${contents.size} app files in dist/ (offline version ${version}).\n`);
